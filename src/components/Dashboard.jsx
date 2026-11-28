import {
  daysUntil,
  formatDate,
  isOverdue
} from "../utils/data";

/**
 * Összefoglaló kártyát jelenít meg.
 * @param {object} props - Cím, érték és ikon.
 */
function SummaryCard({ title, value, icon, detail }) {
  return (
    <article className="summary-card">
      <div className="summary-icon">{icon}</div>
      <p className="muted">{title}</p>
      <h2>{value}</h2>
      <span className="small-muted">{detail}</span>
    </article>
  );
}

/**
 * A feladatok összesített állapotát és közelgő határidőit mutatja.
 * @param {object} props - Feladatok és eseménykezelők.
 */
export default function Dashboard({
  tasks,
  subjects,
  onNewTask,
  onEditTask
}) {
  const completed = tasks.filter(
    task => task.completed
  ).length;

  const active = tasks.length - completed;

  const overdue = tasks.filter(isOverdue).length;

  const upcomingWeek = tasks.filter(task => {
    const days = daysUntil(task.deadline);

    return !task.completed &&
      days !== null &&
      days >= 0 &&
      days <= 7;
  }).length;

  const upcoming = [...tasks]
    .filter(task => !task.completed && task.deadline)
    .sort((a, b) =>
      a.deadline.localeCompare(b.deadline)
    )
    .slice(0, 5);

  const completionRate = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div>
          <span className="eyebrow">A TE TANULÁSI KÖZPONTOD</span>
          <h2>Tervezd meg a következő lépésed!</h2>
          <p>
            Rendszerezd a teendőidet, kövesd a határidőket,
            és haladj a céljaid felé.
          </p>
        </div>
        <button
          className="btn btn-light"
          onClick={onNewTask}
        >
          + Feladat hozzáadása
        </button>
      </section>

      <div className="summary-grid">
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

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Közelgő határidők</h2>
            <p>A legfontosabb következő teendőid</p>
          </div>
        </div>

        {upcoming.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✓</div>
            <h3>Nincs közelgő határidő</h3>
            <p>Adj hozzá egy új feladatot!</p>
          </div>
        ) : (
          <div className="upcoming-list">
            {upcoming.map(task => {
              const subject = subjects.find(
                item => item.id === task.subjectId
              );

              return (
                <button
                  key={task.id}
                  className="upcoming-item"
                  onClick={() => onEditTask(task.id)}
                >
                  <span className="upcoming-dot" />
                  <span className="upcoming-info">
                    <strong>{task.title}</strong>
                    <small>
                      {subject?.name || "Nincs tantárgy"}
                    </small>
                  </span>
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