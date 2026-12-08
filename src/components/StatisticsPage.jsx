/**
 * A statisztikai oldalon használt feladat adatszerkezete.
 *
 * @typedef {Object} StatisticsTask
 * @property {string} id - A feladat egyedi azonosítója.
 * @property {boolean} completed - A feladat teljesítési állapota.
 * @property {string} subjectId - A feladathoz tartozó tantárgy azonosítója.
 */

/**
 * A statisztikai oldalon használt tantárgy adatszerkezete.
 *
 * @typedef {Object} StatisticsSubject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy megnevezése.
 * @property {string} color - A tantárgy megjelenítési színe.
 */

/**
 * Százalékos teljesítési sávot megjelenítő React-komponens.
 *
 * A komponens egy megadott százalékos értéket
 * vizuálisan jelenít meg egy kitöltött folyamatjelzővel.
 *
 * A kitöltés szélessége a percentage értékétől függ,
 * a sáv színét pedig a color props határozza meg.
 *
 * A komponens újrafelhasználható az összesített
 * és a tantárgyankénti statisztikák megjelenítésére.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.label - A folyamatjelző megnevezése.
 * @param {number} props.percentage - A teljesítési arány 0 és 100 között.
 * @param {string} props.color - A folyamatjelző kitöltésének CSS-színe.
 * @returns {import("react").ReactElement} A százalékos folyamatjelző JSX-eleme.
 */
function ProgressBar({ label, percentage, color }) {
  return (
    <div className="statistics-progress">

      {/*
        A folyamatjelző fejlécében megjelenítjük
        a megnevezést és a teljesítési százalékot.
      */}
      <div className="progress-heading">
        <span>{label}</span>
        <strong>{percentage}%</strong>
      </div>

      {/*
        A progress-track a folyamatjelző külső sávja.

        A role="progressbar" jelzi a képernyőolvasóknak,
        hogy egy folyamatjelző elemről van szó.

        Az aria attribútumok megadják az elem nevét,
        minimális, maximális és aktuális értékét.
      */}
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >

        {/*
          A belső progress-fill elem mutatja
          a százalékos teljesítést.

          Az inline style segítségével dinamikusan
          állítjuk be a kitöltés szélességét és színét.

          Például 75%-os teljesítésnél a sáv
          szélessége a teljes sáv 75%-a lesz.
        */}
        <div
          className="progress-fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: color
          }}
        />
      </div>
    </div>
  );
}

/**
 * A Study Planner statisztikai oldalát megjelenítő
 * React-komponens.
 *
 * A komponens az alkalmazás feladataiból összesített
 * és tantárgyankénti teljesítési statisztikákat készít.
 *
 * Megjeleníti:
 * - Az összes feladat számát.
 * - A teljesített feladatok számát.
 * - A még hátralévő feladatok számát.
 * - Az összesített teljesítési arányt.
 * - A tantárgyankénti teljesítési százalékokat.
 *
 * A feladatokat és tantárgyakat propsokon keresztül
 * kapja az App komponenstől.
 *
 * A statisztikákat a meglévő adatokból számolja ki,
 * ezért nincs szükség külön useState használatára.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {StatisticsTask[]} props.tasks - Az összes feladat listája.
 * @param {StatisticsSubject[]} props.subjects - A tantárgyak listája.
 * @returns {import("react").ReactElement} A statisztikai oldal JSX-eleme.
 */
