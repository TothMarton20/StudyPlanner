/**
 * A tantárgyak adatszerkezete.
 *
 * @typedef {Object} Subject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy megnevezése.
 * @property {string} color - A tantárgy megjelenítési színe.
 */

/**
 * A tantárgyakhoz kapcsolódó feladatok adatszerkezete.
 *
 * @typedef {Object} SubjectTask
 * @property {string} id - A feladat egyedi azonosítója.
 * @property {string} subjectId - A hozzárendelt tantárgy azonosítója.
 * @property {boolean} completed - A feladat teljesítési állapota.
 */

/**
 * Egy tantárgy összefoglaló kártyáját megjelenítő
 * React-komponens.
 *
 * A komponens megjeleníti a tantárgy nevét, színét,
 * a hozzá kapcsolódó feladatok számát, valamint
 * a teljesített feladatok százalékos arányát.
 *
 * A feladatok adataiból automatikusan kiszámítja
 * a tantárgy teljesítési statisztikáját.
 *
 * A szerkesztési és törlési műveleteket a szülőkomponenstől
 * kapott eseménykezelő függvényeken keresztül indítja el.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Subject} props.subject - A megjelenítendő tantárgy.
 * @param {SubjectTask[]} props.tasks - Az összes feladat listája.
 * @param {(subjectId: string) => void} props.onEdit - A tantárgy szerkesztését indító függvény.
 * @param {(subjectId: string) => void} props.onDelete - A tantárgy törlését indító függvény.
 * @returns {import("react").ReactElement} A tantárgykártya JSX-eleme.
 */
function SubjectCard({
  subject,
  tasks,
  onEdit,
  onDelete
}) {

  // Kiválasztjuk azokat a feladatokat, amelyek
  // a jelenleg megjelenített tantárgyhoz tartoznak.
  //
  // A filter() egy új tömböt hoz létre azokból
  // a feladatokból, amelyek subjectId értéke
  // megegyezik a tantárgy egyedi azonosítójával.
  //
  // Az eredeti tasks tömböt nem módosítjuk.
  const relatedTasks = tasks.filter(
    task => task.subjectId === subject.id
  );

  // Megszámoljuk a tantárgyhoz tartozó
  // már teljesített feladatokat.
  //
  // A filter() csak a completed === true
  // állapotú feladatokat választja ki,
  // a length pedig megadja ezek számát.
  const completed = relatedTasks.filter(
    task => task.completed
  ).length;

  // Kiszámítjuk a tantárgy teljesítési arányát.
  //
  // A teljesített feladatok számát elosztjuk
  // az összes kapcsolódó feladat számával,
  // majd az eredményt megszorozzuk százzal.
  //
  // A Math.round() egész számra kerekít.
  //
  // Ha még nincs feladat a tantárgyhoz rendelve,
  // az eredmény 0 lesz, így elkerüljük
  // a nullával való osztást.
  const percentage = relatedTasks.length
    ? Math.round(completed / relatedTasks.length * 100)
    : 0;

  return (
    <article className="subject-card">

      {/*
        A tantárgy színét egy külön színes sáv jelzi.

        Az inline style segítségével a háttérszínt
        dinamikusan állítjuk be a subject.color
        tulajdonság alapján.
      */}
      <div
        className="subject-color"
        style={{ backgroundColor: subject.color }}
      />

      <div className="subject-card-header">

        {/* A tantárgy nevének megjelenítése. */}
        <h3>{subject.name}</h3>

        <div className="task-actions">

          {/*
            A szerkesztőgomb kattintáskor meghívja
            az onEdit eseménykezelő függvényt.

            Paraméterként átadjuk a tantárgy azonosítóját,
            hogy az App komponens tudja, melyik tantárgyat
            szeretnénk szerkeszteni.

            Az aria-label a gomb akadálymentes
            megnevezését biztosítja.
          */}
          <button
            className="icon-button"
            onClick={() => onEdit(subject.id)}
            aria-label="Tantárgy szerkesztése"
          >
            ✎
          </button>

          {/*
            A törlőgomb az onDelete függvényt hívja meg
            a kiválasztott tantárgy azonosítójával.

            A tényleges törlés nem ebben a komponensben
            történik, hanem a szülőkomponens által
            meghatározott eseménykezelési folyamatban.

            A danger-text CSS-osztály a veszélyes
            műveletet vizuálisan is kiemeli.
          */}
          <button
            className="icon-button danger-text"
            onClick={() => onDelete(subject.id)}
            aria-label="Tantárgy törlése"
          >
            ✕
          </button>
        </div>
      </div>

      {/*
        A tantárgyhoz rendelt feladatok számát
        a korábban kiszűrt relatedTasks tömb
        length tulajdonsága adja meg.
      */}
      <p className="muted">
        {relatedTasks.length} feladat
      </p>

      {/* A teljesítési arány szöveges megjelenítése. */}
      <div className="progress-heading">
        <span>Teljesítés</span>
        <strong>{percentage}%</strong>
      </div>

      {/*
        A teljesítési arányt egy folyamatjelző sáv
        segítségével is megjelenítjük.

        A belső sáv szélessége a percentage
        változó értékétől függ.

        A sáv színe megegyezik a tantárgy
        korábban kiválasztott színével.
      */}
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: subject.color
          }}
        />
      </div>
    </article>
  );
}

