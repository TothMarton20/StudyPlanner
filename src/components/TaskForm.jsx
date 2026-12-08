import { useState } from "react";

/**
 * A feladatűrlapon kezelt adatok szerkezete.
 *
 * @typedef {Object} TaskFormValues
 * @property {string} title - A feladat megnevezése.
 * @property {string} description - A feladat részletes leírása.
 * @property {string} subjectId - A hozzárendelt tantárgy azonosítója.
 * @property {string} deadline - A határidő YYYY-MM-DD formátumban.
 * @property {"low"|"medium"|"high"} priority - A feladat prioritása.
 */

/**
 * Az űrlapon kiválasztható tantárgy adatszerkezete.
 *
 * @typedef {Object} TaskFormSubject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy megnevezése.
 */

/**
 * Feladat létrehozására és szerkesztésére szolgáló
 * React-komponens.
 *
 * A komponens egy modális űrlapot jelenít meg, amelyben
 * a felhasználó megadhatja a feladat nevét, leírását,
 * tantárgyát, prioritását és határidejét.
 *
 * Ugyanazt az űrlapot használjuk új feladat felvételére
 * és meglévő feladat szerkesztésére.
 *
 * A beviteli mezők értékeit a useState hook tárolja.
 * Az adatok változtatását az updateField() függvény,
 * a mentés előtti ellenőrzést a handleSubmit() végzi.
 *
 * A komponens nem módosítja közvetlenül a központi
 * feladatlistát, hanem az onSave eseménykezelővel
 * továbbítja az adatokat a szülő App komponensnek.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {(TaskFormValues & {id: string})|null} props.task - A szerkesztendő feladat, vagy null új feladat esetén.
 * @param {TaskFormSubject[]} props.subjects - A kiválasztható tantárgyak listája.
 * @param {(values: TaskFormValues) => void} props.onSave - A mentést kezelő függvény.
 * @param {() => void} props.onCancel - Az űrlap bezárását kezelő függvény.
 * @returns {import("react").ReactElement} A feladatűrlap JSX-eleme.
 */
