/**
 * Megerősítő párbeszédablak veszélyes műveletekhez.
 * @param {object} props - Szövegek és eseménykezelők.
 */
export default function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel
}) {
  return (
    <div className="modal-overlay">
      <section
        className="modal confirm-modal"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby="confirm-message"
      >
        <div className="warning-icon">!</div>

        <h2>{title}</h2>

        <p className="muted" id="confirm-message">
          {message}
        </p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Mégse
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={onConfirm}
          >
            Törlés
          </button>
        </div>
      </section>
    </div>
  );
}