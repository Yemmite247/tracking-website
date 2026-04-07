import React, { useState, useEffect } from "react";

const API = process.env.REACT_APP_API_URL || "http://localhost:4000";

const STATUS_LABELS = {
  shipment_created: "Created",
  in_transit: "In Transit",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
};

export default function AdminPage() {
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [shipments, setShipments] = useState([]);
  const [tab, setTab] = useState("list"); // list | update | create
  const [msg, setMsg] = useState({ type: "", text: "" });

  // Update form
  const [upd, setUpd] = useState({ trackingNumber: "", status: "", location: "", description: "" });
  // Create form
  const [create, setCreate] = useState({
    senderName: "", senderCity: "", senderCountry: "",
    receiverName: "", receiverCity: "", receiverCountry: "",
    service: "Standard Delivery", weight: "", estimatedDelivery: "",
  });

  const authHeader = () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });

  const flash = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: "", text: "" }), 3500);
  };

  const login = async () => {
    setLoginError("");
    const res = await fetch(`${API}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(loginForm),
    });
    const data = await res.json();
    if (!res.ok) return setLoginError(data.error);
    setToken(data.token);
    localStorage.setItem("admin_token", data.token);
  };

  const logout = () => {
    setToken("");
    localStorage.removeItem("admin_token");
  };

  const loadShipments = async () => {
    const res = await fetch(`${API}/api/admin/shipments`, { headers: authHeader() });
    if (res.status === 401) return logout();
    const data = await res.json();
    setShipments(data);
  };

  useEffect(() => {
    if (token) loadShipments();
  }, [token]); // eslint-disable-line

  const handleUpdate = async () => {
    if (!upd.trackingNumber || !upd.status || !upd.location || !upd.description) {
      return flash("error", "Please fill all fields");
    }
    const res = await fetch(`${API}/api/admin/shipments/${upd.trackingNumber}/update`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(upd),
    });
    const data = await res.json();
    if (!res.ok) return flash("error", data.error);
    flash("success", `Shipment ${upd.trackingNumber} updated successfully`);
    setUpd({ trackingNumber: "", status: "", location: "", description: "" });
    loadShipments();
  };

  const handleCreate = async () => {
    const payload = {
      sender: { name: create.senderName, city: create.senderCity, country: create.senderCountry },
      receiver: { name: create.receiverName, city: create.receiverCity, country: create.receiverCountry },
      service: create.service,
      weight: create.weight,
      estimatedDelivery: create.estimatedDelivery,
    };
    const res = await fetch(`${API}/api/admin/shipments`, {
      method: "POST",
      headers: authHeader(),
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) return flash("error", data.error);
    flash("success", `Shipment created! Tracking #: ${data.trackingNumber}`);
    setCreate({ senderName: "", senderCity: "", senderCountry: "", receiverName: "", receiverCity: "", receiverCountry: "", service: "Standard Delivery", weight: "", estimatedDelivery: "" });
    loadShipments();
    setTab("list");
  };

  const handleDelete = async (num) => {
    if (!window.confirm(`Delete shipment ${num}?`)) return;
    await fetch(`${API}/api/admin/shipments/${num}`, { method: "DELETE", headers: authHeader() });
    loadShipments();
  };

  // ─── Login Screen ────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="auth-wrap">
        <div className="auth-title">Admin Login</div>
        <div className="auth-sub">Use <b>admin</b> / <b>admin123</b> for demo access</div>
        {loginError && <div className="alert-error">{loginError}</div>}
        <div className="form-group">
          <label className="form-label">Username</label>
          <input className="form-input" value={loginForm.username} onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))} onKeyDown={e => e.key === "Enter" && login()} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} onKeyDown={e => e.key === "Enter" && login()} />
        </div>
        <button className="btn-primary" onClick={login}>Sign in →</button>
      </div>
    );
  }

  // ─── Admin Panel ─────────────────────────────────────────────────
  return (
    <div className="admin-wrap">
      <div className="flex justify-between items-center" style={{ marginBottom: "1.5rem" }}>
        <div>
          <div className="page-title">Admin Panel</div>
          <div className="page-sub">Manage and update shipments</div>
        </div>
        <button className="btn-secondary" onClick={logout}>Sign out</button>
      </div>

      {msg.text && <div className={msg.type === "error" ? "alert-error" : "alert-success"}>{msg.text}</div>}

      <div className="tab-bar">
        <button className={`tab-btn ${tab === "list" ? "active" : ""}`} onClick={() => { setTab("list"); loadShipments(); }}>All Shipments ({shipments.length})</button>
        <button className={`tab-btn ${tab === "update" ? "active" : ""}`} onClick={() => setTab("update")}>Update Status</button>
        <button className={`tab-btn ${tab === "create" ? "active" : ""}`} onClick={() => setTab("create")}>New Shipment</button>
      </div>

      {/* LIST TAB */}
      {tab === "list" && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tracking #</th>
                <th>Sender</th>
                <th>Receiver</th>
                <th>Status</th>
                <th>Est. Delivery</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shipments.map((s) => (
                <tr key={s.trackingNumber}>
                  <td className="mono">{s.trackingNumber}</td>
                  <td>{s.sender.name}<br/><span className="text-muted">{s.sender.city}</span></td>
                  <td>{s.receiver.name}<br/><span className="text-muted">{s.receiver.city}</span></td>
                  <td>
                    <span className={`status-badge ${s.status}`}>
                      <span className="status-dot" />
                      {STATUS_LABELS[s.status]}
                    </span>
                  </td>
                  <td>{s.estimatedDelivery || "—"}</td>
                  <td>
                    <div className="flex gap-2">
                      <button className="btn-secondary" style={{ fontSize: "0.78rem", padding: "5px 10px" }} onClick={() => { setUpd(p => ({ ...p, trackingNumber: s.trackingNumber })); setTab("update"); }}>Edit</button>
                      <button className="btn-danger" onClick={() => handleDelete(s.trackingNumber)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* UPDATE TAB */}
      {tab === "update" && (
        <div className="update-form">
          <h3>Update Shipment Status</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tracking Number</label>
              <select className="form-select" value={upd.trackingNumber} onChange={e => setUpd(p => ({ ...p, trackingNumber: e.target.value }))}>
                <option value="">Select shipment…</option>
                {shipments.map(s => <option key={s.trackingNumber} value={s.trackingNumber}>{s.trackingNumber}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">New Status</label>
              <select className="form-select" value={upd.status} onChange={e => setUpd(p => ({ ...p, status: e.target.value }))}>
                <option value="">Select status…</option>
                {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input className="form-input" placeholder="e.g. Lagos Sorting Centre" value={upd.location} onChange={e => setUpd(p => ({ ...p, location: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <input className="form-input" placeholder="e.g. Package received at facility" value={upd.description} onChange={e => setUpd(p => ({ ...p, description: e.target.value }))} />
          </div>
          <button className="btn-primary" style={{ maxWidth: "200px" }} onClick={handleUpdate}>Update Shipment</button>
        </div>
      )}

      {/* CREATE TAB */}
      {tab === "create" && (
        <div className="update-form">
          <h3>Create New Shipment</h3>
          <p className="text-muted" style={{ marginBottom: "1rem" }}>A tracking number will be auto-generated</p>
          <div style={{ marginBottom: "1rem" }}>
            <div className="form-label" style={{ marginBottom: "8px" }}>Sender</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={create.senderName} onChange={e => setCreate(p => ({ ...p, senderName: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">City</label><input className="form-input" value={create.senderCity} onChange={e => setCreate(p => ({ ...p, senderCity: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Country</label><input className="form-input" value={create.senderCountry} onChange={e => setCreate(p => ({ ...p, senderCountry: e.target.value }))} /></div>
          </div>
          <div style={{ marginBottom: "1rem" }}>
            <div className="form-label" style={{ marginBottom: "8px" }}>Receiver</div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Name</label><input className="form-input" value={create.receiverName} onChange={e => setCreate(p => ({ ...p, receiverName: e.target.value }))} /></div>
              <div className="form-group"><label className="form-label">City</label><input className="form-input" value={create.receiverCity} onChange={e => setCreate(p => ({ ...p, receiverCity: e.target.value }))} /></div>
            </div>
            <div className="form-group"><label className="form-label">Country</label><input className="form-input" value={create.receiverCountry} onChange={e => setCreate(p => ({ ...p, receiverCountry: e.target.value }))} /></div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Service</label>
              <select className="form-select" value={create.service} onChange={e => setCreate(p => ({ ...p, service: e.target.value }))}>
                <option>Standard Delivery</option>
                <option>Express Delivery</option>
                <option>Economy Delivery</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Weight</label><input className="form-input" placeholder="e.g. 1.2 kg" value={create.weight} onChange={e => setCreate(p => ({ ...p, weight: e.target.value }))} /></div>
          </div>
          <div className="form-group">
            <label className="form-label">Estimated Delivery Date</label>
            <input className="form-input" type="date" value={create.estimatedDelivery} onChange={e => setCreate(p => ({ ...p, estimatedDelivery: e.target.value }))} />
          </div>
          <button className="btn-primary" style={{ maxWidth: "200px" }} onClick={handleCreate}>Create Shipment →</button>
        </div>
      )}
    </div>
  );
}
