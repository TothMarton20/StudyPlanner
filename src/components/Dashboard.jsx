import {
  daysUntil,
  formatDate,
  isOverdue
} from "../utils/data";

/**
 * A Dashboard által használt feladat adatszerkezete.
 *
 * @typedef {Object} DashboardTask
 * @property {string} id - A feladat egyedi azonosítója.
 * @property {string} title - A feladat megnevezése.
 * @property {boolean} completed - A feladat teljesítési állapota.
 * @property {string} deadline - A határidő YYYY-MM-DD formátumban.
 * @property {string} subjectId - A hozzárendelt tantárgy azonosítója.
 */

/**
 * A Dashboard által használt tantárgy adatszerkezete.
 *
 * @typedef {Object} DashboardSubject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy megnevezése.
 */

/**
 * Újrafelhasználható összefoglaló kártyát jelenít meg.
 *
 * A komponens egy statisztikai adatot mutat be,
 * amelyhez cím, ikon és kiegészítő szöveg tartozik.
 * A Dashboard több példányban használja különböző
 * statisztikai értékek megjelenítésére.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.title - A statisztikai kártya címe.
 * @param {number|string} props.value - A megjelenítendő érték.
 * @param {string} props.icon - A kártyán megjelenő ikon.
 * @param {string} props.detail - Kiegészítő információ az értékről.
 * @returns {import("react").ReactElement} Az összefoglaló kártya.
 */
function SummaryCard({ title, value, icon, detail }) {
  return (
    <article className="summary-card">
      {/* A statisztikához tartozó ikon megjelenítése. */}
      <div className="summary-icon">{icon}</div>

      {/* A kártya címét a title props tartalmazza. */}
      <p className="muted">{title}</p>

      {/* A kiszámított statisztikai érték megjelenítése. */}
      <h2>{value}</h2>

      {/* Az értékhez kapcsolódó kiegészítő információ. */}
      <span className="small-muted">{detail}</span>
    </article>
  );
}

/**
 * A Study Planner főoldalát megjelenítő React-komponens.
 *
 * A Dashboard a központi feladatlista alapján összesített
 * statisztikákat számol és jelenít meg.
 *
 * Megmutatja az összes, a teljesített, a még hátralévő
 * és a lejárt határidejű feladatok számát, valamint
 * a következő hét nap határidőinek számát.
 *
 * Egy külön listában megjeleníti az öt legkorábbi
 * határidejű, még nem teljesített feladatot is.
 *
 * A feladatok és tantárgyak adatait propsokon keresztül
 * kapja a szülő App komponenstől.
 * Az adatokat nem módosítja, csak feldolgozza és megjeleníti.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {DashboardTask[]} props.tasks - Az összes feladat.
 * @param {DashboardSubject[]} props.subjects - A tantárgyak listája.
 * @param {() => void} props.onNewTask - Új feladat létrehozását indító függvény.
 * @param {(taskId: string) => void} props.onEditTask - Feladat szerkesztését indító függvény.
 * @returns {import("react").ReactElement} A Dashboard felülete.
 */
