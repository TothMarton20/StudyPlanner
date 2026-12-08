import {
  useState,
  useEffect,
  useRef
} from "react";

/**
 * A megadott másodperceket perc:másodperc formátumra alakítja.
 *
 * A Math.floor() meghatározza a teljes percek számát,
 * a maradékos osztás (%) pedig a fennmaradó másodperceket.
 * A padStart() biztosítja a két számjegyű megjelenítést.
 *
 * Például 125 másodpercből "02:05" lesz.
 *
 * @param {number} seconds - A formázandó idő másodpercben.
 * @returns {string} A formázott idő MM:SS alakban.
 */
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remaining).padStart(2, "0")
  );
}

/**
 * Rövid hangjelzést generál a Web Audio API segítségével.
 *
 * A függvény egy oszcillátort hoz létre, amely szinuszos
 * hanghullámot állít elő 880 Hz frekvencián.
 *
 * A GainNode segítségével szabályozzuk a hangerőt,
 * amely fél másodperc alatt fokozatosan lecsökken.
 *
 * A hang csak akkor indul el, ha a megadott
 * AudioContext létezik és futó állapotban van.
 *
 * @param {AudioContext|null} context - A hanggeneráláshoz használt AudioContext.
 * @returns {void} Nem ad vissza értéket.
 */
function playBeep(context) {

  // Ellenőrizzük, hogy a hangkörnyezet rendelkezésre áll-e,
  // és a böngésző engedélyezte-e a működését.
  if (!context || context.state !== "running") return;

  // Az oscillator hozza létre a hanghullámot,
  // a gain pedig a hangerő szabályozására szolgál.
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  // A hang indításának időpontja a hangkörnyezet ideje alapján.
  const start = context.currentTime;

  // Szinuszos hanghullámot használunk 880 Hz frekvenciával.
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, start);

  // A hangerőt kezdetben 0,15-re állítjuk,
  // majd fél másodperc alatt fokozatosan lecsökkentjük.
  // Az exponenciális csökkentés nem használhat nulla végértéket,
  // ezért nagyon kis pozitív értéket állítunk be.
  gain.gain.setValueAtTime(0.15, start);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    start + 0.5
  );

  // Összekötjük a hanggenerátort a hangerőszabályozóval,
  // majd a böngésző hangkimenetével.
  oscillator.connect(gain);
  gain.connect(context.destination);

  // Elindítjuk, majd fél másodperc után leállítjuk a hangot.
  oscillator.start(start);
  oscillator.stop(start + 0.5);
}

/**
 * Pomodoro tanulási időzítőt megvalósító React-komponens.
 *
 * A felhasználó több előre megadott tanulási időtartam
 * közül választhat, elindíthatja és szüneteltetheti
 * a visszaszámlálást, illetve visszaállíthatja az időzítőt.
 *
 * Az idő lejártakor az alkalmazás értesítést jelenít meg,
 * és opcionálisan hangjelzést játszik le.
 *
 * A komponens háromféle React hookot használ:
 * - useState: a változó állapotok kezelésére;
 * - useEffect: az időzítő és a mellékhatások kezelésére;
 * - useRef: az AudioContext objektum megőrzésére.
 *
 * @returns {import("react").ReactElement} A Pomodoro-időzítő felülete.
 */