/**
 * A Study Planner tantárgykezelő oldalát megjelenítő
 * React-komponens.
 *
 * A komponens felsorolja az alkalmazásban létrehozott
 * tantárgyakat, és lehetőséget biztosít új tantárgy
 * létrehozására, valamint meglévő tantárgyak
 * szerkesztésének és törlésének kezdeményezésére.
 *
 * A tantárgyakat a SubjectCard komponens
 * segítségével, külön kártyákon jeleníti meg.
 *
 * Ha még nincs rögzített tantárgy,
 * tájékoztató üzenetet jelenít meg.
 *
 * A tantárgyak és feladatok adatait propsokon
 * keresztül kapja az App komponenstől.
 *
 * A komponens nem módosítja közvetlenül
 * a tantárgyak listáját, hanem eseménykezelőket
 * használ a műveletek kezdeményezésére.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Subject[]} props.subjects - A rögzített tantárgyak listája.
 * @param {SubjectTask[]} props.tasks - Az összes feladat listája.
 * @param {() => void} props.onCreate - Új tantárgy létrehozását indító függvény.
 * @param {(subjectId: string) => void} props.onEdit - Tantárgy szerkesztését indító függvény.
 * @param {(subjectId: string) => void} props.onDelete - Tantárgy törlését indító függvény.
 * @returns {import("react").ReactElement} A tantárgykezelő oldal JSX-eleme.
 */
export default function SubjectPage({
  subjects,
  tasks,
  onCreate,
  onEdit,
  onDelete
}) {
  return (
    <div className="page-stack">

      {/* A tantárgykezelő oldal fejléce. */}
      <div className="section-heading">
        <div>
          <h2>Tantárgyaim</h2>

          <p>
            Rendszerezd a feladataidat tantárgyanként.
          </p>
        </div>

        {/*
          Az Új tantárgy gomb meghívja az App komponenstől
          kapott onCreate eseménykezelőt.

          Ez kezdeményezi a SubjectForm megnyitását,
          ahol a felhasználó létrehozhat egy új tantárgyat.
        */}
        <button
          className="btn btn-primary"
          onClick={onCreate}
        >
          + Új tantárgy
        </button>
      </div>

      {/*
        Feltételes renderelés:
        ha a subjects tömb üres, tájékoztató
        üzenetet jelenítünk meg.

        Ha legalább egy tantárgy létezik,
        megjelenítjük a tantárgykártyák listáját.
      */}
      {subjects.length === 0 ? (
        <div className="panel empty-state">
          <h3>Még nincsenek tantárgyaid</h3>
          <p>Hozd létre az első tantárgyadat!</p>
        </div>
      ) : (
        <div className="subject-grid">

          {/*
            A map() végighalad a subjects tömbön,
            és minden tantárgyhoz létrehoz egy
            SubjectCard komponenst.

            A key attribútum biztosítja, hogy a React
            egyedileg azonosíthassa a listaelemeket.

            A SubjectCard propsként megkapja:
            - az aktuális tantárgyat;
            - az összes feladatot;
            - a szerkesztési eseménykezelőt;
            - a törlési eseménykezelőt.

            Így a kártya meg tudja jeleníteni
            a tantárgyhoz kapcsolódó statisztikákat.
          */}
          {subjects.map(subject => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              tasks={tasks}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
