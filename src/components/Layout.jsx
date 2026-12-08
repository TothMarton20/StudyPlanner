/**
 * A navigációs menü egy elemének adatszerkezete.
 *
 * @typedef {Object} NavigationItem
 * @property {string} id - Az oldal egyedi azonosítója.
 * @property {string} label - A menüpont megjelenített neve.
 * @property {string} icon - A menüpont ikonja.
 */

/**
 * Az alkalmazásban elérhető oldalak navigációs adatai.
 *
 * Az id értékét az App komponens az aktív oldal
 * azonosítására használja.
 *
 * A label a menüben és a fejlécben megjelenő szöveg,
 * az icon pedig a menüpont grafikus jelölése.
 *
 * @type {NavigationItem[]}
 */
const navigation = [
  { id: "dashboard", label: "Áttekintés", icon: "▦" },
  { id: "tasks", label: "Feladatok", icon: "☑" },
  { id: "subjects", label: "Tantárgyak", icon: "▤" },
  { id: "calendar", label: "Naptár", icon: "▦" },
  { id: "statistics", label: "Statisztikák", icon: "◫" },
  { id: "timer", label: "Időzítő", icon: "◷" }
];

/**
 * Az alkalmazás oldalsó navigációs menüjét jeleníti meg.
 *
 * A Sidebar segítségével a felhasználó válthat
 * az alkalmazás különböző oldalai között.
 *
 * Az aktív oldalt külön CSS-osztállyal jelöli,
 * hogy a felhasználó lássa, melyik oldalon tartózkodik.
 *
 * A kiválasztott oldal azonosítóját az onPageChange
 * függvénnyel továbbítja a szülőkomponensnek.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.activePage - A jelenleg aktív oldal azonosítója.
 * @param {(pageId: string) => void} props.onPageChange - Az oldalváltást kezelő függvény.
 * @returns {import("react").ReactElement} Az oldalsó navigáció JSX-eleme.
 */
function Sidebar({ activePage, onPageChange }) {
  return (
    <aside className="sidebar">

      {/* Az alkalmazás logójának és nevének megjelenítése. */}
      <div className="brand">
        <span className="brand-symbol">S</span>
        <span>Study Planner</span>
      </div>

      {/*
        A navigációs terület tartalmazza az összes menüpontot.
        Az aria-label a képernyőolvasók számára azonosítja
        a navigáció szerepét.
      */}
      <nav className="navigation" aria-label="Fő navigáció">

        {/*
          A map() végighalad a navigation tömb elemein,
          és minden oldalhoz létrehoz egy navigációs gombot.

          A key attribútum segíti a Reactet a listaelemek
          egyedi azonosításában.
        */}
        {navigation.map(item => (
          <button
            key={item.id}
            type="button"

            // Ha a menüpont azonosítója megegyezik az aktív
            // oldal azonosítójával, megkapja az active osztályt.
            className={
              "nav-button " +
              (activePage === item.id ? "active" : "")
            }

            // Kattintáskor átadjuk a kiválasztott oldal
            // azonosítóját az onPageChange függvénynek.
            // Az App komponens ennek alapján frissíti
            // a page állapotot.
            onClick={() => onPageChange(item.id)}
          >
            {/* A menüponthoz tartozó ikon. */}
            <span className="nav-icon">{item.icon}</span>

            {/* A menüpont megjelenített neve. */}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* Az oldalsáv alsó részén megjelenő kiegészítő szöveg. */}
      <div className="sidebar-footer">
        <span>✦</span> Tanulj tudatosabban!
      </div>
    </aside>
  );
}

/**
 * Az alkalmazás felső fejlécét jeleníti meg.
 *
 * A Header megjeleníti az aktuális oldal nevét
 * és egy gyorsgombot új feladat létrehozásához.
 *
 * Az aktuális oldal nevét a navigation tömbből
 * keresi ki az activePage azonosító alapján.
 *
 * Az Új feladat gomb megnyomásakor meghívja
 * a szülőkomponenstől kapott onNewTask függvényt.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.activePage - A jelenleg aktív oldal azonosítója.
 * @param {() => void} props.onNewTask - Új feladat létrehozását indító függvény.
 * @returns {import("react").ReactElement} A fejléc JSX-eleme.
 */
function Header({ activePage, onNewTask }) {

  // Megkeressük a navigation tömbben az aktív oldalt.
  // A find() az első megfelelő elemet adja vissza.
  // Ha nem talál ilyen elemet, undefined lesz az eredmény.
  const current = navigation.find(
    item => item.id === activePage
  );

  return (
    <header className="topbar">
      <div>

        {/* Az alkalmazás nevének megjelenítése. */}
        <div className="eyebrow">STUDY PLANNER</div>

        {/*
          A fejléc címe az aktuális oldal megnevezése.
          Az opcionális láncolás (?.) megakadályozza
          a hibát, ha a current értéke undefined.

          Ha nem található megfelelő oldal,
          alapértelmezésként az Áttekintés jelenik meg.
        */}
        <h1>{current?.label || "Áttekintés"}</h1>
      </div>

      {/*
        Az Új feladat gomb meghívja az onNewTask függvényt.
        A tényleges űrlapmegnyitást az App komponens kezeli.
      */}
      <button
        type="button"
        className="btn btn-primary"
        onClick={onNewTask}
      >
        + Új feladat
      </button>
    </header>
  );
}

/**
 * Az alkalmazás egységes oldalelrendezését biztosítja.
 *
 * A Layout komponens három fő részből épül fel:
 * - Sidebar: az oldalak közötti navigáció.
 * - Header: az aktuális oldal fejléce.
 * - Main: az aktuális oldal tartalma.
 *
 * A children props segítségével a Layout különböző
 * oldalkomponenseket tud megjeleníteni ugyanabban
 * az egységes elrendezésben.
 *
 * A navigációs és feladatlétrehozási eseménykezelőket
 * továbbadja a megfelelő gyermekkomponenseknek.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.activePage - Az aktív oldal azonosítója.
 * @param {(pageId: string) => void} props.onPageChange - Oldalváltást kezelő függvény.
 * @param {() => void} props.onNewTask - Új feladat létrehozását indító függvény.
 * @param {import("react").ReactNode} props.children - Az aktuális oldal tartalma.
 * @returns {import("react").ReactElement} Az alkalmazás egységes elrendezése.
 */
export default function Layout({
  activePage,
  onPageChange,
  onNewTask,
  children
}) {
  return (
    <div className="app-shell">

      {/*
        A Sidebar megkapja az aktív oldal azonosítóját
        és az oldalváltást végrehajtó eseménykezelőt.
      */}
      <Sidebar
        activePage={activePage}
        onPageChange={onPageChange}
      />

      <div className="main-area">

        {/*
          A Header megkapja az aktuális oldal azonosítóját,
          valamint az új feladat létrehozását indító függvényt.
        */}
        <Header
          activePage={activePage}
          onNewTask={onNewTask}
        />

        {/*
          A children props tartalmazza az App által
          kiválasztott aktuális oldalkomponenst.

          Ennek köszönhetően a közös fejléc és oldalsáv
          megmarad, miközben az oldaltartalom változhat.
        */}
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
