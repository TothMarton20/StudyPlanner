import { useState, useEffect } from "react";

// Az alkalmazás oldalait és felületi elemeit
// megvalósító React-komponensek importálása.
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import TaskPage from "./components/TaskPage";
import TaskForm from "./components/TaskForm";
import SubjectPage from "./components/SubjectPage";
import SubjectForm from "./components/SubjectForm";
import CalendarPage from "./components/CalendarPage";
import StatisticsPage from "./components/StatisticsPage";
import PomodoroTimer from "./components/PomodoroTimer";
import ConfirmDialog from "./components/ConfirmDialog";

// Az adatkezeléshez szükséges segédfüggvények:
// createId: egyedi azonosító létrehozása;
// readSavedData: korábban mentett adatok beolvasása;
// saveData: az adatok mentése a böngésző localStorage tárhelyére.
import {
  createId,
  readSavedData,
  saveData
} from "./utils/data";

/**
 * Egy feladat szerkeszthető adatainak szerkezete.
 *
 * @typedef {Object} TaskValues
 * @property {string} title - A feladat megnevezése.
 * @property {string} description - A feladat leírása.
 * @property {string} subjectId - A hozzárendelt tantárgy azonosítója.
 * @property {string} deadline - A határidő YYYY-MM-DD formátumban.
 * @property {"low"|"medium"|"high"} priority - A feladat prioritása.
 */

/**
 * Az alkalmazásban tárolt feladat adatszerkezete.
 *
 * A szerkeszthető adatok mellett tartalmazza
 * az egyedi azonosítót, a teljesítési állapotot
 * és a létrehozás időpontját.
 *
 * @typedef {TaskValues & {
 *   id: string,
 *   completed: boolean,
 *   createdAt: string
 * }} StudyTask
 */

/**
 * Egy tantárgy létrehozásakor és szerkesztésekor
 * megadott adatok szerkezete.
 *
 * @typedef {Object} SubjectValues
 * @property {string} name - A tantárgy megnevezése.
 * @property {string} color - A tantárgy megjelenítési színe.
 */

/**
 * Az alkalmazásban tárolt tantárgy adatszerkezete.
 *
 * @typedef {SubjectValues & {id: string}} StudySubject
 */

/**
 * A törlés megerősítéséhez szükséges adatok.
 *
 * @typedef {Object} PendingDelete
 * @property {"task"|"subject"} kind - A törlendő elem típusa.
 * @property {string} id - A törlendő elem azonosítója.
 */

/**
 * A Study Planner alkalmazás fő React-komponense.
 *
 * Az App komponens felel az alkalmazás központi
 * állapotainak kezeléséért, valamint az egyes oldalak
 * és modális ablakok megjelenítésének vezérléséért.
 *
 * Főbb feladatai:
 * - A feladatok és tantárgyak adatainak tárolása.
 * - A korábban mentett adatok visszaolvasása.
 * - Az adatok automatikus mentése a localStorage tárhelyére.
 * - Feladatok létrehozása, módosítása és törlése.
 * - Tantárgyak létrehozása, módosítása és törlése.
 * - A feladatok teljesítési állapotának megváltoztatása.
 * - Az alkalmazás oldalai közötti navigáció kezelése.
 * - Az űrlapok és megerősítő ablakok megjelenítése.
 *
 * A komponens useState hookkal tárolja az adatokat
 * és a felület állapotait.
 *
 * A useEffect hook biztosítja, hogy a feladatok
 * és tantárgyak módosításakor a mentett adatok
 * is frissüljenek.
 *
 * A központi állapotkezelés lehetővé teszi,
 * hogy az egyes oldalkomponensek ugyanazokat
 * az aktuális adatokat használják.
 *
 * @returns {import("react").ReactElement} A teljes alkalmazás felülete.
 */
