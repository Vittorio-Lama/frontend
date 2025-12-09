// src/pages/LoginPage.jsx

import React, { useState } from "react";

/*
  LOGIN PAGE
  ----------
  - Form con username e password
  - Chiama /api/token/ sul backend
  - Se va bene → salva il token in localStorage e va alla Home
*/

const API_BASE = "https://vittoriolama.pythonanywhere.com/api";

function LoginPage() {
  const [username, setUsername] = useState("vittorio"); // per comodità
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch(`${API_BASE}/token/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        setError("Credenziali non valide");
        return;
      }

      const data = await res.json();
      // Token di DRF authtoken
      localStorage.setItem("token", data.token);

      // Vai alla home
      window.location.href = "/";
    } catch (err) {
      console.error(err);
      setError("Errore di rete");
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui",
        background: "#f5f5f5",
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{
          background: "white",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
          width: "320px",
        }}
      >
        <h1 style={{ marginBottom: 16, fontSize: 22 }}>Login</h1>

        <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
          Username
        </label>
        <input
          style={{
            width: "100%",
            padding: 8,
            marginBottom: 12,
            borderRadius: 6,
            border: "1px solid #ccc",
          }}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
          Password
        </label>
        <input
          type="password"
          style={{
            width: "100%",
            padding: 8,
            marginBottom: 12,
            borderRadius: 6,
            border: "1px solid #ccc",
          }}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div style={{ color: "red", marginBottom: 8, fontSize: 13 }}>
            {error}
          </div>
        )}

        <button
          type="submit"
          style={{
            width: "100%",
            padding: 10,
            borderRadius: 6,
            border: "none",
            background: "#2563eb",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
          }}
        >
          Entra
        </button>
      </form>
    </div>
  );
}

export default LoginPage;