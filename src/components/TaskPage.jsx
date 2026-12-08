import { useState, useMemo } from "react";

import {
  formatDate,
  isOverdue,
  priorityLabel
} from "../utils/data";

/**
 * A feladatkezelő oldalon használt feladat adatszerkezete.
 *
 * @typedef {Object} Task
 * @property {string} id - A feladat egyedi azonosítója.
 * @property {string} title - A feladat megnevezése.
 * @property {string} [description] - A feladat részletes leírása.
 * @property {string} [subjectId] - A hozzárendelt tantárgy azonosítója.
 * @property {string} [deadline] - A határidő YYYY-MM-DD formátumban.
 * @property {"low"|"medium"|"high"} priority - A feladat prioritása.
 * @property {boolean} completed - A feladat teljesítési állapota.
 * @property {string} [createdAt] - A létrehozás időpontja.
 */

/**
 * A feladatkezelő oldalon használt tantárgy adatszerkezete.
 *
 * @typedef {Object} TaskSubject
 * @property {string} id - A tantárgy egyedi azonosítója.
 * @property {string} name - A tantárgy megnevezése.
 */

/**
 * A feladatlista szűrési és rendezési beállításai.
 *
 * @typedef {Object} TaskFilterValues
 * @property {"all"|"active"|"completed"} status - Állapotszűrő.
 * @property {"all"|"low"|"medium"|"high"} priority - Prioritásszűrő.
 * @property {string} subject - Tantárgyszűrő azonosítója.
 * @property {"deadline"|"priority"|"newest"|"title"} sort - Rendezési mód.
 */

/**
 * Szöveges feladatkeresőt megjelenítő React-komponens.
 *
 * A komponens egy kontrollált keresőmezőt biztosít,
 * amelynek aktuális értékét a szülő TaskPage tárolja.
 *
 * A felhasználó által beírt szöveget az onChange
 * függvényen keresztül továbbítja a szülőkomponensnek.
 *
 * A tényleges keresést nem ez a komponens végzi,
 * hanem a TaskPage szűrési logikája.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {string} props.value - A keresőmező aktuális értéke.
 * @param {(value: string) => void} props.onChange - A keresési szöveget módosító függvény.
 * @returns {import("react").ReactElement} A keresőmező JSX-eleme.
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
 * A feladatok szűrését és rendezését beállító felület.
 *
 * A komponens négy legördülő mezőt jelenít meg:
 * - Feladat állapota.
 * - Feladat prioritása.
 * - Hozzárendelt tantárgy.
 * - Rendezés módja.
 *
 * A beállításokat a szülő TaskPage komponens tárolja.
 * A változtatásokat az onChange függvény továbbítja.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {TaskFilterValues} props.filters - Az aktuális szűrési beállítások.
 * @param {TaskSubject[]} props.subjects - A tantárgyak listája.
 * @param {(filters: TaskFilterValues) => void} props.onChange - A szűrőket frissítő függvény.
 * @returns {import("react").ReactElement} A szűrőfelület JSX-eleme.
 */