export default function App() {

  // A readSavedData függvény beolvassa
  // a böngészőben korábban eltárolt adatokat.
  //
  // A useState függvényes inicializálást használ:
  // a readSavedData függvényt adjuk át,
  // nem annak azonnal meghívott eredményét.
  //
  // Így nem olvassuk újra a localStorage adatait
  // minden egyes újrarendereléskor.
  const [saved] = useState(readSavedData);

  // A feladatok és a tantárgyak listáját
  // külön React-állapotokban tároljuk.
  //
  // A kezdeti értékük a korábban beolvasott
  // saved objektumból származik.
  //
  // A setTasks és setSubjects segítségével
  // a listákat új értékekre cserélhetjük,
  // ami React-újrarenderelést válthat ki.
  const [tasks, setTasks] = useState(saved.tasks);
  const [subjects, setSubjects] = useState(saved.subjects);

  // A page állapot tárolja az aktuálisan
  // megjelenítendő oldal azonosítóját.
  //
  // Az alkalmazás induláskor a dashboard
  // oldalt jeleníti meg.
  const [page, setPage] = useState("dashboard");

  // A szerkesztőablakok megnyitását vezérlő állapotok.
  //
  // null: az adott űrlap nincs megnyitva.
  // "new": új feladat vagy tantárgy létrehozása.
  // Egyedi azonosító: meglévő elem szerkesztése.
  const [taskEditorId, setTaskEditorId] = useState(null);
  const [subjectEditorId, setSubjectEditorId] = useState(null);

  // A törlésre kijelölt elem adatait tároljuk.
  //
  // null esetén nincs megnyitva megerősítő ablak.
  // Egyébként az állapot tartalmazza a törlendő
  // elem típusát és egyedi azonosítóját.
  const [pendingDelete, setPendingDelete] = useState(null);

  /*
   * Az adatok automatikus mentését végző useEffect.
   *
   * A függőségi tömbben a tasks és subjects szerepel,
   * ezért az effect az első megjelenítés után,
   * majd ezek megváltozásakor fut le.
   *
   * A saveData függvény a feladatokat és tantárgyakat
   * a böngésző localStorage tárhelyére menti.
   *
   * A mentésnek köszönhetően az adatok az oldal
   * újratöltése után is rendelkezésre állnak.
   */
  useEffect(() => {
    saveData({ tasks, subjects });
  }, [tasks, subjects]);

  /**
   * Új feladatot hoz létre, vagy módosít egy meglévőt.
   *
   * A működési módot a taskEditorId állapot határozza meg.
   *
   * Ha a taskEditorId egy meglévő feladat azonosítója,
   * megkeresi és módosítja a megfelelő feladatot.
   *
   * Új feladat létrehozásakor egyedi azonosítót,
   * alapértelmezett teljesítési állapotot
   * és létrehozási időpontot rendel az adatokhoz.
   *
   * A művelet a setTasks függvénnyel új tömböt hoz létre,
   * így nem módosítja közvetlenül a korábbi React-állapotot.
   *
   * Sikeres feldolgozás után bezárja a feladatűrlapot.
   *
   * @param {TaskValues} values - Az űrlapból érkező feladatadatok.
   * @returns {void} Nem ad vissza értéket.
   */
  function saveTask(values) {

    // Ellenőrizzük, hogy meglévő feladatot szerkesztünk-e.
    //
    // A taskEditorId akkor jelöl szerkesztést,
    // ha nem null és nem a "new" értéket tartalmazza.
    if (taskEditorId && taskEditorId !== "new") {

      // A setTasks a korábbi állapot alapján
      // számítja ki az új feladatlistát.
      //
      // A map() végighalad az összes feladaton,
      // és minden elemhez visszaad egy értéket.
      setTasks(previous =>
        previous.map(task =>

          // Ha az aktuális feladat azonosítója
          // megegyezik a szerkesztendő azonosítóval,
          // új objektumot hozunk létre.
          //
          // A ...task megtartja a korábbi adatokat,
          // a ...values pedig felülírja a módosított mezőket.
          //
          // Ha nem ez a szerkesztendő feladat,
          // az eredeti objektumot adjuk vissza.
          task.id === taskEditorId
            ? { ...task, ...values }
            : task
        )
      );

    } else {

      // Új feladat létrehozásakor új tömböt készítünk.
      //
      // A ...previous megtartja az összes korábbi feladatot,
      // majd a tömb végéhez hozzáadjuk az új objektumot.
      setTasks(previous => [
        ...previous,
        {
          // Az űrlapon megadott mezők átvétele.
          ...values,

          // Egyedi azonosító létrehozása.
          id: createId(),

          // Az új feladat kezdetben nincs teljesítve.
          completed: false,

          // A létrehozás pontos időpontjának eltárolása
          // ISO 8601 formátumú szövegként.
          createdAt: new Date().toISOString()
        }
      ]);
    }

    // A mentési művelet után bezárjuk a feladatűrlapot.
    setTaskEditorId(null);
  }

  /**
   * Megváltoztatja egy feladat teljesítési állapotát.
   *
   * A függvény megkeresi az azonosító alapján
   * a kiválasztott feladatot.
   *
   * A completed logikai értékét megfordítja:
   * true értékből false, false értékből true lesz.
   *
   * A többi feladat adata változatlan marad.
   *
   * A módosítást új tömb és új feladatobjektum
   * létrehozásával végzi.
   *
   * @param {string} id - A módosítandó feladat azonosítója.
   * @returns {void} Nem ad vissza értéket.
   */
  function toggleTask(id) {

    // A map() segítségével minden feladatot megvizsgálunk.
    //
    // Ha megtaláljuk a megfelelő azonosítójú feladatot,
    // a spread operátorral átvesszük a korábbi mezőket.
    //
    // A ! operátor megfordítja a completed értékét.
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  /**
   * Új tantárgyat hoz létre, vagy módosít egy meglévőt.
   *
   * A működést a subjectEditorId állapot határozza meg.
   *
   * Meglévő tantárgy esetén az adott tantárgy
   * korábbi adatait az új értékekkel frissíti.
   *
   * Új tantárgy létrehozásakor egyedi azonosítót
   * rendel a tantárgyhoz, majd hozzáadja a listához.
   *
   * A módosítás a setSubjects segítségével történik,
   * az eredeti állapot közvetlen módosítása nélkül.
   *
   * A művelet után bezárja a tantárgyűrlapot.
   *
   * @param {SubjectValues} values - A tantárgy neve és színe.
   * @returns {void} Nem ad vissza értéket.
   */
  function saveSubject(values) {

    // Megvizsgáljuk, hogy meglévő tantárgyat módosítunk-e.
    if (subjectEditorId && subjectEditorId !== "new") {

      // A map() segítségével megkeressük
      // a szerkesztendő tantárgyat.
      //
      // A kiválasztott tantárgyból új objektumot hozunk létre,
      // amely megtartja a korábbi mezőket,
      // de átveszi az űrlap módosított értékeit.
      setSubjects(previous =>
        previous.map(subject =>
          subject.id === subjectEditorId
            ? { ...subject, ...values }
            : subject
        )
      );

    } else {

      // Új tantárgy esetén egy új objektumot
      // fűzünk a korábbi tantárgylista végéhez.
      //
      // Az egyedi azonosítót a createId függvény készíti.
      setSubjects(previous => [
        ...previous,
        {
          ...values,
          id: createId()
        }
      ]);
    }

    // A művelet befejezése után bezárjuk az űrlapot.
    setSubjectEditorId(null);
  }

  /**
   * Végrehajtja a felhasználó által megerősített törlést.
   *
   * A függvény a pendingDelete állapot alapján
   * azonosítja a törlendő elemet.
   *
   * Feladat törlésekor eltávolítja a megfelelő
   * feladatot a tasks tömbből.
   *
   * Tantárgy törlésekor eltávolítja a tantárgyat,
   * de a hozzá tartozó feladatokat megtartja.
   * Ezeknél a feladatoknál törli a tantárgykapcsolatot.
   *
   * A műveletek után bezárja a megerősítő ablakot.
   *
   * @returns {void} Nem ad vissza értéket.
   */
  function confirmDelete() {

    // Ha nincs törlésre kijelölt elem,
    // a függvény nem hajt végre műveletet.
    if (!pendingDelete) return;

    // Objektumdestrukturálással kiolvassuk
    // a törlendő elem típusát és azonosítóját.
    //
    // kind: "task" vagy "subject"
    // id: a kiválasztott elem egyedi azonosítója.
    const { kind, id } = pendingDelete;

    // Feladat törlése.
    if (kind === "task") {

      // A filter() új tömböt hoz létre,
      // amelyből kihagyja a törlendő feladatot.
      //
      // Csak azok az elemek maradnak meg,
      // amelyek azonosítója eltér a megadott id-tól.
      setTasks(previous =>
        previous.filter(task => task.id !== id)
      );
    }

    // Tantárgy törlése.
    if (kind === "subject") {

      // Először eltávolítjuk a tantárgyat
      // a tantárgyak listájából.
      setSubjects(previous =>
        previous.filter(subject => subject.id !== id)
      );

      // A törölt tantárgyhoz kapcsolódó feladatokat
      // nem szeretnénk elveszíteni.
      //
      // Ezért végigmegyünk a feladatlistán,
      // és az érintett feladatok subjectId értékét
      // üres szövegre állítjuk.
      //
      // Így ezek a feladatok a továbbiakban
      // tantárgy nélküli feladatként jelennek meg.
      setTasks(previous =>
        previous.map(task =>
          task.subjectId === id
            ? { ...task, subjectId: "" }
            : task
        )
      );
    }

    // A törlés után bezárjuk a ConfirmDialog ablakot.
    setPendingDelete(null);
  }

  // Meghatározzuk, melyik feladatot kell szerkeszteni.
  //
  // Ha a taskEditorId egy meglévő feladat azonosítója,
  // a find() megkeresi a hozzá tartozó objektumot.
  //
  // Új feladat létrehozásakor az editingTask null,
  // így a TaskForm üres mezőkkel indul.
  const editingTask =
    taskEditorId && taskEditorId !== "new"
      ? tasks.find(task => task.id === taskEditorId)
      : null;

  // Hasonló módon megkeressük
  // az aktuálisan szerkesztendő tantárgyat.
  //
  // Új tantárgy létrehozásakor az érték null,
  // ezért a SubjectForm az alapértelmezett
  // mezőértékeket használja.
  const editingSubject =
    subjectEditorId && subjectEditorId !== "new"
      ? subjects.find(subject => subject.id === subjectEditorId)
      : null;

  return (
    <>
      {/*
        A Layout biztosítja az alkalmazás közös
        oldalsávját, fejlécét és tartalmi elrendezését.

        Az activePage az aktuális oldalt jelöli.
        Az onPageChange segítségével a Sidebar
        módosíthatja a page állapotot.

        Az onNewTask az új feladatűrlapot nyitja meg.
      */}
      <Layout
        activePage={page}
        onPageChange={setPage}
        onNewTask={() => setTaskEditorId("new")}
      >

        {/*
          Feltételes renderelés:
          ha a page értéke "dashboard",
          az áttekintő főoldalt jelenítjük meg.

          A Dashboard megkapja a feladatokat,
          a tantárgyakat és a szükséges eseménykezelőket.
        */}
        {page === "dashboard" && (
          <Dashboard
            tasks={tasks}
            subjects={subjects}
            onNewTask={() => setTaskEditorId("new")}
            onEditTask={setTaskEditorId}
          />
        )}

        {/*
          A feladatkezelő oldal megjelenítése.

          A TaskPage propsként megkapja a központi
          feladat- és tantárgylistát.

          A különböző eseménykezelők segítségével
          létrehozást, szerkesztést, teljesítést
          és törlést kezdeményezhet.
        */}
        {page === "tasks" && (
          <TaskPage
            tasks={tasks}
            subjects={subjects}
            onCreate={() => setTaskEditorId("new")}
            onEdit={setTaskEditorId}
            onToggle={toggleTask}

            // A törlésre kijelölt feladat azonosítóját
            // és típusát eltároljuk.
            // A tényleges törlés csak megerősítés után történik.
            onDelete={id =>
              setPendingDelete({ kind: "task", id })
            }
          />
        )}

        {/*
          A tantárgykezelő oldal megjelenítése.

          Az új tantárgy gomb megnyitja a SubjectFormot.
          A szerkesztés az azonosító alapján működik.

          Törléskor először a megerősítő ablak jelenik meg.
        */}
        {page === "subjects" && (
          <SubjectPage
            subjects={subjects}
            tasks={tasks}
            onCreate={() => setSubjectEditorId("new")}
            onEdit={setSubjectEditorId}
            onDelete={id =>
              setPendingDelete({ kind: "subject", id })
            }
          />
        )}

        {/*
          A CalendarPage a feladatok határidejét
          havi naptárnézetben jeleníti meg.

          A tasks és subjects adatokat
          a központi App állapotból kapja.
        */}
        {page === "calendar" && (
          <CalendarPage
            tasks={tasks}
            subjects={subjects}
          />
        )}

        {/*
          A StatisticsPage az aktuális feladatokból
          összesített és tantárgyankénti
          teljesítési statisztikákat készít.
        */}
        {page === "statistics" && (
          <StatisticsPage
            tasks={tasks}
            subjects={subjects}
          />
        )}

        {/*
          A PomodoroTimer tanulási időzítőt biztosít.
          A saját időzítési állapotait a komponensen belül
          kezeli, ezért itt nem szükséges adatpropsot átadni.
        */}
        {page === "timer" && <PomodoroTimer />}
      </Layout>

      {/*
        A TaskForm csak akkor jelenik meg,
        ha a taskEditorId nem null.

        A key biztosítja, hogy különböző szerkesztési
        azonosítóknál új komponenspéldány jöjjön létre.

        Ennek köszönhetően az űrlap useState állapotai
        az aktuálisan kiválasztott feladat adataiból
        inicializálódnak.

        Az onSave a saveTask függvényt,
        az onCancel pedig az ablak bezárását kezeli.
      */}
      {taskEditorId !== null && (
        <TaskForm
          key={taskEditorId}
          task={editingTask}
          subjects={subjects}
          onSave={saveTask}
          onCancel={() => setTaskEditorId(null)}
        />
      )}

      {/*
        A SubjectForm az új tantárgy létrehozásához
        és meglévő tantárgy szerkesztéséhez használható.

        A key az aktuális szerkesztési azonosítóhoz kötődik,
        ezért másik tantárgy megnyitásakor
        az űrlap állapota újrainicializálódhat.

        Az onSave a saveSubject függvényt hívja meg.
      */}
      {subjectEditorId !== null && (
        <SubjectForm
          key={subjectEditorId}
          subject={editingSubject}
          subjects={subjects}
          onSave={saveSubject}
          onCancel={() => setSubjectEditorId(null)}
        />
      )}

      {/*
        A ConfirmDialog csak akkor jelenik meg,
        ha a pendingDelete tartalmaz törlendő elemet.

        A megerősítés a confirmDelete függvényt hívja,
        amely végrehajtja a tényleges törlést.

        A megszakítás csak visszaállítja
        a pendingDelete állapotot null értékre,
        így nem történik adattörlés.
      */}
      {pendingDelete !== null && (
        <ConfirmDialog
          title="Törlés megerősítése"
          message="Biztosan törölni szeretnéd? Ez a művelet nem vonható vissza."
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </>
  );
}
