// src/App.jsx

// IMPORT DI BASE DI REACT
import React from "react";

/*
  REACT ROUTER
  ------------
  BrowserRouter: gestisce la storia del browser
  Routes: contiene tutte le Route
  Route: collega un path ("/qualcosa") a un COMPONENTE
  Navigate: serve per fare redirect (es: se non sei loggato → vai al login)
*/
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// PAGINE DELL’APP
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";

/*
  COMPONENTE: PrivateRoute
  ------------------------
  Questo componente controlla se l’utente è loggato
  (cioè se esiste un "token" nel localStorage).

  - Se il token c’è → mostra la pagina richiesta (children)
  - Se il token NON c’è → ti manda alla pagina di login
*/
function PrivateRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    // Non sei loggato → redirect al login
    return <Navigate to="/login" replace />;
  }

  // Sei loggato → mostra il contenuto protetto
  return children;
}

/*
  COMPONENTE PRINCIPALE: App
  --------------------------
  Qui definiamo tutte le ROTTE principali:
  - "/"       → HomePage (protetta da login)
  - "/login"  → LoginPage
*/
function App() {
  return (
    // BrowserRouter avvolge tutta l’app che usa le route
    <BrowserRouter>
      <Routes>
        {/* ROTTA PROTETTA: HOME */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <HomePage />
            </PrivateRoute>
          }
        />

        {/* ROTTA PUBBLICA: LOGIN */}
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}

// Esportiamo App come componente principale
export default App;