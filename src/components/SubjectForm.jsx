import { useState } from "react";

/**
 * A tantárgy adatainak szerkezete.
 *
 * @typedef {Object} Subject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy neve.
 * @property {string} color - A tantárgy megjelenítési színe.
 */

/**
 * Tantárgy létrehozására és módosítására szolgáló React-komponens.
 *
 * A komponens egy űrlapot jelenít meg, amelyben a felhasználó
 * megadhatja a tantárgy nevét és megjelenítési színét.
 *
 * Ugyanazt az űrlapot használjuk új tantárgy létrehozásához
 * és meglévő tantárgy szerkesztéséhez.
 *
 * Az űrlap ellenőrzi, hogy létezik-e már azonos nevű
 * tantárgy, és megakadályozza a duplikált nevek mentését.
 *
 * A komponens a useState hookkal kezeli az űrlapmezőket.
 * A mentési és megszakítási műveleteket a szülőkomponenstől
 * kapott függvényeken keresztül végzi.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Subject|null} props.subject - A szerkesztendő tantárgy, vagy null új tantárgynál.
 * @param {Subject[]} props.subjects - A már létrehozott tantárgyak listája.
 * @param {(values: {name: string, color: string}) => void} props.onSave - A mentést kezelő függvény.
 * @param {() => void} props.onCancel - Az űrlap bezárását kezelő függvény.
 * @returns {import("react").ReactElement} A tantárgyűrlap JSX-eleme.
 */
export default function SubjectForm({
  subject,
  subjects,
  onSave,
  onCancel
}) {

  // A useState hook segítségével tároljuk
  // a tantárgy nevének aktuális értékét.
  //
  // Ha meglévő tantárgyat szerkesztünk,
  // a mező a tantárgy jelenlegi nevével indul.
  //
  // Új tantárgy létrehozásakor a mező üres.
  const [name, setName] = useState(subject?.name || "");

  // A tantárgy színét külön state-ben tároljuk.
  //
  // Szerkesztéskor a korábban beállított szín jelenik meg.
  // Új tantárgynál alapértelmezett lila színt használunk.
  const [color, setColor] = useState(
    subject?.color || "#7c3aed"
  );

  // Ellenőrizzük, hogy létezik-e már a megadott névvel
  // egy másik tantárgy.
  //
  // A some() metódus akkor ad vissza true értéket,
  // ha a tömb legalább egy eleme megfelel a feltételnek.
  //
  // Az item.id !== subject?.id kizárja a szerkesztés
  // alatt álló tantárgyat az ellenőrzésből,
  // így saját magával nem tekintjük duplikáltnak.
  //
  // A trim() eltávolítja a felesleges szóközöket
  // a nevek elejéről és végéről.
  //
  // A toLocaleLowerCase("hu-HU") kisbetűssé alakítja
  // a szöveget a magyar nyelvi szabályok szerint,
  // így a kis- és nagybetűk különbsége nem számít.
  const duplicate = subjects.some(item =>
    item.id !== subject?.id &&
    item.name.trim().toLocaleLowerCase("hu-HU") ===
      name.trim().toLocaleLowerCase("hu-HU")
  );

  /**
   * Ellenőrzi és továbbítja a tantárgyűrlap adatait.
   *
   * A függvény az űrlap elküldésekor fut le.
   * Megakadályozza az oldal alapértelmezett újratöltését,
   * majd ellenőrzi a tantárgy nevét.
   *
   * Ha a név üres vagy már létezik azonos nevű
   * tantárgy, a mentés nem történik meg.
   *
   * Érvényes adatok esetén az onSave függvénynek
   * továbbítja a tantárgy nevét és színét.
   *
   * A tényleges létrehozást vagy módosítást
   * az App komponens saveSubject() függvénye végzi.
   *
   * @param {import("react").FormEvent<HTMLFormElement>} event - Az űrlap elküldési eseménye.
   * @returns {void} Nem ad vissza értéket.
   */
  function handleSubmit(event) {

    // Megakadályozzuk a böngésző alapértelmezett
    // űrlapküldési viselkedését, amely újratölthetné az oldalt.
    event.preventDefault();

    // Ha nincs megadva tantárgynév, vagy már létezik
    // ilyen nevű tantárgy, megszakítjuk a mentést.
    if (!name.trim() || duplicate) return;

    // Az érvényes adatokat átadjuk a szülőkomponensnek.
    //
    // A név elejéről és végéről eltávolítjuk
    // a felesleges szóközöket.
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
        {/* Az űrlap fejléce és bezárógombja. */}
        <div className="modal-header">

          {/*
            Feltételes renderelés:
            ha a subject létezik, szerkesztési módot
            jelenítünk meg, különben új tantárgyat hozunk létre.
          */}
          <h2>
            {subject
              ? "Tantárgy szerkesztése"
              : "Új tantárgy"}
          </h2>

          {/*
            A bezárógomb az onCancel függvényt hívja meg.
            A szülőkomponens ennek segítségével bezárja
            az űrlapot mentés nélkül.
          */}
          <button
            className="icon-button"
            onClick={onCancel}
            aria-label="Bezárás"
          >
            ✕
          </button>
        </div>

        {/*
          Az onSubmit eseményhez a handleSubmit függvényt
          rendeljük, amely a mentés előtti ellenőrzést végzi.
        */}
        <form onSubmit={handleSubmit}>

          {/*
            A tantárgy nevének beviteli mezője.
            Ez egy kontrollált űrlapelem:
            értékét a name state tárolja.

            A setName() minden változtatáskor frissíti
            az állapotot, amely újrarenderelést válthat ki.

            A required kötelezővé teszi a mező kitöltését,
            a maxLength pedig 60 karakterre korlátozza.
          */}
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

          {/*
            A tantárgy megjelenítési színének kiválasztása.
            A type="color" egy böngésző által biztosított
            színválasztó felületet jelenít meg.

            A kiválasztott színt a color state tárolja,
            a setColor() pedig módosítja az értékét.
          */}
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

          {/*
            A hibaüzenet csak akkor jelenik meg,
            ha a duplicate értéke true.

            Ez visszajelzést biztosít a felhasználónak,
            hogy miért nem menthető a tantárgy.
          */}
          {duplicate && (
            <p className="form-error">
              Már létezik ilyen nevű tantárgy.
            </p>
          )}

          <div className="modal-actions">

            {/*
              A Mégse gomb megszakítja a műveletet.
              A type="button" megakadályozza,
              hogy a gomb elküldje az űrlapot.
            */}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
            >
              Mégse
            </button>

            {/*
              A Mentés gomb elküldi az űrlapot,
              ami meghívja a handleSubmit függvényt.

              A gomb le van tiltva, ha a név üres,
              vagy már létezik ilyen nevű tantárgy.
            */}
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
