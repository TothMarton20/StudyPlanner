const navigation = [
  { id: "dashboard", label: "Áttekintés", icon: "▦" },
  { id: "tasks", label: "Feladatok", icon: "☑" },
  { id: "subjects", label: "Tantárgyak", icon: "▤" },
  { id: "calendar", label: "Naptár", icon: "▦" },
  { id: "statistics", label: "Statisztikák", icon: "◫" },
  { id: "timer", label: "Pomodoro", icon: "◷" }
];

/**
 * Az alkalmazás oldalsó navigációs menüje.
 * @param {object} props - Navigációs tulajdonságok.
 */
function Sidebar({ activePage, onPageChange }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-symbol">S</span>
        <span>Study Planner</span>
      </div>

      <nav className="navigation" aria-label="Fő navigáció">
        {navigation.map(item => (
          <button
            key={item.id}
            type="button"
            className={
              "nav-button " +
              (activePage === item.id ? "active" : "")
            }
            onClick={() => onPageChange(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span>✦</span> Tanulj tudatosabban!
      </div>
    </aside>
  );
}

/**
 * Megjeleníti az aktuális oldal címét és az új feladat gombot.
 * @param {object} props - Fejléc tulajdonságai.
 */
function Header({ activePage, onNewTask }) {
  const current = navigation.find(
    item => item.id === activePage
  );

  return (
    <header className="topbar">
      <div>
        <div className="eyebrow">STUDY PLANNER</div>
        <h1>{current?.label || "Áttekintés"}</h1>
      </div>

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
 * Egységes elrendezést biztosít minden alkalmazásoldalnak.
 * @param {object} props - Elrendezési tulajdonságok.
 */
export default function Layout({
  activePage,
  onPageChange,
  onNewTask,
  children
}) {
  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onPageChange={onPageChange}
      />

      <div className="main-area">
        <Header
          activePage={activePage}
          onNewTask={onNewTask}
        />

        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}