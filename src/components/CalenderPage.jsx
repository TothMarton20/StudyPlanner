import { useState } from "react";
import { toDateKey } from "../utils/data";

const weekdays = [
  "Hétfő",
  "Kedd",
  "Szerda",
  "Csütörtök",
  "Péntek",
  "Szombat",
  "Vasárnap"
];

/**
 * Egy naptári napot és az ahhoz tartozó feladatokat mutatja.
 * @param {object} props - Dátum, hónap és feladatok.
 */
function CalendarDay({
  date,
  currentMonth,
  tasks,
  today
}) {
  const key = toDateKey(date);
  const dayTasks = tasks.filter(
    task => task.deadline === key
  );

  const outsideMonth =
    date.getMonth() !== currentMonth.getMonth() ||
    date.getFullYear() !== currentMonth.getFullYear();

  return (
    <div
      className={[
        "calendar-day",
        outsideMonth ? "outside-month" : "",
        key === today ? "today" : ""
      ].join(" ")}
    >
      <span className="calendar-number">
        {date.getDate()}
      </span>

      <div className="calendar-events">
        {dayTasks.slice(0, 2).map(task => (
          <div
            key={task.id}
            className={
              "calendar-event " +
              (task.completed ? "event-done" : "")
            }
            title={task.title}
          >
            {task.title}
          </div>
        ))}

        {dayTasks.length > 2 && (
          <small className="small-muted">
            +{dayTasks.length - 2} további
          </small>
        )}
      </div>
    </div>
  );
}

/**
 * Havi naptárat jelenít meg a feladatok határidejével.
 * @param {object} props - Feladatlista.
 */
export default function CalendarPage({ tasks }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();

    return new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );
  });

  const firstDay = new Date(
    month.getFullYear(),
    month.getMonth(),
    1
  );

  // A hét hétfővel kezdődik.
  const mondayOffset = (firstDay.getDay() + 6) % 7;

  const calendarDays = Array.from(
    { length: 42 },
    (_, index) =>
      new Date(
        month.getFullYear(),
        month.getMonth(),
        1 - mondayOffset + index
      )
  );

  /**
   * A megjelenített hónapot előre vagy hátra lépteti.
   * @param {number} step - Hónapok száma.
   */
  function changeMonth(step) {
    setMonth(previous =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + step,
        1
      )
    );
  }

  return (
    <div className="page-stack">
      <div className="section-heading">
        <div>
          <h2>Határidőnaptár</h2>
          <p>Tekintsd át a feladataidat havi bontásban.</p>
        </div>
      </div>

      <section className="panel">
        <div className="calendar-toolbar">
          <h2>
            {month.toLocaleDateString("hu-HU", {
              year: "numeric",
              month: "long"
            })}
          </h2>

          <div className="calendar-controls">
            <button
              className="btn btn-secondary"
              onClick={() => changeMonth(-1)}
              aria-label="Előző hónap"
            >
              ←
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => {
                const today = new Date();

                setMonth(new Date(
                  today.getFullYear(),
                  today.getMonth(),
                  1
                ));
              }}
            >
              Ma
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => changeMonth(1)}
              aria-label="Következő hónap"
            >
              →
            </button>
          </div>
        </div>

        <div className="calendar-scroll">
          <div className="calendar-grid">
            {weekdays.map(day => (
              <div
                key={day}
                className="calendar-weekday"
              >
                {day}
              </div>
            ))}

            {calendarDays.map(date => (
              <CalendarDay
                key={toDateKey(date)}
                date={date}
                currentMonth={month}
                today={toDateKey(new Date())}
                tasks={tasks}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}