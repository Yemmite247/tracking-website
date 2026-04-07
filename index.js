const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = "parcel-tracker-secret-2024";
const ADMIN_USER = { username: "admin", password: "admin123" };

// ─── In-Memory Mock Database ────────────────────────────────────────────────
const shipments = {
  TRK-001-ABCDEF: {
    trackingNumber: "TRK-001-ABCDEF",
    status: "delivered",
    sender: { name: "Acme Corp", city: "Lagos", country: "Nigeria" },
    receiver: { name: "John Doe", city: "Abuja", country: "Nigeria" },
    service: "Express Delivery",
    weight: "2.4 kg",
    estimatedDelivery: "2025-04-05",
    history: [
      { date: "2025-04-01T08:00:00Z", location: "Lagos, Nigeria", status: "shipment_created", description: "Shipment created and label generated" },
      { date: "2025-04-01T14:30:00Z", location: "Lagos Sorting Centre", status: "in_transit", description: "Package received at sorting facility" },
      { date: "2025-04-02T09:15:00Z", location: "Ibadan Hub, Nigeria", status: "in_transit", description: "In transit to next facility" },
      { date: "2025-04-04T07:45:00Z", location: "Abuja Distribution Centre", status: "out_for_delivery", description: "Out for delivery with courier" },
      { date: "2025-04-05T11:20:00Z", location: "Abuja, Nigeria", status: "delivered", description: "Package delivered — signed by recipient" },
    ],
  },
  "TRK-002-XYZQRS": {
    trackingNumber: "TRK-002-XYZQRS",
    status: "out_for_delivery",
    sender: { name: "TechStore NG", city: "Port Harcourt", country: "Nigeria" },
    receiver: { name: "Amaka Obi", city: "Enugu", country: "Nigeria" },
    service: "Standard Delivery",
    weight: "0.8 kg",
    estimatedDelivery: "2025-04-08",
    history: [
      { date: "2025-04-04T10:00:00Z", location: "Port Harcourt, Nigeria", status: "shipment_created", description: "Shipment created and label generated" },
      { date: "2025-04-05T08:30:00Z", location: "PH Sorting Centre", status: "in_transit", description: "Package received at sorting facility" },
      { date: "2025-04-06T12:00:00Z", location: "Enugu Hub, Nigeria", status: "in_transit", description: "Arrived at destination facility" },
      { date: "2025-04-07T07:00:00Z", location: "Enugu, Nigeria", status: "out_for_delivery", description: "Out for delivery with courier" },
    ],
  },
  "TRK-003-MNOPQR": {
    trackingNumber: "TRK-003-MNOPQR",
    status: "in_transit",
    sender: { name: "Global Imports Ltd", city: "Kano", country: "Nigeria" },
    receiver: { name: "Emeka Nwosu", city: "Kaduna", country: "Nigeria" },
    service: "Economy Delivery",
    weight: "5.1 kg",
    estimatedDelivery: "2025-04-10",
    history: [
      { date: "2025-04-05T09:00:00Z", location: "Kano, Nigeria", status: "shipment_created", description: "Shipment created and label generated" },
      { date: "2025-04-06T14:00:00Z", location: "Kano Sorting Centre", status: "in_transit", description: "Package received at sorting facility" },
      { date: "2025-04-07T10:30:00Z", location: "Kaduna Hub, Nigeria", status: "in_transit", description: "In transit — estimated arrival tomorrow" },
    ],
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function generateTrackingNumber() {
  const suffix = Math.random().toString(36).toUpperCase().slice(2, 8);
  return `TRK-${Date.now().toString().slice(-3)}-${suffix}`;
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith("Bearer ")) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}

// ─── Public Routes ────────────────────────────────────────────────────────────

// Track a parcel
app.get("/api/track/:trackingNumber", (req, res) => {
  const { trackingNumber } = req.params;
  const shipment = shipments[trackingNumber.toUpperCase()];
  if (!shipment) {
    return res.status(404).json({ error: "Tracking number not found. Please check and try again." });
  }
  res.json(shipment);
});

// Get all tracking numbers (for demo purposes)
app.get("/api/demo-numbers", (req, res) => {
  res.json(Object.keys(shipments));
});

// ─── Admin Auth ───────────────────────────────────────────────────────────────
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (username !== ADMIN_USER.username || password !== ADMIN_USER.password) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "8h" });
  res.json({ token });
});

// ─── Admin Routes (protected) ────────────────────────────────────────────────

// List all shipments
app.get("/api/admin/shipments", authMiddleware, (req, res) => {
  res.json(Object.values(shipments));
});

// Update shipment status
app.post("/api/admin/shipments/:trackingNumber/update", authMiddleware, (req, res) => {
  const { trackingNumber } = req.params;
  const { status, location, description } = req.body;
  const shipment = shipments[trackingNumber];
  if (!shipment) return res.status(404).json({ error: "Shipment not found" });

  const statusOrder = ["shipment_created", "in_transit", "out_for_delivery", "delivered"];
  if (!statusOrder.includes(status)) return res.status(400).json({ error: "Invalid status" });

  shipment.status = status;
  shipment.history.push({
    date: new Date().toISOString(),
    location,
    status,
    description,
  });
  res.json({ success: true, shipment });
});

// Create new shipment
app.post("/api/admin/shipments", authMiddleware, (req, res) => {
  const { sender, receiver, service, weight, estimatedDelivery } = req.body;
  const trackingNumber = generateTrackingNumber();
  shipments[trackingNumber] = {
    trackingNumber,
    status: "shipment_created",
    sender,
    receiver,
    service: service || "Standard Delivery",
    weight: weight || "N/A",
    estimatedDelivery,
    history: [
      {
        date: new Date().toISOString(),
        location: sender.city + ", " + sender.country,
        status: "shipment_created",
        description: "Shipment created and label generated",
      },
    ],
  };
  res.json({ trackingNumber, shipment: shipments[trackingNumber] });
});

// Delete shipment
app.delete("/api/admin/shipments/:trackingNumber", authMiddleware, (req, res) => {
  const { trackingNumber } = req.params;
  if (!shipments[trackingNumber]) return res.status(404).json({ error: "Shipment not found" });
  delete shipments[trackingNumber];
  res.json({ success: true });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`✅ Parcel Tracker API running at http://localhost:${PORT}`));
