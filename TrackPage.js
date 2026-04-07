import React, { useState, useEffect, useCallback } from "react";
import ShipmentResult from "../components/ShipmentResult";

const API = process.env.REACT_APP_API_URL || "http://localhost:4000";

export default function TrackPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoNums, setDemoNums] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/demo-numbers`)
      .then((r) => r.json())
      .then(setDemoNums)
      .catch(() => {});
  }, []);

  // Poll for updates every 10s if shipment is active
  const track = useCallback(
    async (num) => {
      const trk = (num || query).trim().toUpperCase();
      if (!trk) return;
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`${API}/api/track/${trk}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Not found");
        setResult(data);
      } catch (e) {
        setResult(null);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    },
    [query]
  );

  // Real-time polling
  useEffect(() => {
    if (!result || result.status === "delivered") return;
    const id = setInterval(() => track(result.trackingNumber), 10000);
    return () => clearInterval(id);
  }, [result, track]);

  const handleKey = (e) => {
    if (e.key === "Enter") track();
  };

  return (
    <>
      <section className="track-hero">
        <h1>Track Your Shipment</h1>
        <p>Enter your tracking number below to get real-time updates</p>
        <div className="search-box">
          <input
            className="search-input"
            placeholder="e.g. TRK-001-ABCDEF"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
          />
          <button
            className="track-btn"
            onClick={() => track()}
            disabled={loading || !query.trim()}
          >
            {loading ? "Tracking…" : "Track →"}
          </button>
        </div>
        {demoNums.length > 0 && (
          <div className="demo-numbers">
            <span className="demo-chip" style={{ cursor: "default", opacity: 0.5 }}>Try:</span>
            {demoNums.map((n) => (
              <button
                key={n}
                className="demo-chip"
                onClick={() => {
                  setQuery(n);
                  track(n);
                }}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="results-wrap">
        {error && (
          <div className="error-card">
            <strong>Tracking failed:</strong> {error}
          </div>
        )}
        {result && <ShipmentResult shipment={result} />}
        {!result && !error && !loading && (
          <div style={{ textAlign: "center", color: "var(--muted)", padding: "3rem 0", fontSize: "0.9rem" }}>
            Enter a tracking number above to view shipment details
          </div>
        )}
      </div>
    </>
  );
}
