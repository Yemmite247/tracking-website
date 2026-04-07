import React, { useState } from "react";
import TrackPage from "./pages/TrackPage";
import AdminPage from "./pages/AdminPage";
import "./App.css";

export default function App() {
  const [page, setPage] = useState("track"); // "track" | "admin"

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <div className="logo" onClick={() => setPage("track")}>
            <div className="logo-icon">▶◀</div>
            <span className="logo-text">SwiftParcel</span>
          </div>
          <nav className="nav">
            <button
              className={`nav-btn ${page === "track" ? "active" : ""}`}
              onClick={() => setPage("track")}
            >
              Track
            </button>
            <button
              className={`nav-btn ${page === "admin" ? "active" : ""}`}
              onClick={() => setPage("admin")}
            >
              Admin
            </button>
          </nav>
        </div>
      </header>
      <main className="main">
        {page === "track" ? <TrackPage /> : <AdminPage />}
      </main>
      <footer className="footer">
        <p>© 2025 SwiftParcel · Built for reliability</p>
      </footer>
    </div>
  );
}
