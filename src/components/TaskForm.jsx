import { useState } from "react";

/**
 * Feladat létrehozására és szerkesztésére szolgáló űrlap.
 * @param {object} props - Feladatadatok és eseménykezelők.
 */
export default function TaskForm({
  task,
  subjects,
  onSave,
  onCancel
}) {
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    subjectId: task?.subjectId || "",
    deadline: task?.deadline || "",
    priority: task?.priority || "medium"
  });

  /**
   * Frissíti az űrlap egyik mezőjét.
   * @param {string} field - Mező neve.
   * @param {string} value - Új érték.
   */
  function updateField(field, value) {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  /**
   * Ellenőrzi és továbbítja az űrlap adatait.
   * @param {SubmitEvent} event - Küldési esemény.
   */
  function handleSubmit(event) {
    event.preventDefault();

    if (form.title.trim().length < 2) return;

    onSave({
      ...form,
      title: form.title.trim(),
      description: form.description.trim()
    });
  }

  return (
    <div className="modal-overlay">
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Feladat szerkesztése"
      >
        <div className="modal-header">
          <h2>
            {task ? "Feladat szerkesztése" : "Új feladat"}
          </h2>

          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Bezárás"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="form-field">
            Feladat neve *
            <input
              className="form-input"
              type="text"
              minLength={2}
              maxLength={100}
              required
              autoFocus
              placeholder="Pl. React házi feladat"
              value={form.title}
              onChange={event =>
                updateField("title", event.target.value)
              }
            />
          </label>

          <label className="form-field">
            Leírás
            <textarea
              className="form-input"
              rows={3}
              maxLength={1000}
              placeholder="Részletek a feladatról..."
              value={form.description}
              onChange={event =>
                updateField(
                  "description",
                  event.target.value
                )
              }
            />
          </label>

          <div className="form-row">
            <label className="form-field">
              Tantárgy
              <select
                className="form-input"
                value={form.subjectId}
                onChange={event =>
                  updateField(
                    "subjectId",
                    event.target.value
                  )
                }
              >
                <option value="">Nincs tantárgy</option>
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

            <label className="form-field">
              Prioritás
              <select
                className="form-input"
                value={form.priority}
                onChange={event =>
                  updateField(
                    "priority",
                    event.target.value
                  )
                }
              >
                <option value="low">Alacsony</option>
                <option value="medium">Közepes</option>
                <option value="high">Magas</option>
              </select>
            </label>
          </div>

          <label className="form-field">
            Határidő
            <input
              className="form-input"
              type="date"
              value={form.deadline}
              onChange={event =>
                updateField(
                  "deadline",
                  event.target.value
                )
              }
            />
          </label>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Mégse
            </button>

            <button
              type="submit"
              className="btn btn-primary"
            >
              Mentés
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}