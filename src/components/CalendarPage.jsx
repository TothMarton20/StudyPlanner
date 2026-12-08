import { useState } from "react";
import { toDateKey } from "../utils/data";

/**
 * A naptárban megjelenő feladat adatszerkezete.
 *
 * @typedef {Object} CalendarTask
 * @property {string} id - A feladat egyedi azonosítója.
 * @property {string} title - A feladat megnevezése.
 * @property {string} deadline - A határidő YYYY-MM-DD formátumban.
 * @property {boolean} completed - A feladat teljesítési állapota.
 */

/**
 * A hét napjainak magyar megnevezése hétfőtől vasárnapig.
 * A naptár fejlécében használjuk.
 *
 * @type {string[]}
 */
const weekdays = [
  "Hétfő",
  "Kedd",
  "Szerda",
  "Csütörtök",
  "Péntek",
  "Szombat",
  "Vasárnap"
];

/**
 * Egy naptári napot és az adott naphoz tartozó feladatokat
 * jeleníti meg a havi naptárban.
 *
 * Megkülönbözteti az aktuális hónapon kívüli napokat,
 * kiemeli a mai dátumot, és megjeleníti a feladatokat.
 *
 * @param {Object} props - A komponens bemeneti adatai.
 * @param {Date} props.date - A megjelenítendő naptári nap.
 * @param {Date} props.currentMonth - A kiválasztott hónap.
 * @param {CalendarTask[]} props.tasks - Az összes feladat.
 * @param {string} props.today - A mai dátum YYYY-MM-DD formátumban.
 * @returns {import("react").ReactElement} A naptári nap JSX-eleme.
 */
function CalendarDay({
  date,
  currentMonth,
  tasks,
  today
}) {
  // A dátumot YYYY-MM-DD formátumra alakítjuk,
  // hogy összehasonlítható legyen a feladatok határidejével.
  const key = toDateKey(date);

  // Kiválasztjuk azokat a feladatokat, amelyek határideje
  // pontosan az adott naptári napra esik.
  const dayTasks = tasks.filter(
    task => task.deadline === key
  );

  // Ellenőrizzük, hogy a nap a jelenleg megjelenített
  // hónaphoz tartozik-e. A naptárban az előző és következő
  // hónap napjai is megjelenhetnek a teljes hetek miatt.
  const outsideMonth =
    date.getMonth() !== currentMonth.getMonth() ||
    date.getFullYear() !== currentMonth.getFullYear();

  return (
    <div
      // Az aktuális hónapon kívüli napokat és a mai napot
      // külön CSS-osztállyal jelenítjük meg.
      className={[
        "calendar-day",
        outsideMonth ? "outside-month" : "",
        key === today ? "today" : ""
      ].join(" ")}
    >
      {/* A naptári nap sorszámának megjelenítése. */}
      <span className="calendar-number">
        {date.getDate()}
      </span>

      <div className="calendar-events">
        {/*
          Egy napnál legfeljebb két feladatot jelenítünk meg,
          hogy a naptár áttekinthető maradjon.

          A map() minden kiválasztott feladathoz külön
          megjelenítendő elemet hoz létre.
        */}
        {dayTasks.slice(0, 2).map(task => (
          <div
            key={task.id}
            // A teljesített feladatok eltérő megjelenést kapnak.
            className={
              "calendar-event " +
              (task.completed ? "event-done" : "")
            }
            title={task.title}
          >
            {task.title}
          </div>
        ))}

        {/*
          Ha egy naphoz kettőnél több feladat tartozik,
          a további feladatok számát jelezzük.
        */}
        {dayTasks.length > 2 && (
          <small className="small-muted">
            +{dayTasks.length - 2} további
          </small>
        )}
      </div>
    </div>
  );
}

/**
 * A Study Planner havi határidőnaptárát jeleníti meg.
 *
 * A komponens az aktuális hónappal indul, de lehetőséget
 * biztosít az előző és következő hónap megjelenítésére,
 * valamint a mai hónaphoz történő visszatérésre.
 *
 * A naptár a feladatok határideje alapján jeleníti meg
 * az egyes napokhoz tartozó teendőket.
 *
 * @param {Object} props - A komponens bemeneti adatai.
 * @param {CalendarTask[]} props.tasks - A megjelenítendő feladatok.
 * @returns {import("react").ReactElement} A havi naptár JSX-eleme.
 */
