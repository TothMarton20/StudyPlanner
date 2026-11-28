import { useState, useEffect } from "react";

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

import {
  createId,
  readSavedData,
  saveData
} from "./utils/data";

/**
 * A Study Planner főkomponense.
 * Összefogja az alkalmazás állapotát és az oldalakat.
 * @returns {JSX.Element} Az alkalmazás felülete.
 */
export default function App() {
  const [saved] = useState(readSavedData);

  const [tasks, setTasks] = useState(saved.tasks);
  const [subjects, setSubjects] = useState(saved.subjects);

  const [page, setPage] = useState("dashboard");

  const [taskEditorId, setTaskEditorId] = useState(null);
  const [subjectEditorId, setSubjectEditorId] = useState(null);

  const [pendingDelete, setPendingDelete] = useState(null);

  // Az adatok minden változás után automatikusan mentődnek.
  useEffect(() => {
    saveData({ tasks, subjects });
  }, [tasks, subjects]);

  /**
   * Új feladatot hoz létre, vagy módosít egy meglévőt.
   * @param {object} values - A feladat adatai.
   */
  function saveTask(values) {
    if (taskEditorId && taskEditorId !== "new") {
      setTasks(previous =>
        previous.map(task =>
          task.id === taskEditorId
            ? { ...task, ...values }
            : task
        )
      );
    } else {
      setTasks(previous => [
        ...previous,
        {
          ...values,
          id: createId(),
          completed: false,
          createdAt: new Date().toISOString()
        }
      ]);
    }

    setTaskEditorId(null);
  }

  /**
   * Megváltoztatja egy feladat teljesítési állapotát.
   * @param {string} id - Feladatazonosító.
   */
  function toggleTask(id) {
    setTasks(previous =>
      previous.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  /**
   * Létrehoz vagy módosít egy tantárgyat.
   * @param {object} values - Tantárgyadatok.
   */
  function saveSubject(values) {
    if (subjectEditorId && subjectEditorId !== "new") {
      setSubjects(previous =>
        previous.map(subject =>
          subject.id === subjectEditorId
            ? { ...subject, ...values }
            : subject
        )
      );
    } else {
      setSubjects(previous => [
        ...previous,
        {
          ...values,
          id: createId()
        }
      ]);
    }

    setSubjectEditorId(null);
  }

  /**
   * Törli a megerősítő ablakban kiválasztott elemet.
   */
  function confirmDelete() {
    if (!pendingDelete) return;

    const { kind, id } = pendingDelete;

    if (kind === "task") {
      setTasks(previous =>
        previous.filter(task => task.id !== id)
      );
    }

    if (kind === "subject") {
      setSubjects(previous =>
        previous.filter(subject => subject.id !== id)
      );

      // A tantárgyhoz tartozó feladatok nem vesznek el.
      setTasks(previous =>
        previous.map(task =>
          task.subjectId === id
            ? { ...task, subjectId: "" }
            : task
        )
      );
    }

    setPendingDelete(null);
  }

  const editingTask =
    taskEditorId && taskEditorId !== "new"
      ? tasks.find(task => task.id === taskEditorId)
      : null;

  const editingSubject =
    subjectEditorId && subjectEditorId !== "new"
      ? subjects.find(subject => subject.id === subjectEditorId)
      : null;

  return (
    <>
      <Layout
        activePage={page}
        onPageChange={setPage}
        onNewTask={() => setTaskEditorId("new")}
      >
        {page === "dashboard" && (
          <Dashboard
            tasks={tasks}
            subjects={subjects}
            onNewTask={() => setTaskEditorId("new")}
            onEditTask={setTaskEditorId}
          />
        )}

        {page === "tasks" && (
          <TaskPage
            tasks={tasks}
            subjects={subjects}
            onCreate={() => setTaskEditorId("new")}
            onEdit={setTaskEditorId}
            onToggle={toggleTask}
            onDelete={id =>
              setPendingDelete({ kind: "task", id })
            }
          />
        )}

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

        {page === "calendar" && (
          <CalendarPage
            tasks={tasks}
            subjects={subjects}
          />
        )}

        {page === "statistics" && (
          <StatisticsPage
            tasks={tasks}
            subjects={subjects}
          />
        )}

        {page === "timer" && <PomodoroTimer />}
      </Layout>

      {taskEditorId !== null && (
        <TaskForm
          key={taskEditorId}
          task={editingTask}
          subjects={subjects}
          onSave={saveTask}
          onCancel={() => setTaskEditorId(null)}
        />
      )}

      {subjectEditorId !== null && (
        <SubjectForm
          key={subjectEditorId}
          subject={editingSubject}
          subjects={subjects}
          onSave={saveSubject}
          onCancel={() => setSubjectEditorId(null)}
        />
      )}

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