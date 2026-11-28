/**
 * Százalékos teljesítési sávot jelenít meg.
 * @param {object} props - Cím, százalék és szín.
 */
function ProgressBar({ label, percentage, color }) {
  return (
    <div className="statistics-progress">
      <div className="progress-heading">
        <span>{label}</span>
        <strong>{percentage}%</strong>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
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
 * Összesített és tantárgyankénti statisztikákat készít.
 * @param {object} props - Feladatok és tantárgyak.
 */
export default function StatisticsPage({
  tasks,
  subjects
}) {
  const completed = tasks.filter(
    task => task.completed
  ).length;

  const active = tasks.length - completed;

  const percentage = tasks.length
    ? Math.round(completed / tasks.length * 100)
    : 0;

  const groups = [
    ...subjects.map(subject => ({
      id: subject.id,
      name: subject.name,
      color: subject.color,
      tasks: tasks.filter(
        task => task.subjectId === subject.id
      )
    })),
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
      <div className="section-heading">
        <div>
          <h2>Tanulási statisztikák</h2>
          <p>Kövesd nyomon a teljesítményedet.</p>
        </div>
      </div>

      <div className="summary-grid">
        <article className="summary-card">
          <p className="muted">Összes feladat</p>
          <h2>{tasks.length}</h2>
        </article>

        <article className="summary-card">
          <p className="muted">Elvégzett</p>
          <h2>{completed}</h2>
        </article>

        <article className="summary-card">
          <p className="muted">Hátralévő</p>
          <h2>{active}</h2>
        </article>

        <article className="summary-card">
          <p className="muted">Teljesítési arány</p>
          <h2>{percentage}%</h2>
        </article>
      </div>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Összesített haladás</h2>
            <p>Az összes rögzített feladat alapján</p>
          </div>
        </div>

        <ProgressBar
          label="Teljesítés"
          percentage={percentage}
          color="#7c3aed"
        />
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Haladás tantárgyanként</h2>
            <p>
              Elkészült feladatok aránya kategóriánként
            </p>
          </div>
        </div>

        {groups.map(group => {
          const done = group.tasks.filter(
            task => task.completed
          ).length;

          const rate = group.tasks.length
            ? Math.round(
                done / group.tasks.length * 100
              )
            : 0;

          return (
            <div
              className="statistics-group"
              key={group.id}
            >
              <div className="statistics-group-title">
                <strong>{group.name}</strong>
                <span className="small-muted">
                  {done}/{group.tasks.length} feladat
                </span>
              </div>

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