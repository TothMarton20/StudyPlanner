export const DEFAULT_SUBJECTS = [
  {
    id: "subject-1",
    name: "Matematika",
    color: "#7c3aed"
  },
  {
    id: "subject-2",
    name: "Programozás",
    color: "#2563eb"
  },
  {
    id: "subject-3",
    name: "Egyéb",
    color: "#059669"
  }
];

const STORAGE_KEY = "study-planner-data-v1";

/**
 * Egyedi azonosítót készít új feladatokhoz és tantárgyakhoz.
 * @returns {string} Egyedi azonosító.
 */
export function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random()}`;
}

/**
 * A dátumot helyi YYYY-MM-DD formátumra alakítja.
 * @param {Date} date - Az átalakítandó dátum.
 * @returns {string} Formázott dátum.
 */
export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * ISO dátumszövegből helyi dátumobjektumot hoz létre.
 * @param {string} value - YYYY-MM-DD formátumú dátum.
 * @returns {Date|null} Dátumobjektum vagy null.
 */
export function parseDate(value) {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

/**
 * Magyar formátumban jelenít meg egy dátumot.
 * @param {string} value - A dátum szöveges formában.
 * @returns {string} Magyar dátum vagy kötőjel.
 */
export function formatDate(value) {
  const date = parseDate(value);

  if (!date) return "Nincs határidő";

  return date.toLocaleDateString("hu-HU", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

/**
 * Meghatározza a határidőig hátralévő napok számát.
 * @param {string} value - Határidő.
 * @returns {number|null} Napok száma.
 */
export function daysUntil(value) {
  const target = parseDate(value);

  if (!target) return null;

  const today = parseDate(toDateKey(new Date()));

  return Math.round(
    (target.getTime() - today.getTime()) / 86400000
  );
}

/**
 * Ellenőrzi, hogy egy feladat határideje lejárt-e.
 * @param {object} task - A vizsgált feladat.
 * @returns {boolean} Lejárt-e a határidő.
 */
export function isOverdue(task) {
  const days = daysUntil(task.deadline);

  return !task.completed && days !== null && days < 0;
}

/**
 * Betölti az elmentett feladatokat és tantárgyakat.
 * @returns {{tasks: Array, subjects: Array}} Mentett adatok.
 */
export function readSavedData() {
  const fallback = {
    tasks: [],
    subjects: DEFAULT_SUBJECTS
  };

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return fallback;

    const parsed = JSON.parse(saved);

    return {
      tasks: Array.isArray(parsed.tasks)
        ? parsed.tasks
        : [],
      subjects: Array.isArray(parsed.subjects)
        ? parsed.subjects
        : DEFAULT_SUBJECTS
    };
  } catch (error) {
    console.error("Adatok betöltése sikertelen:", error);
    return fallback;
  }
}

/**
 * A felhasználó adatait a localStorage tárhelyre menti.
 * @param {object} data - A mentendő adatok.
 * @returns {boolean} Sikeres volt-e a mentés.
 */
export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Adatok mentése sikertelen:", error);
    return false;
  }
}

/**
 * Visszaadja egy prioritás magyar megnevezését.
 * @param {string} priority - A prioritás kódja.
 * @returns {string} Magyar megnevezés.
 */
export function priorityLabel(priority) {
  return {
    low: "Alacsony",
    medium: "Közepes",
    high: "Magas"
  }[priority] || "Közepes";
}