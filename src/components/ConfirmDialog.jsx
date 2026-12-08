/**
 * Megerősítő párbeszédablakot megjelenítő React-komponens.
 *
 * A komponens olyan műveleteknél használható, amelyek
 * végrehajtása előtt a felhasználó megerősítése szükséges.
 * A Study Planner alkalmazásban feladatok és tantárgyak
 * törlésekor jelenik meg.
 *
 * Két lehetőséget biztosít:
 * - A törlés megerősítése az onConfirm függvénnyel.
 * - A művelet megszakítása az onCancel függvénnyel.
 *
 * A komponens a törlést nem saját maga hajtja végre,
 * hanem a szülőkomponenstől kapott eseménykezelőt hívja meg.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.title - A párbeszédablak címe.
 * @param {string} props.message - A felhasználónak megjelenített figyelmeztetés.
 * @param {() => void} props.onConfirm - A törlés megerősítésekor meghívott függvény.
 * @param {() => void} props.onCancel - A művelet megszakításakor meghívott függvény.
 * @returns {import("react").ReactElement} A megerősítő párbeszédablak JSX-eleme.
 */
export default function ConfirmDialog({
  title,
  message,
  onConfirm,
  onCancel
}) {
  return (
    // A modal-overlay a teljes képernyőt lefedő hátteret
    // biztosítja, amely kiemeli a megerősítő ablakot.
    <div className="modal-overlay">
      <section
        className="modal confirm-modal"

        // Az alertdialog szerep jelzi a képernyőolvasóknak,
        // hogy a felhasználó figyelmét igénylő ablakról van szó.
        role="alertdialog"

        // Az aria-modal jelzi, hogy modális párbeszédablak
        // van megjelenítve.
        aria-modal="true"

        // Az ablak akadálymentes megnevezése.
        aria-label={title}

        // A figyelmeztető szöveget kapcsolja az ablakhoz.
        aria-describedby="confirm-message"
      >
        {/* Figyelmeztető ikon a törlés jelentőségének jelzésére. */}
        <div className="warning-icon">!</div>

        {/* A párbeszédablak címe a kapott title props alapján. */}
        <h2>{title}</h2>

        {/*
          A figyelmeztető üzenet megjelenítése.
          Az id attribútum kapcsolódik az aria-describedby
          attribútumhoz, segítve az akadálymentességet.
        */}
        <p className="muted" id="confirm-message">
          {message}
        </p>

        <div className="modal-actions">

          {/*
            A Mégse gomb meghívja az onCancel függvényt.
            A Study Plannerben ez bezárja a párbeszédablakot
            anélkül, hogy törölné a kiválasztott elemet.
          */}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Mégse
          </button>

          {/*
            A Törlés gomb meghívja az onConfirm függvényt.
            A tényleges törlési logika a szülőkomponensben,
            az App.jsx fájlban található.
          */}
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
