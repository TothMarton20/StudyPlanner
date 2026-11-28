/**
 * Egy tantárgy összefoglaló kártyája.
 * @param {object} props - Tantárgyadatok és műveletek.
 */
function SubjectCard({
  subject,
  tasks,
  onEdit,
  onDelete
}) {
  const relatedTasks = tasks.filter(
    task => task.subjectId === subject.id
  );

  const completed = relatedTasks.filter(
    task => task.completed
  ).length;

  const percentage = relatedTasks.length
    ? Math.round(completed / relatedTasks.length * 100)
    : 0;

  return (
    <article className="subject-card">
      <div
        className="subject-color"
        style={{ backgroundColor: subject.color }}
      />

      <div className="subject-card-header">
        <h3>{subject.name}</h3>

        <div className="task-actions">
          <button
            className="icon-button"
            onClick={() => onEdit(subject.id)}
            aria-label="Tantárgy szerkesztése"
          >
            ✎
          </button>

          <button
            className="icon-button danger-text"
            onClick={() => onDelete(subject.id)}
            aria-label="Tantárgy törlése"
          >
            ✕
          </button>
        </div>
      </div>

      <p className="muted">
        {relatedTasks.length} feladat
      </p>

      <div className="progress-heading">
        <span>Teljesítés</span>
        <strong>{percentage}%</strong>
      </div>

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
 * Tantárgyak listája létrehozási és módosítási lehetőséggel.
 * @param {object} props - Tantárgyak és feladatok.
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
      <div className="section-heading">
        <div>
          <h2>Tantárgyaim</h2>
          <p>
            Rendszerezd a feladataidat tantárgyanként.
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={onCreate}
        >
          + Új tantárgy
        </button>
      </div>

      {subjects.length === 0 ? (
        <div className="panel empty-state">
          <h3>Még nincsenek tantárgyaid</h3>
          <p>Hozd létre az első tantárgyadat!</p>
        </div>
      ) : (
        <div className="subject-grid">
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