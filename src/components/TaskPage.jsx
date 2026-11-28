import { useState, useMemo } from "react";

import {
  formatDate,
  isOverdue,
  priorityLabel
} from "../utils/data";

/**
 * Szöveges keresőmező a feladatokhoz.
 * @param {object} props - Keresési állapot és módosító.
 */
function TaskSearch({ value, onChange }) {
  return (
    <input
      className="form-input search-input"
      type="search"
      placeholder="Keresés a feladatok között..."
      aria-label="Feladat keresése"
      value={value}
      onChange={event => onChange(event.target.value)}
    />
  );
}

/**
 * A feladatok szűrését és rendezését vezérlő felület.
 * @param {object} props - Szűrők és tantárgyak.
 */
function TaskFilters({ filters, subjects, onChange }) {
  function updateFilter(field, value) {
    onChange({
      ...filters,
      [field]: value
    });
  }

  return (
    <div className="filter-grid">
      <label>
        Állapot
        <select
          className="form-input"
          value={filters.status}
          onChange={event =>
            updateFilter("status", event.target.value)
          }
        >
          <option value="all">Összes</option>
          <option value="active">Folyamatban</option>
          <option value="completed">Elkészült</option>
        </select>
      </label>

      <label>
        Prioritás
        <select
          className="form-input"
          value={filters.priority}
          onChange={event =>
            updateFilter("priority", event.target.value)
          }
        >
          <option value="all">Összes</option>
          <option value="high">Magas</option>
          <option value="medium">Közepes</option>
          <option value="low">Alacsony</option>
        </select>
      </label>

      <label>
        Tantárgy
        <select
          className="form-input"
          value={filters.subject}
          onChange={event =>
            updateFilter("subject", event.target.value)
          }
        >
          <option value="all">Összes tantárgy</option>
          <option value="none">Nincs tantárgy</option>
          {subjects.map(subject => (
            <option
              key={subject.id}
              value={subject.id}
            >
              {subject.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Rendezés
        <select
          className="form-input"
          value={filters.sort}
          onChange={event =>
            updateFilter("sort", event.target.value)
          }
        >
          <option value="deadline">Határidő szerint</option>
          <option value="priority">Prioritás szerint</option>
          <option value="newest">Legújabb elöl</option>
          <option value="title">Név szerint</option>
        </select>
      </label>
    </div>
  );
}

/**
 * Egy feladat adatait és műveleteit jeleníti meg.
 * @param {object} props - Feladat és eseménykezelők.
 */
function TaskCard({
  task,
  subject,
  onEdit,
  onDelete,
  onToggle
}) {
  return (
    <article className={
      "task-card " + (task.completed ? "task-done" : "")
    }>
      <button
        type="button"
        className={
          "task-checkbox " +
          (task.completed ? "checked" : "")
        }
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed
            ? "Feladat visszaállítása"
            : "Feladat teljesítése"
        }
      >
        {task.completed ? "✓" : ""}
      </button>

      <div className="task-content">
        <h3>{task.title}</h3>

        {task.description && (
          <p className="task-description">
            {task.description}
          </p>
        )}

        <div className="task-meta">
          <span className="subject-tag">
            {subject?.name || "Nincs tantárgy"}
          </span>

          <span className={
            "priority-tag " + task.priority
          }>
            {priorityLabel(task.priority)}
          </span>

          {task.deadline && (
            <span className={
              isOverdue(task)
                ? "deadline overdue"
                : "deadline"
            }>
              ◷ {formatDate(task.deadline)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button
          className="icon-button"
          onClick={() => onEdit(task.id)}
          aria-label="Feladat szerkesztése"
          title="Szerkesztés"
        >
          ✎
        </button>

        <button
          className="icon-button danger-text"
          onClick={() => onDelete(task.id)}
          aria-label="Feladat törlése"
          title="Törlés"
        >
          ✕
        </button>
      </div>
    </article>
  );
}

/**
 * A megadott feladatok listáját jeleníti meg.
 * @param {object} props - Listaadatok és műveletek.
 */
function TaskList({
  tasks,
  subjects,
  onEdit,
  onDelete,
  onToggle
}) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">☑</div>
        <h3>Nincs megjeleníthető feladat</h3>
        <p>
          Hozz létre egy új feladatot, vagy módosítsd
          a szűrési feltételeket!
        </p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map(task => (
        <TaskCard
          key={task.id}
          task={task}
          subject={subjects.find(
            subject => subject.id === task.subjectId
          )}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

/**
 * A feladatkezelés teljes oldalát jeleníti meg.
 * @param {object} props - Feladatok, szűrők és műveletek.
 */
export default function TaskPage({
  tasks,
  subjects,
  onCreate,
  onEdit,
  onDelete,
  onToggle
}) {
  const [search, setSearch] = useState("");

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    subject: "all",
    sort: "deadline"
  });

  // A lista csak akkor számolódik újra, ha változik
  // valamelyik bemenő adat vagy a szűrési feltétel.
  const filteredTasks = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("hu-HU");

    let result = tasks.filter(task => {
      const matchesSearch =
        task.title.toLocaleLowerCase("hu-HU")
          .includes(query) ||
        (task.description || "")
          .toLocaleLowerCase("hu-HU")
          .includes(query);

      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "completed" &&
          task.completed) ||
        (filters.status === "active" &&
          !task.completed);

      const matchesPriority =
        filters.priority === "all" ||
        task.priority === filters.priority;

      const matchesSubject =
        filters.subject === "all" ||
        (filters.subject === "none" &&
          !task.subjectId) ||
        task.subjectId === filters.subject;

      return matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesSubject;
    });

    const priorityOrder = {
      high: 0,
      medium: 1,
      low: 2
    };

    result = [...result].sort((a, b) => {
      if (filters.sort === "priority") {
        return priorityOrder[a.priority] -
          priorityOrder[b.priority];
      }

      if (filters.sort === "newest") {
        return (b.createdAt || "")
          .localeCompare(a.createdAt || "");
      }

      if (filters.sort === "title") {
        return a.title.localeCompare(
          b.title,
          "hu-HU"
        );
      }

      return (a.deadline || "9999-12-31")
        .localeCompare(b.deadline || "9999-12-31");
    });

    return result;
  }, [tasks, search, filters]);

  return (
    <div className="page-stack">
      <div className="section-heading">
        <div>
          <h2>Feladataim</h2>
          <p>
            {filteredTasks.length} megjelenített feladat
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={onCreate}
        >
          + Új feladat
        </button>
      </div>

      <section className="panel">
        <TaskSearch
          value={search}
          onChange={setSearch}
        />

        <TaskFilters
          filters={filters}
          subjects={subjects}
          onChange={setFilters}
        />
      </section>

      <TaskList
        tasks={filteredTasks}
        subjects={subjects}
        onEdit={onEdit}
        onDelete={onDelete}
        onToggle={onToggle}
      />
    </div>
  );
}