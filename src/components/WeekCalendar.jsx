// src/components/WeekCalendar.jsx

import React, { useMemo } from "react";

/*
  WEEKCALENDAR
  ------------
  Props:
  - schedules: [
      {
        id, task_id,
        title, description,
        day_of_week (0=lun ... 6=dom),
        time ("HH:MM:SS"),
        streak, best_streak,
        completed_today (bool)
      }
    ]
  - onScheduleCompleted(scheduleId)
  - onTaskDeleted(taskId)
*/

const DAYS = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

// Per mappare il giorno JS (0=dom) al nostro (0=lun)
function getTodayIndex() {
  const d = new Date();
  const jsDay = d.getDay(); // 0=dom, 1=lun, ... 6=sab
  return (jsDay + 6) % 7; // => 0=lun, ..., 6=dom
}

function getMinutesSinceMidnight() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function WeekCalendar({ schedules, onScheduleCompleted, onTaskDeleted }) {
  const todayIndex = useMemo(() => getTodayIndex(), []);
  const minutesNow = useMemo(() => getMinutesSinceMidnight(), []);

  // Long press timer condiviso
  let pressTimer = null;

  async function completeSchedule(scheduleId) {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(
        `https://vittoriolama.pythonanywhere.com/api/schedule/${scheduleId}/complete/`,
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );
      const data = await res.json();
      console.log("Risposta completamento:", data);

      if (res.ok && onScheduleCompleted) {
        onScheduleCompleted(scheduleId);
      }
    } catch (err) {
      console.error("Errore completamento:", err);
    }
  }

  async function deleteTask(taskId) {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(
        `https://vittoriolama.pythonanywhere.com/api/tasks/${taskId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (res.ok) {
        console.log("Task eliminata!");
        if (onTaskDeleted) onTaskDeleted(taskId);
      } else {
        console.error("Errore eliminazione task");
      }
    } catch (err) {
      console.error("Errore eliminazione:", err);
    }
  }

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "80px repeat(7, 1fr)",
        height: "calc(100vh - 90px)",
        borderTop: "1px solid #ddd",
        borderBottom: "1px solid #ddd",
        fontFamily: "system-ui",
        overflowY: "auto",
      }}
    >
      {/* Colonna delle ore */}
      <div
        style={{
          background: "#fafafa",
          borderRight: "1px solid #ddd",
          position: "sticky",
          left: 0,
          zIndex: 5,
        }}
      >
        {/* header vuoto */}
        <div
          style={{
            height: 40,
            borderBottom: "1px solid #ddd",
          }}
        />
        {Array.from({ length: 24 }).map((_, hour) => (
          <div
            key={hour}
            style={{
              height: 60,
              borderBottom: "1px solid #eee",
              padding: "2px 4px",
              fontSize: 12,
              color: "#555",
            }}
          >
            {hour.toString().padStart(2, "0")}:00
          </div>
        ))}
      </div>

      {/* Colonne dei giorni */}
      {DAYS.map((day, dayIndex) => (
        <div
          key={day}
          style={{
            borderRight: "1px solid #ddd",
            position: "relative",
            background: "#fff",
          }}
        >
          {/* Header del giorno */}
          <div
            style={{
              textAlign: "center",
              fontWeight: "bold",
              padding: "8px 4px",
              borderBottom: "1px solid #ddd",
              background: dayIndex === todayIndex ? "#e0edff" : "#f7f7f7",
              position: "sticky",
              top: 0,
              zIndex: 4,
            }}
          >
            {day}
          </div>

          {/* Barra rossa del "tempo attuale" solo sulla colonna di oggi */}
          {dayIndex === todayIndex && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 40 + (minutesNow * 60) / 60, // 1h = 60px → 1 min = 1px
                height: 2,
                background: "red",
                zIndex: 2,
              }}
            />
          )}

          {/* Celle orarie */}
          {Array.from({ length: 24 }).map((_, hour) => (
            <div
              key={hour}
              style={{
                height: 60,
                borderBottom: "1px solid #eee",
                position: "relative",
              }}
            >
              {/* Task nella cella */}
              {schedules
                .filter((s) => s.day_of_week === dayIndex)
                .filter(
                  (s) => parseInt(s.time.split(":")[0], 10) === hour // confronta ora
                )
                .map((s) => {
                  const [h, m] = s.time.split(":");
                  const taskMinutes = parseInt(h, 10) * 60 + parseInt(m, 10);

                  const isPast =
                    dayIndex < todayIndex ||
                    (dayIndex === todayIndex && taskMinutes < minutesNow);

                  const bgColor = s.completed_today
                    ? "#16a34a" // verde per completati
                    : isPast
                    ? "#e5e7eb" // grigio per passato non completato
                    : "#2563eb"; // blu per futuro / presente

                  const textColor = s.completed_today || !isPast ? "white" : "#111";

                  return (
                    <div
                      key={s.id}
                      title={s.description || ""}
                      style={{
                        position: "absolute",
                        top: 6,
                        left: 6,
                        right: 6,
                        minHeight: 40,
                        background: bgColor,
                        color: textColor,
                        padding: "6px 8px",
                        borderRadius: 10,
                        fontSize: 12,
                        boxShadow: "0 4px 10px rgba(0,0,0,0.12)",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                      }}
                      onClick={() => {
                        // clic = completa
                        if (!s.completed_today) {
                          completeSchedule(s.id);
                        }
                      }}
                      onMouseDown={() => {
                        // press prolungato → elimina task
                        pressTimer = setTimeout(() => {
                          if (
                            window.confirm(
                              `Vuoi eliminare tutte le occorrenze di "${s.title}"?`
                            )
                          ) {
                            deleteTask(s.task_id);
                          }
                        }, 700); // 700 ms
                      }}
                      onMouseUp={() => clearTimeout(pressTimer)}
                      onMouseLeave={() => clearTimeout(pressTimer)}
                    >
                      <div
                        style={{
                          fontWeight: "600",
                          marginBottom: 4,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span>{s.title}</span>

                        {/* Badge streak */}
                        <span
                          style={{
                            fontSize: 11,
                            background: "rgba(0,0,0,0.15)",
                            padding: "2px 6px",
                            borderRadius: 999,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          🔥 {s.streak}
                        </span>
                      </div>

                      {s.completed_today && (
                        <div
                          style={{
                            fontSize: 11,
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                          }}
                        >
                          ✅ Completata oggi
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default WeekCalendar;