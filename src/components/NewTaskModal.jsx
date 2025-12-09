import React, { useState } from "react";

const DAYS = [
  { id: 0, label: "Lunedì" },
  { id: 1, label: "Martedì" },
  { id: 2, label: "Mercoledì" },
  { id: 3, label: "Giovedì" },
  { id: 4, label: "Venerdì" },
  { id: 5, label: "Sabato" },
  { id: 6, label: "Domenica" },
];

function AddTaskModal({ onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [selectedDays, setSelectedDays] = useState([]);
  const [time, setTime] = useState("08:00");
  const [endTime, setEndTime] = useState("09:00");

  const toggleDay = (dayId) => {
    setSelectedDays(prev =>
      prev.includes(dayId)
        ? prev.filter(d => d !== dayId)
        : [...prev, dayId]
    );
  };

  async function createTask() {
    if (!title.trim() || selectedDays.length === 0) {
      alert("Inserisci un titolo e almeno un giorno!");
      return;
    }

    const token = localStorage.getItem("token");

    // 1️⃣ CREA TASK
    const res = await fetch(
      "https://vittoriolama.pythonanywhere.com/api/tasks/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ title }),
      }
    );

    const newTask = await res.json();

    // 2️⃣ CREA SCHEDULE PER CIASCUN GIORNO
    for (let day of selectedDays) {
      await fetch(
        `https://vittoriolama.pythonanywhere.com/api/tasks/${newTask.id}/schedule/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            day_of_week: day,
            time,
            end_time: endTime,
          }),
        }
      );
    }

    alert("Task creata!");
    onCreated();
    onClose();
  }

  return (
    <div className="modal">
      <h2>Crea nuova task</h2>

      <input
        type="text"
        placeholder="Nome task"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <h3>Giorni:</h3>
      <div className="days">
        {DAYS.map((d) => (
          <button
            key={d.id}
            onClick={() => toggleDay(d.id)}
            style={{
              background: selectedDays.includes(d.id) ? "#4CAF50" : "#ddd",
              margin: 4,
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      <h3>Orario:</h3>
      <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />

      <h3>Fine:</h3>
      <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />

      <button onClick={createTask}>Crea Task</button>
      <button onClick={onClose}>Annulla</button>
    </div>
  );
}

export default AddTaskModal;