export default function CalendarPage({ tasks }) {

  // A megjelenített hónapot React state-ben tároljuk.
  // A kezdeti érték az aktuális hónap első napja.
  // A függvényes inicializálás miatt a kezdő dátumot
  // a React csak az állapot inicializálásakor számítja ki.
  const [month, setMonth] = useState(() => {
    const now = new Date();

    return new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );
  });

  // Meghatározzuk a kiválasztott hónap első napját.
  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  );

  // A JavaScript getDay() metódusa vasárnaptól (0)
  // szombatig (6) számozza a hét napjait.
  //
  // A naptárunk hétfővel kezdődik, ezért az eltolást
  // úgy alakítjuk át, hogy hétfő = 0, vasárnap = 6.
  //
  // Az eredmény megadja, hány nappal kell visszalépni
  // a hónap első napjától a naptár első hétfőjéig.
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  // A naptárhoz 42 dátumot generálunk, ami 6 teljes
  // hétnek felel meg (6 * 7 nap).
  //
  // Az Array.from() létrehozza a dátumok tömbjét.
  // Az index alapján számítjuk ki az egyes napokat,
  // figyelembe véve a hétfői kezdéshez szükséges eltolást.
  //
  // A Date konstruktor automatikusan kezeli a hónapok
  // közötti átlépést is.
  const calendarDays = Array.from(
    { length: 42 },
    (_, index) =>
      new Date(
        month.getFullYear(),
        month.getMonth(),
        1 - mondayOffset + index
      )
  );

  /**
   * A megjelenített hónapot a megadott értékkel lépteti.
   *
   * Negatív érték esetén korábbi hónapra,
   * pozitív érték esetén későbbi hónapra vált.
   *
   * A setMonth() frissíti a React állapotát,
   * amelynek hatására a naptár újrarenderelődik.
   *
   * @param {number} step - A léptetés mértéke hónapokban.
   * @returns {void} Nem ad vissza értéket.
   */
  function changeMonth(step) {
    setMonth(previous =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + step,
        1
      )
    );
  }

  return (
    <div className="page-stack">
      <div className="section-heading">
        <div>
          <h2>Határidőnaptár</h2>
          <p>Tekintsd át a feladataidat havi bontásban.</p>
        </div>
      </div>

      <section className="panel">
        <div className="calendar-toolbar">

          {/* A hónap nevét és évszámát magyar nyelven jelenítjük meg. */}
          <h2>
            {month.toLocaleDateString("hu-HU", {
              year: "numeric",
              month: "long"
            })}
          </h2>

          <div className="calendar-controls">

            {/* Az előző hónap megjelenítése. */}
            <button
              className="btn btn-secondary"
              onClick={() => changeMonth(-1)}
              aria-label="Előző hónap"
            >
              ←
            </button>

            {/*
              A Ma gomb visszaállítja a naptárat az aktuális
              hónapra, függetlenül a korábbi navigációtól.
            */}
            <button
              className="btn btn-secondary"
              onClick={() => {
                const today = new Date();

                setMonth(new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  1
                ));
              }}
            >
              Ma
            </button>

            {/* A következő hónap megjelenítése. */}
            <button
              className="btn btn-secondary"
              onClick={() => changeMonth(1)}
              aria-label="Következő hónap"
            >
              →
            </button>
          </div>
        </div>

        <div className="calendar-scroll">
          <div className="calendar-grid">

            {/*
              A hét napjainak fejlécét a weekdays tömb
              elemein végighaladva jelenítjük meg.
              A key segíti a Reactet az elemek azonosításában.
            */}
            {weekdays.map(day => (
              <div
                key={day}
                className="calendar-weekday"
              >
                {day}
              </div>
            ))}

            {/*
              A generált 42 dátum mindegyikéhez létrehozunk
              egy CalendarDay komponenst.

              Propsként átadjuk a dátumot, az aktuális
              hónapot, a mai napot és a feladatlistát.
              Így minden nap önállóan jelenítheti meg
              a hozzá tartozó feladatokat.
            */}
            {calendarDays.map(date => (
              <CalendarDay
                key={toDateKey(date)}
                date={date}
                currentMonth={month}
                today={toDateKey(new Date())}
                tasks={tasks}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