export default function PomodoroTimer() {

  // A useState hookok a komponens változó állapotait tárolják.
  //
  // duration: a kiválasztott időtartam percben.
  // secondsLeft: a visszaszámlálás hátralévő másodpercei.
  // running: jelzi, hogy az időzítő éppen fut-e.
  // finished: jelzi, hogy az időzítő lejárt-e.
  // soundEnabled: a hangjelzés engedélyezett állapota.
  //
  // A setter függvényekkel módosított állapotok
  // hatására a React újrarenderelheti a komponenst.
  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // A useRef megőrzi az AudioContext példányát
  // a komponens újrarenderelései között.
  //
  // A useState-tel ellentétben a ref.current módosítása
  // önmagában nem vált ki újrarenderelést.
  const audioRef = useRef(null);

  /*
   * Az első useEffect a visszaszámlálást kezeli.
   *
   * A függőségi tömbben a running állapot található,
   * ezért az effect újrafut, ha az időzítő futási
   * állapota megváltozik.
   *
   * Futó állapotban másodpercenként csökkenti
   * a hátralévő időt.
   */
  useEffect(() => {

    // Ha az időzítő nem fut, nem indítunk intervallumot.
    if (!running) return;

    // A setInterval 1000 milliszekundumonként hajtja végre
    // a megadott függvényt.
    const intervalId = setInterval(() => {

      // A hátralévő időt eggyel csökkentjük.
      // A Math.max() megakadályozza, hogy negatív legyen.
      setSecondsLeft(previous =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    // Cleanup függvény:
    // leállítja a korábbi intervallumot, ha az effect
    // megszűnik vagy újrafut.
    //
    // Ez megakadályozza a feleslegesen futó időzítőket.
    return () => clearInterval(intervalId);

  }, [running]);

  /*
   * A második useEffect az időzítő lejáratát figyeli.
   *
   * Akkor fut újra, ha a hátralévő idő, a futási állapot
   * vagy a hangjelzés beállítása megváltozik.
   *
   * Ha az idő eléri a nullát, leállítja a számlálót,
   * beállítja a finished állapotot, és szükség esetén
   * meghívja a hangjelzést előállító függvényt.
   */
  useEffect(() => {

    // Csak akkor hajtjuk végre a lejárati műveleteket,
    // ha az időzítő fut és a hátralévő idő nulla.
    if (!running || secondsLeft !== 0) return;

    // Leállítjuk az időzítőt és jelezzük a befejezést.
    setRunning(false);
    setFinished(true);

    // A hangjelzést csak akkor indítjuk el,
    // ha a felhasználó engedélyezte.
    if (soundEnabled) {
      playBeep(audioRef.current);
    }

  }, [secondsLeft, running, soundEnabled]);

  /*
   * A harmadik useEffect az AudioContext erőforrásainak
   * felszabadításáért felel.
   *
   * Az üres függőségi tömb miatt az effect nem fut újra
   * a komponens szokásos állapotváltozásai miatt.
   *
   * A visszaadott cleanup függvény a komponens
   * eltávolításakor lezárja a hangkörnyezetet.
   */
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.close();
      }
    };
  }, []);

  /**
   * Elindítja vagy folytatja a Pomodoro-időzítőt.
   *
   * Ha a korábbi időzítés már lejárt, visszaállítja
   * a hátralévő időt a kiválasztott időtartamra.
   *
   * Engedélyezett hangjelzés esetén előkészíti
   * az AudioContext objektumot a Web Audio API-val.
   *
   * @returns {void} Nem ad vissza értéket.
   */
  function startTimer() {

    // Ha az idő lejárt, új tanulási ciklust készítünk elő.
    if (secondsLeft === 0) {
      setSecondsLeft(duration * 60);
    }

    // Új indításkor töröljük a korábbi befejezett állapotot.
    setFinished(false);

    // Csak engedélyezett hangjelzés esetén
    // készítjük elő a böngésző hangkezelő rendszerét.
    if (soundEnabled) {

      // Lekérjük a böngésző által támogatott
      // AudioContext konstruktort.
      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (AudioContextClass) {

        // Ha még nem létezik hangkörnyezet,
        // létrehozzuk és a useRef-ben tároljuk.
        if (!audioRef.current) {
          audioRef.current = new AudioContextClass();
        }

        // Megpróbáljuk aktiválni a hangkörnyezetet.
        // Az esetleges hibát a konzolban jelezzük.
        audioRef.current.resume().catch(error => {
          console.warn(
            "A hang lejátszása nem érhető el:",
            error
          );
        });
      }
    }

    // A running állapot igazra állítása elindítja
    // a visszaszámlálást kezelő useEffect működését.
    setRunning(true);
  }

  /**
   * Szünetelteti a Pomodoro-időzítőt.
   *
   * A futási állapotot hamisra állítja,
   * de a hátralévő idő értékét megőrzi.
   * Így a számláló később folytatható.
   *
   * @returns {void} Nem ad vissza értéket.
   */
  function pauseTimer() {
    setRunning(false);
  }

  /**
   * Visszaállítja az időzítőt a kiválasztott időtartamra.
   *
   * Leállítja a visszaszámlálást, törli a befejezett
   * állapotot, és a másodperceket újra beállítja.
   *
   * @returns {void} Nem ad vissza értéket.
   */
  function resetTimer() {
    setRunning(false);
    setFinished(false);
    setSecondsLeft(duration * 60);
  }

  /**
   * Megváltoztatja az időzítő időtartamát.
   *
   * A felhasználó által kiválasztott percértéket
   * eltárolja, majd másodpercre átváltva beállítja
   * a visszaszámlálás kezdőértékét.
   *
   * Az időtartam módosítása leállítja az aktuális
   * időzítést és törli a befejezett állapotot.
   *
   * @param {number} minutes - Az új időtartam percben.
   * @returns {void} Nem ad vissza értéket.
   */
  function changeDuration(minutes) {
    setDuration(minutes);
    setSecondsLeft(minutes * 60);
    setRunning(false);
    setFinished(false);
  }

  // Kiszámítjuk a visszaszámlálás százalékos előrehaladását.
  //
  // A hátralévő időt elosztjuk a teljes időtartammal.
  // Ezt kivonjuk egyből, majd megszorozzuk százzal.
  //
  // A kapott érték a kör alakú folyamatjelző
  // kitöltött részének méretét határozza meg.
  const progress =
    (1 - secondsLeft / (duration * 60)) * 100;

  return (
    <div className="timer-page">
      <section className="panel timer-panel">

        {/* Az időzítő grafikus jelölése és címe. */}
        <div className="timer-icon">◷</div>

        <h2>Időzítő</h2>

        <p className="muted">
          Koncentrálj egy feladatra, és tarts
          rendszeres szüneteket!
        </p>

        {/*
          Az előre megadott időtartamokat egy tömb tárolja.
          A map() minden értékhez külön választógombot készít.

          Az aktuálisan kiválasztott időtartam gombja
          a selected CSS-osztályt kapja.
        */}
        <div className="timer-presets">
          {[5, 15, 25, 50].map(minutes => (
            <button
              key={minutes}
              className={
                "preset-button " +
                (duration === minutes ? "selected" : "")
              }
              onClick={() => changeDuration(minutes)}
            >
              {minutes} perc
            </button>
          ))}
        </div>

        {/*
          A kör alakú időjelzőt CSS conic-gradient hozza létre.
          A progress alapján változik a kitöltött rész,
          így vizuálisan is követhető az idő előrehaladása.
        */}
        <div
          className="timer-circle"
          style={{
            background: `conic-gradient(
              #7c3aed ${progress}%,
              #ede9fe ${progress}%
            )`
          }}
        >
          <div className="timer-inner">
            <span className="timer-label">
              FÓKUSZ IDŐ
            </span>

            {/* A hátralévő idő megjelenítése MM:SS formátumban. */}
            <span className="timer-display">
              {formatTime(secondsLeft)}
            </span>

            {/*
              Feltételes szöveg:
              futó időzítőnél más szöveget jelenítünk meg.
            */}
            <span className="timer-status">
              {running ? "Tanulás folyamatban" : "Készen áll"}
            </span>
          </div>
        </div>

        {/*
          A befejezést jelző üzenet csak akkor jelenik meg,
          ha a finished állapot igaz.
        */}
        {finished && (
          <div className="success-message" role="status">
            ✓ Lejárt az idő! Jöhet egy rövid szünet.
          </div>
        )}

        <div className="timer-actions">

          {/*
            Feltételes renderelés:
            futó időzítőnél Szüneteltetés gomb látható,
            egyébként Indítás vagy Folytatás gomb.
          */}
          {running ? (
            <button
              className="btn btn-primary"
              onClick={pauseTimer}
            >
              Szüneteltetés
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={startTimer}
            >
              {secondsLeft === duration * 60
                ? "Indítás"
                : "Folytatás"}
            </button>
          )}

          {/* Az időzítő alaphelyzetbe állítása. */}
          <button
            className="btn btn-secondary"
            onClick={resetTimer}
          >
            Visszaállítás
          </button>
        </div>

        {/*
          A checkbox egy kontrollált űrlapelem.
          Az értékét a soundEnabled state tárolja.

          A felhasználó ezzel engedélyezheti vagy
          letilthatja az időzítő lejárati hangjelzését.
        */}
        <label className="sound-option">
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={event =>
              setSoundEnabled(event.target.checked)
            }
          />
          Hangjelzés az idő lejártakor
        </label>
      </section>
    </div>
  );
}
