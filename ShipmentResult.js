import React from "react";

const STATUS_ORDER = ["shipment_created", "in_transit", "out_for_delivery", "delivered"];
const STATUS_ICONS = {
  shipment_created: "📦",
  in_transit: "🚚",
  out_for_delivery: "🏃",
  delivered: "✅",
};
const STATUS_LABELS = {
  shipment_created: "Created",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
};

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-NG", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function formatDay(iso) {
  return new Date(iso).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" });
}

export default function ShipmentResult({ shipment }) {
  const currentIdx = STATUS_ORDER.indexOf(shipment.status);
  const progressPct = (currentIdx / (STATUS_ORDER.length - 1)) * 100;

  return (
    <div className="shipment-card">
      {/* Header */}
      <div className="card-header">
        <div>
          <div className="tracking-num">{shipment.trackingNumber}</div>
          <div style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "2px" }}>{shipment.service} · {shipment.weight}</div>
        </div>
        <span className={`status-badge ${shipment.status}`}>
          <span className="status-dot" />
          {STATUS_LABELS[shipment.status]}
        </span>
      </div>

      {/* Progress Steps */}
      <div className="progress-bar-wrap">
        <div className="progress-steps">
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {STATUS_ORDER.map((s, i) => {
            const state = i < currentIdx ? "done" : i === currentIdx ? "current" : "future";
            return (
              <div key={s} className={`ps-step ${state}`}>
                <div className="ps-icon">{STATUS_ICONS[s]}</div>
                <div className="ps-label">{STATUS_LABELS[s]}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details Grid */}
      <div className="details-grid">
        <div className="detail-cell">
          <div className="detail-label">Sender</div>
          <div className="detail-value">{shipment.sender.name}</div>
          <div className="detail-value" style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{shipment.sender.city}, {shipment.sender.country}</div>
        </div>
        <div className="detail-cell">
          <div className="detail-label">Receiver</div>
          <div className="detail-value">{shipment.receiver.name}</div>
          <div className="detail-value" style={{ fontSize: "0.8rem", color: "var(--muted)" }}>{shipment.receiver.city}, {shipment.receiver.country}</div>
        </div>
        <div className="detail-cell">
          <div className="detail-label">Est. Delivery</div>
          <div className="detail-value">{shipment.estimatedDelivery ? formatDay(shipment.estimatedDelivery) : "—"}</div>
        </div>
        <div className="detail-cell">
          <div className="detail-label">Last Update</div>
          <div className="detail-value" style={{ fontSize: "0.82rem" }}>
            {shipment.history.length > 0 ? formatDate(shipment.history[shipment.history.length - 1].date) : "—"}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="timeline-section">
        <div className="timeline-title">Shipment History</div>
        <div className="timeline">
          {[...shipment.history].reverse().map((item, i, arr) => {
            const isFirst = i === 0; // most recent (reversed)
            const isDone = STATUS_ORDER.indexOf(item.status) < currentIdx;
            return (
              <div className="tl-item" key={i} style={{ animationDelay: `${i * 0.07}s` }}>
                <div className="tl-line-col">
                  <div className={`tl-dot ${isFirst ? "active" : isDone ? "done" : ""}`} />
                  {i < arr.length - 1 && <div className={`tl-connector ${isDone ? "done" : ""}`} />}
                </div>
                <div className="tl-content">
                  <div className={`tl-event ${!isFirst ? "muted" : ""}`}>{item.description}</div>
                  <div className="tl-meta">
                    <span className="tl-location">{item.location}</span>
                    <span>{formatDate(item.date)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