export default function Dashboard({
  tasks,
  subjects,
  onNewTask,
  onEditTask
}) {

  // Megszámoljuk a már teljesített feladatokat.
  // A filter() csak a completed === true állapotú
  // elemeket választja ki, a length pedig megszámolja őket.
  const completed = tasks.filter(
    task => task.completed
  ).length;

  // A még hátralévő feladatok számát az összes
  // feladat és a teljesített feladatok különbsége adja.
  const active = tasks.length - completed;

  // Megszámoljuk a lejárt határidejű feladatokat.
  // Az isOverdue() segédfüggvény ellenőrzi,
  // hogy a határidő elmúlt-e és a feladat nincs-e teljesítve.
  const overdue = tasks.filter(isOverdue).length;

  // Meghatározzuk, hány olyan teljesítetlen feladat van,
  // amelynek határideje ma vagy a következő hét napban van.
  const upcomingWeek = tasks.filter(task => {

    // A daysUntil() megadja, hány nap van hátra
    // a feladat határidejéig.
    const days = daysUntil(task.deadline);

    // Csak azok a feladatok számítanak bele:
    // - amelyek még nincsenek teljesítve;
    // - amelyeknek van érvényes határidejük;
    // - amelyek határideje 0 és 7 nap közé esik.
    return !task.completed &&
      days !== null &&
      days >= 0 &&
      days <= 7;
  }).length;

  // Elkészítjük a legkorábbi határidejű feladatok listáját.
  //
  // A spread operátor új tömböt hoz létre, így az
  // eredeti tasks állapotot nem módosítja a rendezés.
  //
  // A filter() eltávolítja a teljesített és
  // határidő nélküli feladatokat.
  //
  // A sort() határidő szerint növekvő sorrendbe rendezi
  // az elemeket. A localeCompare() a dátumszövegeket
  // hasonlítja össze.
  //
  // A slice(0, 5) az első öt feladatot választja ki.
  const upcoming = [...tasks]
    .filter(task => !task.completed && task.deadline)
    .sort((a, b) =>
      a.deadline.localeCompare(b.deadline)
    )
    .slice(0, 5);

  // Kiszámítjuk a feladatok teljesítési arányát.
  //
  // Az elkészült feladatok számát elosztjuk az összes
  // feladat számával, majd megszorozzuk százzal.
  //
  // A Math.round() egész számra kerekíti az eredményt.
  // Ha még nincs feladat, az érték 0 lesz,
  // így elkerüljük a nullával való osztást.
  const completionRate = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  return (
    <div className="page-stack">

      {/* A főoldal üdvözlő szekciója. */}
      <section className="welcome-panel">
        <div>
          <span className="eyebrow">
            A TE TANULÁSI KÖZPONTOD
          </span>

          <h2>Tervezd meg a következő lépésed!</h2>

          <p>
            Rendszerezd a teendőidet, kövesd a határidőket,
            és haladj a céljaid felé.
          </p>
        </div>

        {/*
          Az Új feladat gomb meghívja az App komponenstől
          propsként kapott onNewTask eseménykezelőt.
          Ez megnyitja a feladat létrehozására szolgáló űrlapot.
        */}
        <button
          className="btn btn-light"
          onClick={onNewTask}
        >
          + Feladat hozzáadása
        </button>
      </section>

      {/* A főoldali statisztikai kártyák megjelenítése. */}
      <div className="summary-grid">

        {/*
          Minden SummaryCard ugyanazt a komponenst használja,
          de különböző propsokat kap.
          Ez lehetővé teszi a komponens újrafelhasználását.
        */}
        <SummaryCard
          icon="▤"
          title="Összes feladat"
          value={tasks.length}
          detail="Rögzített teendők"
        />

        <SummaryCard
          icon="✓"
          title="Elkészült"
          value={completed}
          detail={`${completionRate}% teljesítve`}
        />

        <SummaryCard
          icon="◷"
          title="Folyamatban"
          value={active}
          detail="Még elvégzendő"
        />

        <SummaryCard
          icon="!"
          title="Lejárt határidő"
          value={overdue}
          detail={`${upcomingWeek} határidő 7 napon belül`}
        />
      </div>

      {/* A legkorábbi határidejű feladatok listája. */}
      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Közelgő határidők</h2>
            <p>A legfontosabb következő teendőid</p>
          </div>
        </div>

        {/*
          Feltételes renderelés:
          ha nincs megjeleníthető feladat, üres állapotot
          mutatunk, különben megjelenítjük a feladatlistát.
        */}
        {upcoming.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✓</div>
            <h3>Nincs közelgő határidő</h3>
            <p>Adj hozzá egy új feladatot!</p>
          </div>
        ) : (
          <div className="upcoming-list">

            {/*
              A map() végighalad az öt kiválasztott feladaton,
              és minden feladathoz külön listaelemet hoz létre.
            */}
            {upcoming.map(task => {

              // Megkeressük a feladathoz tartozó tantárgyat.
              // A find() az első olyan tantárgyat adja vissza,
              // amelynek azonosítója megegyezik a subjectId-val.
              const subject = subjects.find(
                item => item.id === task.subjectId
              );

              return (
                <button
                  key={task.id}
                  className="upcoming-item"

                  // Kattintáskor a feladat azonosítóját átadjuk
                  // az App komponenstől kapott onEditTask függvénynek.
                  // Ez megnyitja a kiválasztott feladat szerkesztését.
                  onClick={() => onEditTask(task.id)}
                >
                  <span className="upcoming-dot" />

                  <span className="upcoming-info">
                    <strong>{task.title}</strong>

                    <small>
                      {/*
                        Az opcionális láncolás (?.) megakadályozza
                        a hibát, ha a tantárgy nem található.
                        Ilyenkor a Nincs tantárgy szöveg jelenik meg.
                      */}
                      {subject?.name || "Nincs tantárgy"}
                    </small>
                  </span>

                  {/*
                    A lejárt határidőket külön CSS-osztály jelöli,
                    hogy a felhasználó könnyen észrevegye őket.
                  */}
                  <span className={
                    isOverdue(task)
                      ? "deadline overdue"
                      : "deadline"
                  }>
                    {formatDate(task.deadline)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
