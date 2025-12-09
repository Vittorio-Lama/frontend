// src/pages/HomePage.jsx

import React, { useEffect, useState } from "react";
import WeekCalendar from "../components/WeekCalendar";
import NewTaskModal from "../components/NewTaskModal";

/*
  HOMEPAGE
  --------
  - Chiama il backend:
    - /api/tasks/  -> tutte le task con le loro schedules
    - /api/today/  -> info su quali schedule sono completate oggi
  - "Flattens" i dati in una lista di schedule:
    [
      {
        id: schedule_id,
        task_id: task.id,
        title: task.title,
        description: task.description,
        day_of_week: s.day_of_week,
        time: s.time,
        streak: task.streak,
        best_streak: task.best_streak,
        completed_today: true/false
      }
    ]
  - Passa tutto a WeekCalendar come props
*/

const API_BASE = "https://vittoriolama.pythonanywhere.com/api";

function HomePage() {
  const [flattenedSchedules, setFlattenedSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  async function loadData() {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      // 1) Chiedo tutte le task con le loro schedules
      const tasksRes = await fetch(`${API_BASE}/tasks/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      // 2) Chiedo le occorrenze di oggi (per sapere se sono completate)
      const todayRes = await fetch(`${API_BASE}/today/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      const tasksData = await tasksRes.json();
      const todayData = await todayRes.json();

      // Set con gli id delle schedule completate oggi
      const completedSet = new Set(
        todayData
          .filter((occ) => occ.completed_today === true)
          .map((occ) => occ.schedule_id)
      );

      const flat = [];

      /*
        Ogni "task" può avere 0, 1 o più schedule.
        Per ciascuna schedule creiamo un oggetto semplice.
      */
      tasksData.forEach((task) => {
        if (Array.isArray(task.schedules)) {
          task.schedules.forEach((s) => {
            flat.push({
              id: s.id,
              task_id: task.id,
              title: task.title,
              description: task.description,
              day_of_week: s.day_of_week,
              time: s.time,
              streak: task.streak,
              best_streak: task.best_streak,
              completed_today: completedSet.has(s.id),
            });
          });
        }
      });

      setFlattenedSchedules(flat);
    } catch (err) {
      console.error("Errore nel caricamento dati:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // Quando una schedule viene completata con successo
  function handleScheduleCompleted(scheduleId) {
    setFlattenedSchedules((prev) =>
      prev.map((s) =>
        s.id === scheduleId ? { ...s, completed_today: true } : s
      )
    );
  }

  // Quando una task viene eliminata
  function handleTaskDeleted(taskId) {
    setFlattenedSchedules((prev) =>
      prev.filter((s) => s.task_id !== taskId)
    );
  }

  return (
    <div
      style={{
        fontFamily: "system-ui",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Barra superiore */}
      <header
        style={{
          padding: "12px 20px",
          borderBottom: "1px solid #ddd",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "white",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>
            Calendario settimanale delle abitudini
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "#555" }}>
            Clicca su una card per completarla. Tieni premuto per eliminarla.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          style={{
            padding: "8px 14px",
            borderRadius: 999,
            border: "none",
            background: "#2563eb",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          + Aggiungi task
        </button>
      </header>

      {/* Calendario */}
      <main style={{ flex: 1 }}>
        {loading ? (
          <div style={{ padding: 20 }}>Caricamento...</div>
        ) : (
          <WeekCalendar
            schedules={flattenedSchedules}
            onScheduleCompleted={handleScheduleCompleted}
            onTaskDeleted={handleTaskDeleted}
          />
        )}
      </main>

      {/* Modal per nuova task */}
      {isModalOpen && (
        <NewTaskModal
          onClose={() => setIsModalOpen(false)}
          onCreated={() => {
            setIsModalOpen(false);
            loadData(); // ricarica i dati dal backend
          }}
        />
      )}
    </div>
  );
}

export default HomePage;