export default function TaskForm({
  task,
  subjects,
  onSave,
  onCancel
}) {

  // A useState hookban egy objektumként tároljuk
  // a feladatűrlap összes mezőjének aktuális értékét.
  //
  // Ha meglévő feladatot szerkesztünk, az űrlap
  // a feladat korábban mentett adataival indul.
  //
  // Új feladat esetén a szöveges mezők üresek,
  // a prioritás alapértelmezett értéke pedig "medium".
  //
  // Az opcionális láncolás (?.) megakadályozza a hibát,
  // ha a task értéke null vagy undefined.
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    subjectId: task?.subjectId || "",
    deadline: task?.deadline || "",
    priority: task?.priority || "medium"
  });

  /**
   * Frissíti a feladatűrlap egyik mezőjének értékét.
   *
   * A függvény a mező nevét és új értékét kapja meg,
   * majd a setForm() segítségével módosítja az állapotot.
   *
   * A spread operátor (...) megtartja a korábbi mezőket,
   * a [field] pedig dinamikusan kiválasztja a módosítandó
   * objektumtulajdonságot.
   *
   * Így egyetlen függvénnyel kezelhetjük az összes
   * űrlapmező változtatását.
   *
   * @param {string} field - A módosítandó mező neve.
   * @param {string} value - A mező új értéke.
   * @returns {void} Nem ad vissza értéket.
   */
  function updateField(field, value) {

    // A previous az űrlap korábbi állapotát tartalmazza.
    //
    // Új objektumot hozunk létre, hogy a React
    // megfelelően érzékelje az állapotváltozást.
    //
    // A [field]: value csak a kiválasztott mezőt
    // módosítja, a többi mező értéke megmarad.
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  }

  /**
   * Ellenőrzi és továbbítja a feladatűrlap adatait.
   *
   * A függvény az űrlap elküldésekor fut le.
   * Megakadályozza a böngésző alapértelmezett
   * űrlapküldését és az oldal újratöltését.
   *
   * Ellenőrzi, hogy a feladat neve a felesleges
   * szóközök eltávolítása után legalább két karakteres-e.
   *
   * Érvényes adatok esetén az onSave függvénynek
   * továbbítja az űrlap aktuális értékeit.
   *
   * A tényleges létrehozás vagy módosítás
   * az App komponensben történik.
   *
   * @param {import("react").FormEvent<HTMLFormElement>} event - Az űrlapküldési esemény.
   * @returns {void} Nem ad vissza értéket.
   */
  function handleSubmit(event) {

    // Megakadályozzuk az alapértelmezett űrlapküldést,
    // amely egyébként újratölthetné a weboldalt.
    event.preventDefault();

    // A trim() eltávolítja a feladat nevének
    // elején és végén található felesleges szóközöket.
    //
    // Ha a név ezek után két karakternél rövidebb,
    // megszakítjuk a mentést.
    if (form.title.trim().length < 2) return;

    // Az érvényes adatokat átadjuk a szülőkomponensnek.
    //
    // A spread operátorral átvesszük az űrlap
    // összes mezőjét, majd a title és description
    // értékét a trim() segítségével megtisztítjuk.
    //
    // Az onSave a központi feladatlista módosítását
    // kezdeményezi az App komponensben.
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
        {/* Az űrlap címe és bezárógombja. */}
        <div className="modal-header">

          {/*
            Feltételes renderelés:
            ha a task létezik, szerkesztési módot
            jelenítünk meg, különben új feladatot hozunk létre.
          */}
          <h2>
            {task ? "Feladat szerkesztése" : "Új feladat"}
          </h2>

          {/*
            A bezárógomb az onCancel függvényt hívja meg.
            A type="button" megakadályozza, hogy a gomb
            űrlapküldést indítson.
          */}
          <button
            type="button"
            className="icon-button"
            onClick={onCancel}
            aria-label="Bezárás"
          >
            ✕
          </button>
        </div>

        {/*
          Az onSubmit eseményhez a handleSubmit függvényt
          rendeljük, amely ellenőrzi és továbbítja az adatokat.
        */}
        <form onSubmit={handleSubmit}>

          {/*
            A feladat neve kötelező mező.
            Legalább 2 és legfeljebb 100 karakter adható meg.

            Ez egy kontrollált űrlapelem:
            értékét a form.title state tartalmazza.

            Az onChange minden módosításkor meghívja
            az updateField() függvényt a title mező nevével
            és a felhasználó által beírt új értékkel.
          */}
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

          {/*
            A leírás opcionális, többsoros szöveges mező.
            Legfeljebb 1000 karaktert engedélyez.

            A mező aktuális értékét a form.description
            tárolja, változásakor a setForm frissül
            az updateField() függvényen keresztül.
          */}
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

            {/*
              A tantárgyválasztó a subjects propsban
              kapott tantárgyakat jeleníti meg.

              A map() minden tantárgyhoz egy option
              elemet hoz létre.

              Az option értéke a tantárgy egyedi azonosítója,
              amelyet a form.subjectId mezőben tárolunk.

              Az üres érték azt jelenti, hogy a feladat
              nincs tantárgyhoz rendelve.
            */}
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

            {/*
              A prioritásválasztó három lehetséges
              értéket tartalmaz:

              low: alacsony prioritás;
              medium: közepes prioritás;
              high: magas prioritás.

              A kiválasztott értéket a form.priority
              állapotmezőben tároljuk.
            */}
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

          {/*
            A határidő megadására natív HTML date inputot
            használunk.

            A böngésző dátumválasztó felületet biztosít,
            az értéket pedig YYYY-MM-DD formátumban tároljuk.

            A mező opcionális, ezért a felhasználó
            határidő nélküli feladatot is létrehozhat.
          */}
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

            {/*
              A Mégse gomb meghívja az onCancel függvényt,
              amely bezárja az űrlapot mentés nélkül.
            */}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Mégse
            </button>

            {/*
              A Mentés gomb type="submit" beállítással
              elküldi az űrlapot.

              Ez meghívja a handleSubmit függvényt,
              amely ellenőrzi és továbbítja az adatokat.
            */}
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
