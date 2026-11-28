import { useState } from "react";

/**
 * Tantárgy létrehozására és módosítására szolgáló űrlap.
 * @param {object} props - Tantárgyadatok és eseménykezelők.
 */
export default function SubjectForm({
  subject,
  subjects,
  onSave,
  onCancel
}) {
  const [name, setName] = useState(subject?.name || "");
  const [color, setColor] = useState(
    subject?.color || "#7c3aed"
  );

  const duplicate = subjects.some(item =>
    item.id !== subject?.id &&
    item.name.trim().toLocaleLowerCase("hu-HU") ===
      name.trim().toLocaleLowerCase("hu-HU")
  );

  /**
   * Ellenőrzi és továbbítja a tantárgy adatait.
   * @param {SubmitEvent} event - Űrlapküldési esemény.
   */
  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim() || duplicate) return;

    onSave({
      name: name.trim(),
      color
    });
  }

  return (
    <div className="modal-overlay">
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label="Tantárgy űrlap"
      >
        <div className="modal-header">
          <h2>
            {subject
              ? "Tantárgy szerkesztése"
              : "Új tantárgy"}
          </h2>

          <button
            className="icon-button"
            onClick={onCancel}
            aria-label="Bezárás"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label className="form-field">
            Tantárgy neve *
            <input
              type="text"
              className="form-input"
              value={name}
              maxLength={60}
              required
              autoFocus
              onChange={event =>
                setName(event.target.value)
              }
              placeholder="Pl. Adatbázisok"
            />
          </label>

          <label className="form-field">
            Tantárgy színe
            <input
              className="color-input"
              type="color"
              value={color}
              onChange={event =>
                setColor(event.target.value)
              }
            />
          </label>

          {duplicate && (
            <p className="form-error">
              Már létezik ilyen nevű tantárgy.
            </p>
          )}

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Mégse
            </button>

            <button
              className="btn btn-primary"
              type="submit"
              disabled={duplicate || !name.trim()}
            >
              Mentés
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}