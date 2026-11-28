import {
  useState,
  useEffect,
  useRef
} from "react";

/**
 * Perc:másodperc formátumra alakít egy időtartamot.
 * @param {number} seconds - Másodpercek száma.
 * @returns {string} Formázott idő.
 */
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remaining).padStart(2, "0")
  );
}

/**
 * Rövid hangjelzést játszik le a Web Audio API segítségével.
 * @param {AudioContext|null} context - Hangkörnyezet.
 */
function playBeep(context) {
  if (!context || context.state !== "running") return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();

  const start = context.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(880, start);

  gain.gain.setValueAtTime(0.15, start);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    start + 0.5
  );

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(start);
  oscillator.stop(start + 0.5);
}

/**
 * Pomodoro tanulási időzítő szüneteltetéssel és hangjelzéssel.
 * @returns {JSX.Element} Az időzítő felülete.
 */
export default function PomodoroTimer() {
  const [duration, setDuration] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioRef = useRef(null);

  // A számláló egy másodpercenként csökken.
  useEffect(() => {
    if (!running) return;

    const intervalId = setInterval(() => {
      setSecondsLeft(previous =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    return () => clearInterval(intervalId);
  }, [running]);

  // A tanulási ciklus végén megállítjuk az időzítőt.
  useEffect(() => {
    if (!running || secondsLeft !== 0) return;

    setRunning(false);
    setFinished(true);

    if (soundEnabled) {
      playBeep(audioRef.current);
    }
  }, [secondsLeft, running, soundEnabled]);

  // A létrehozott hangkörnyezet erőforrásait felszabadítjuk.
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.close();
      }
    };
  }, []);

  /**
   * Elindítja a számlálót, és előkészíti a hangjelzést.
   */
  function startTimer() {
    if (secondsLeft === 0) {
      setSecondsLeft(duration * 60);
    }

    setFinished(false);

    if (soundEnabled) {
      const AudioContextClass =
        window.AudioContext ||
        window.webkitAudioContext;

      if (AudioContextClass) {
        if (!audioRef.current) {
          audioRef.current = new AudioContextClass();
        }

        audioRef.current.resume().catch(error => {
          console.warn(
            "A hang lejátszása nem érhető el:",
            error
          );
        });
      }
    }

    setRunning(true);
  }

  /**
   * Szünetelteti az időzítőt.
   */
  function pauseTimer() {
    setRunning(false);
  }

  /**
   * Visszaállítja az aktuális időtartamot.
   */
  function resetTimer() {
    setRunning(false);
    setFinished(false);
    setSecondsLeft(duration * 60);
  }

  /**
   * Megváltoztatja a tanulási időtartamot.
   * @param {number} minutes - Új időtartam percben.
   */
  function changeDuration(minutes) {
    setDuration(minutes);
    setSecondsLeft(minutes * 60);
    setRunning(false);
    setFinished(false);
  }

  const progress =
    (1 - secondsLeft / (duration * 60)) * 100;

  return (
    <div className="timer-page">
      <section className="panel timer-panel">
        <div className="timer-icon">◷</div>

        <h2>Pomodoro időzítő</h2>

        <p className="muted">
          Koncentrálj egy feladatra, és tarts
          rendszeres szüneteket!
        </p>

        <div className="timer-presets">
          {[5, 15, 25, 50].map(minutes => (
            <button
              key={minutes}
              className={
                "preset-button " +
                (duration === minutes ? "selected" : "")
              }
              onClick={() => changeDuration(minutes)}
            >
              {minutes} perc
            </button>
          ))}
        </div>

        <div
          className="timer-circle"
          style={{
            background: `conic-gradient(
              #7c3aed ${progress}%,
              #ede9fe ${progress}%
            )`
          }}
        >
          <div className="timer-inner">
            <span className="timer-label">
              FÓKUSZ IDŐ
            </span>

            <span className="timer-display">
              {formatTime(secondsLeft)}
            </span>

            <span className="timer-status">
              {running ? "Tanulás folyamatban" : "Készen áll"}
            </span>
          </div>
        </div>

        {finished && (
          <div className="success-message" role="status">
            ✓ Lejárt az idő! Jöhet egy rövid szünet.
          </div>
        )}

        <div className="timer-actions">
          {running ? (
            <button
              className="btn btn-primary"
              onClick={pauseTimer}
            >
              Szüneteltetés
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={startTimer}
            >
              {secondsLeft === duration * 60
                ? "Indítás"
                : "Folytatás"}
            </button>
          )}

          <button
            className="btn btn-secondary"
            onClick={resetTimer}
          >
            Visszaállítás
          </button>
        </div>

        <label className="sound-option">
          <input
            type="checkbox"
            checked={soundEnabled}
            onChange={event =>
              setSoundEnabled(event.target.checked)
            }
          />
          Hangjelzés az idő lejártakor
        </label>
      </section>
    </div>
  );
}