export default function StatisticsPage({
  tasks,
  subjects
}) {

  // Megszámoljuk a már teljesített feladatokat.
  //
  // A filter() egy új tömböt hoz létre azokból
  // a feladatokból, amelyek completed értéke true.
  //
  // A length tulajdonság megadja a kiválasztott
  // feladatok számát.
  const completed = tasks.filter(
    task => task.completed
  ).length;

  // A még hátralévő feladatok számát úgy kapjuk meg,
  // hogy az összes feladat számából kivonjuk
  // a már teljesített feladatok számát.
  const active = tasks.length - completed;

  // Kiszámítjuk az összesített teljesítési arányt.
  //
  // A teljesített feladatok számát elosztjuk
  // az összes feladat számával, majd megszorozzuk százzal.
  //
  // A Math.round() egész számra kerekíti az eredményt.
  //
  // Ha még egyetlen feladat sem létezik,
  // az eredmény 0 lesz, így elkerüljük
  // a nullával való osztást.
  const percentage = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  // A tantárgyankénti statisztikákhoz csoportokat készítünk.
  //
  // A subjects.map() minden tantárgyból létrehoz
  // egy új objektumot, amely tartalmazza:
  // - a tantárgy azonosítóját;
  // - a tantárgy nevét;
  // - a tantárgy színét;
  // - a hozzá tartozó feladatokat.
  //
  // A tasks.filter() csak azokat a feladatokat
  // választja ki, amelyek subjectId értéke
  // megegyezik az adott tantárgy azonosítójával.
  //
  // A spread operátor (...) a létrehozott
  // tantárgycsoportokat beilleszti a groups tömbbe.
  const groups = [
    ...subjects.map(subject => ({
      id: subject.id,
      name: subject.name,
      color: subject.color,
      tasks: tasks.filter(
        task => task.subjectId === subject.id
      )
    })),

    // Külön csoportot hozunk létre azoknak
    // a feladatoknak, amelyekhez nem tartozik tantárgy.
    //
    // Így ezek a feladatok sem maradnak ki
    // a tantárgyankénti statisztikai nézetből.
    {
      id: "uncategorized",
      name: "Tantárgy nélkül",
      color: "#64748b",
      tasks: tasks.filter(
        task => !task.subjectId
      )
    }
  ];

  return (
    <div className="page-stack">

      {/* A statisztikai oldal címe és rövid leírása. */}
      <div className="section-heading">
        <div>
          <h2>Tanulási statisztikák</h2>
          <p>Kövesd nyomon a teljesítményedet.</p>
        </div>
      </div>

      {/*
        Az összesített statisztikai kártyák megjelenítése.

        A kártyák a korábban kiszámított értékeket
        használják, így a feladatok módosításakor
        automatikusan az aktuális adatok jelennek meg.
      */}
      <div className="summary-grid">

        {/* Az összes rögzített feladat száma. */}
        <article className="summary-card">
          <p className="muted">Összes feladat</p>
          <h2>{tasks.length}</h2>
        </article>

        {/* A már teljesített feladatok száma. */}
        <article className="summary-card">
          <p className="muted">Elvégzett</p>
          <h2>{completed}</h2>
        </article>

        {/* A még nem teljesített feladatok száma. */}
        <article className="summary-card">
          <p className="muted">Hátralévő</p>
          <h2>{active}</h2>
        </article>

        {/* Az összesített teljesítési arány százalékban. */}
        <article className="summary-card">
          <p className="muted">Teljesítési arány</p>
          <h2>{percentage}%</h2>
        </article>
      </div>

      {/* Az összesített teljesítés vizuális megjelenítése. */}
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Összesített haladás</h2>
            <p>Az összes rögzített feladat alapján</p>
          </div>
        </div>

        {/*
          A ProgressBar komponensnek átadjuk
          a kiszámított összesített százalékot.

          A szülőkomponens propsokon keresztül
          határozza meg a sáv nevét, értékét és színét.
        */}
        <ProgressBar
          label="Teljesítés"
          percentage={percentage}
          color="#7c3aed"
        />
      </section>

      {/* Tantárgyankénti statisztikák megjelenítése. */}
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Haladás tantárgyanként</h2>
            <p>
              Elkészült feladatok aránya kategóriánként
            </p>
          </div>
        </div>

        {/*
          A map() végighalad a korábban létrehozott
          tantárgycsoportokon.

          Minden csoporthoz kiszámítjuk a teljesített
          feladatok számát és a teljesítési arányt,
          majd külön statisztikai blokkot jelenítünk meg.
        */}
        {groups.map(group => {

          // Megszámoljuk az adott tantárgyhoz
          // tartozó teljesített feladatokat.
          const done = group.tasks.filter(
            task => task.completed
          ).length;

          // Kiszámítjuk az adott tantárgy
          // teljesítési arányát százalékban.
          //
          // Ha a tantárgynak nincs feladata,
          // a teljesítési arány 0 lesz.
          const rate = group.tasks.length
            ? Math.round(
                done / group.tasks.length * 100
              )
            : 0;

          return (
            <div
              className="statistics-group"

              // A key segítségével a React egyedileg
              // azonosítja a megjelenített csoportokat.
              key={group.id}
            >
              <div className="statistics-group-title">

                {/* A tantárgy neve. */}
                <strong>{group.name}</strong>

                {/*
                  Az elvégzett és az összes feladat
                  számát tört formában jelenítjük meg.
                */}
                <span className="small-muted">
                  {done}/{group.tasks.length} feladat
                </span>
              </div>

              {/*
                Az újrafelhasználható ProgressBar
                megjeleníti az adott tantárgy
                teljesítési százalékát.

                A sáv színe a tantárgy színét követi.
              */}
              <ProgressBar
                label={group.name}
                percentage={rate}
                color={group.color}
              />
            </div>
          );
        })}
      </section>
    </div>
  );
}