function TaskFilters({ filters, subjects, onChange }) {

  /**
   * Frissíti a kiválasztott szűrési beállítást.
   *
   * A spread operátorral átmásolja a korábbi beállításokat,
   * majd a [field] segítségével a megadott mezőt módosítja.
   *
   * Az új objektumot átadja az onChange függvénynek.
   * Így a többi szűrési feltétel változatlan marad.
   *
   * @param {keyof TaskFilterValues} field - A módosítandó szűrő neve.
   * @param {string} value - A kiválasztott szűrő új értéke.
   * @returns {void} Nem ad vissza értéket.
   */
  function updateFilter(field, value) {
    onChange({
      ...filters,
      [field]: value
    });
  }

  return (
    <div className="filter-grid">

      {/* A feladatok teljesítési állapota alapján szűrünk. */}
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

      {/* A prioritásszűrő alacsony, közepes és magas értékeket kezel. */}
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

      {/*
        A tantárgyszűrő lehetőséget ad az összes feladat,
        a tantárgy nélküli feladatok és egy konkrét
        tantárgyhoz rendelt feladatok kiválasztására.

        A map() minden tantárgyhoz külön option elemet készít.
      */}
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

      {/*
        A rendezésnél négy lehetőség áll rendelkezésre:
        határidő, prioritás, létrehozási idő és név.

        A tényleges rendezést a TaskPage useMemo
        callback függvényében végezzük.
      */}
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
 * Egyetlen feladatot megjelenítő React-komponens.
 *
 * A TaskCard megjeleníti a feladat nevét, leírását,
 * tantárgyát, prioritását és határidejét.
 *
 * A teljesített feladatokat külön megjelenéssel jelöli,
 * a lejárt határidőket pedig kiemeli.
 *
 * A kártyáról kezdeményezhető:
 * - A feladat teljesített állapotának módosítása.
 * - A feladat szerkesztése.
 * - A feladat törlése.
 *
 * A műveleteket a szülőkomponenstől kapott
 * eseménykezelő függvényeken keresztül indítja el.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Task} props.task - A megjelenítendő feladat.
 * @param {TaskSubject|undefined} props.subject - A feladathoz tartozó tantárgy.
 * @param {(taskId: string) => void} props.onEdit - A szerkesztést indító függvény.
 * @param {(taskId: string) => void} props.onDelete - A törlést indító függvény.
 * @param {(taskId: string) => void} props.onToggle - A teljesítési állapotot módosító függvény.
 * @returns {import("react").ReactElement} A feladatkártya JSX-eleme.
 */
function TaskCard({
  task,
  subject,
  onEdit,
  onDelete,
  onToggle
}) {
  return (
    // A teljesített feladatok task-done CSS-osztályt kapnak.
    <article className={
      "task-card " + (task.completed ? "task-done" : "")
    }>

      {/*
        A teljesítési állapotot módosító gomb.
        Kattintáskor az onToggle megkapja a feladat azonosítóját.

        Az aria-label a feladat állapotának megfelelően változik,
        így a gomb akadálymentes megnevezést is kap.
      */}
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

        {/* A feladat megnevezése. */}
        <h3>{task.title}</h3>

        {/* A leírást csak akkor jelenítjük meg, ha nem üres. */}
        {task.description && (
          <p className="task-description">
            {task.description}
          </p>
        )}

        <div className="task-meta">

          {/*
            A tantárgy nevét opcionális láncolással olvassuk ki.
            Ha nincs hozzárendelt tantárgy, alapértelmezett
            szövegként a "Nincs tantárgy" jelenik meg.
          */}
          <span className="subject-tag">
            {subject?.name || "Nincs tantárgy"}
          </span>

          {/*
            A priorityLabel() a tárolt prioritásértékből
            felhasználóbarát magyar megnevezést készít.

            A CSS-osztály segítségével a prioritás
            vizuálisan is megkülönböztethető.
          */}
          <span className={
            "priority-tag " + task.priority
          }>
            {priorityLabel(task.priority)}
          </span>

          {/*
            A határidőt csak akkor jelenítjük meg,
            ha a feladathoz tartozik határidő.

            Az isOverdue() ellenőrzi, hogy lejárt-e,
            a formatDate() pedig megjeleníthető
            dátumszöveggé alakítja az értéket.
          */}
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

        {/*
          A szerkesztőgomb az onEdit függvényt hívja meg.
          Átadja a feladat azonosítóját, így az App
          meg tudja nyitni a megfelelő TaskForm űrlapot.
        */}
        <button
          className="icon-button"
          onClick={() => onEdit(task.id)}
          aria-label="Feladat szerkesztése"
          title="Szerkesztés"
        >
          ✎
        </button>

        {/*
          A törlőgomb az onDelete eseménykezelőt hívja meg.
          A tényleges törlést a központi állapotot kezelő
          szülőkomponens végzi.
        */}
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
 * Feladatkártyák listáját megjelenítő React-komponens.
 *
 * A kapott feladatokon a map() segítségével halad végig,
 * és minden feladathoz létrehoz egy TaskCard komponenst.
 *
 * A feladatokhoz megkeresi a hozzárendelt tantárgyat,
 * és továbbadja a műveleti eseménykezelőket.
 *
 * Ha a lista üres, tájékoztató üzenetet jelenít meg.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Task[]} props.tasks - A megjelenítendő feladatok.
 * @param {TaskSubject[]} props.subjects - A tantárgyak listája.
 * @param {(taskId: string) => void} props.onEdit - Szerkesztést indító függvény.
 * @param {(taskId: string) => void} props.onDelete - Törlést indító függvény.
 * @param {(taskId: string) => void} props.onToggle - Teljesítési állapotot módosító függvény.
 * @returns {import("react").ReactElement} A feladatlista vagy az üres állapot.
 */
function TaskList({
  tasks,
  subjects,
  onEdit,
  onDelete,
  onToggle
}) {

  // Ha a szűrés után nem marad megjeleníthető feladat,
  // egy tájékoztató üzenettel jelezzük az üres listát.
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

      {/*
        A map() minden feladathoz külön TaskCardot készít.

        A subjects.find() megkeresi az adott feladathoz
        tartozó tantárgyat a subjectId alapján.

        A key a React számára biztosít egyedi azonosítót,
        a műveleti függvényeket pedig propsként továbbadjuk.
      */}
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
 * A Study Planner feladatkezelő oldalát megjelenítő
 * fő React-komponens.
 *
 * A komponens összefogja a keresést, a szűrést,
 * a rendezést és a feladatlista megjelenítését.
 *
 * A useState hookkal tárolja a keresési szöveget
 * és a felhasználó által választott szűrési beállításokat.
 *
 * A useMemo hookkal kiszámítja a szűrt és rendezett
 * feladatlistát, és az eredményt megőrzi addig,
 * amíg a függőségek nem változnak.
 *
 * A feladatok létrehozását, szerkesztését,
 * törlését és teljesítését a szülő App komponenstől
 * kapott eseménykezelőkön keresztül kezdeményezi.
 *
 * @param {Object} props - A komponens bemeneti tulajdonságai.
 * @param {Task[]} props.tasks - Az összes feladat listája.
 * @param {TaskSubject[]} props.subjects - A tantárgyak listája.
 * @param {() => void} props.onCreate - Új feladat létrehozását indító függvény.
 * @param {(taskId: string) => void} props.onEdit - Feladat szerkesztését indító függvény.
 * @param {(taskId: string) => void} props.onDelete - Feladat törlését indító függvény.
 * @param {(taskId: string) => void} props.onToggle - Teljesítési állapotot módosító függvény.
 * @returns {import("react").ReactElement} A feladatkezelő oldal JSX-eleme.
 */
export default function TaskPage({
  tasks,
  subjects,
  onCreate,
  onEdit,
  onDelete,
  onToggle
}) {

  // A keresőmező aktuális szövegét useState-ben tároljuk.
  // Alapértelmezésként a keresési szöveg üres.
  const [search, setSearch] = useState("");

  // A szűrési és rendezési beállításokat
  // egy közös state-objektumban kezeljük.
  //
  // Kezdetben minden feladat látható,
  // a rendezés pedig határidő szerint történik.
  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    subject: "all",
    sort: "deadline"
  });

  // A useMemo megőrzi a szűrés és rendezés eredményét.
  //
  // Újraszámításra akkor van szükség, ha megváltozik:
  // - a feladatlista (tasks);
  // - a keresési szöveg (search);
  // - valamelyik szűrési vagy rendezési beállítás (filters).
  //
  // Így más, kapcsolódó állapot nélküli renderelések
  // esetén nem kell feleslegesen újraszűrni a listát.
  const filteredTasks = useMemo(() => {

    // A keresési szöveg elejéről és végéről
    // eltávolítjuk a szóközöket, majd kisbetűssé alakítjuk.
    //
    // A magyar nyelvi beállítás segíti a kis- és
    // nagybetűk egységes kezelését.
    const query = search.trim().toLocaleLowerCase("hu-HU");

    // A filter() létrehoz egy új tömböt azokból
    // a feladatokból, amelyek minden aktív
    // keresési és szűrési feltételnek megfelelnek.
    let result = tasks.filter(task => {

      // A keresés a feladat címét és leírását is vizsgálja.
      //
      // Az includes() ellenőrzi, hogy a megadott
      // keresési szöveg szerepel-e valamelyik mezőben.
      //
      // Ha nincs leírás, üres szöveget használunk,
      // így elkerülhető a hiányzó érték miatti hiba.
      const matchesSearch =
        task.title.toLocaleLowerCase("hu-HU")
          .includes(query) ||
        (task.description || "")
          .toLocaleLowerCase("hu-HU")
          .includes(query);

      // Állapot szerinti szűrés:
      // all: minden feladat;
      // completed: csak a teljesített feladatok;
      // active: csak a még nem teljesített feladatok.
      const matchesStatus =
        filters.status === "all" ||
        (filters.status === "completed" &&
          task.completed) ||
        (filters.status === "active" &&
          !task.completed);

      // Prioritás szerinti szűrés.
      //
      // Ha all van kiválasztva, a feltétel mindig igaz.
      // Egyébként a feladat prioritásának meg kell
      // egyeznie a kiválasztott értékkel.
      const matchesPriority =
        filters.priority === "all" ||
        task.priority === filters.priority;

      // Tantárgy szerinti szűrés.
      //
      // all: minden tantárgy;
      // none: tantárgy nélküli feladatok;
      // egyébként: a kiválasztott tantárgy azonosítója.
      const matchesSubject =
        filters.subject === "all" ||
        (filters.subject === "none" &&
          !task.subjectId) ||
        task.subjectId === filters.subject;

      // A feladat csak akkor marad a listában,
      // ha az összes szűrési feltétel igaz.
      //
      // A && logikai ÉS kapcsolatot jelent,
      // tehát a különböző szűrők egyszerre érvényesülnek.
      return matchesSearch &&
        matchesStatus &&
        matchesPriority &&
        matchesSubject;
    });

    // Meghatározzuk a prioritások sorrendjét.
    //
    // A kisebb szám nagyobb prioritást jelent,
    // így növekvő számsorrendben rendezve
    // a magas prioritású feladatok kerülnek előre.
    const priorityOrder = {
      high: 0,
      medium: 1,
      low: 2
    };

    // A rendezést új tömbön végezzük,
    // hogy ne módosítsuk az eredeti adatokat.
    //
    // A sort() összehasonlító függvénye:
    // negatív eredménynél a kerül előre;
    // pozitív eredménynél b kerül előre;
    // nulla esetén a két elem azonos sorrendűnek számít.
    result = [...result].sort((a, b) => {

      // Prioritás szerinti rendezés:
      // magas, közepes, alacsony.
      if (filters.sort === "priority") {
        return priorityOrder[a.priority] -
          priorityOrder[b.priority];
      }

      // Létrehozási idő szerinti rendezés.
      //
      // A b és a összehasonlításával fordított
      // időrendet használunk, így az újabb
      // feladatok kerülnek a lista elejére.
      if (filters.sort === "newest") {
        return (b.createdAt || "")
          .localeCompare(a.createdAt || "");
      }

      // Név szerinti ábécérendezés.
      //
      // A localeCompare() magyar nyelvi
      // beállítással hasonlítja össze a címeket.
      if (filters.sort === "title") {
        return a.title.localeCompare(
          b.title,
          "hu-HU"
        );
      }

      // Alapértelmezett rendezés határidő szerint.
      //
      // A YYYY-MM-DD formátumú dátumszövegek
      // lexikografikus sorrendje megegyezik
      // az időrenddel.
      //
      // Ha nincs határidő, a 9999-12-31 értéket
      // használjuk, így ezek a feladatok
      // a lista végére kerülnek.
      return (a.deadline || "9999-12-31")
        .localeCompare(b.deadline || "9999-12-31");
    });

    // Visszaadjuk a szűrt és rendezett feladatlistát.
    // Ezt az eredményt tárolja átmenetileg a useMemo.
    return result;
  }, [tasks, search, filters]);

  return (
    <div className="page-stack">

      {/* A feladatkezelő oldal címe és műveleti gombja. */}
      <div className="section-heading">
        <div>
          <h2>Feladataim</h2>

          {/*
            A szöveg az aktuálisan szűrt lista elemszámát
            mutatja, nem feltétlenül az összes feladatét.
          */}
          <p>
            {filteredTasks.length} megjelenített feladat
          </p>
        </div>

        {/*
          Az Új feladat gomb meghívja az App komponenstől
          kapott onCreate eseménykezelőt.
          Ez kezdeményezi a TaskForm megnyitását.
        */}
        <button
          className="btn btn-primary"
          onClick={onCreate}
        >
          + Új feladat
        </button>
      </div>

      <section className="panel">

        {/*
          A TaskSearch megkapja a keresési szöveg
          aktuális értékét és a setSearch függvényt.

          Beíráskor frissül a search állapot,
          ami újraszámíthatja a filteredTasks listát.
        */}
        <TaskSearch
          value={search}
          onChange={setSearch}
        />

        {/*
          A TaskFilters megkapja az aktuális szűrőket,
          a tantárgyakat és a setFilters függvényt.

          Ha a felhasználó módosít egy beállítást,
          az új szűrőobjektum a TaskPage state-jébe kerül.
        */}
        <TaskFilters
          filters={filters}
          subjects={subjects}
          onChange={setFilters}
        />
      </section>

      {/*
        A TaskList számára már a szűrt és rendezett
        feladatlistát adjuk át.

        A szerkesztési, törlési és teljesítési
        eseménykezelőket továbbítjuk a gyermekkomponensnek,
        amely ezeket a TaskCardoknak adja tovább.
      */}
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
