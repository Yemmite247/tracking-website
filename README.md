# 📦 SwiftParcel — Parcel Tracking App

A full-stack parcel tracking web application built with **React** (frontend) and **Node.js + Express** (backend).

---

## 🗂 Project Structure

```
parcel-tracker/
├── server/              ← Express API backend
│   ├── index.js         ← Main server file
│   └── package.json
├── client/              ← React frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js       ← Root app + routing
│   │   ├── App.css      ← Global styles
│   │   ├── index.js     ← React entry point
│   │   ├── pages/
│   │   │   ├── TrackPage.js   ← Main tracking page
│   │   │   └── AdminPage.js   ← Admin panel
│   │   └── components/
│   │       └── ShipmentResult.js  ← Shipment timeline card
│   └── package.json
└── package.json         ← Root scripts
```

---

## 🚀 How to Run Locally

### Prerequisites
- Node.js v16+ installed ([nodejs.org](https://nodejs.org))
- npm (comes with Node)

### Step 1 — Install dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Step 2 — Start the backend server

```bash
cd server
npm start
# API running at http://localhost:4000
```

> For auto-reload during development: `npm run dev` (uses nodemon)

### Step 3 — Start the React frontend

Open a **new terminal**:

```bash
cd client
npm start
# Opens http://localhost:3000
```

---

## 🔑 Demo Tracking Numbers

Try these in the tracking input:
| Tracking # | Status |
|---|---|
| `TRK-001-ABCDEF` | Delivered |
| `TRK-002-XYZQRS` | Out for Delivery |
| `TRK-003-MNOPQR` | In Transit |

---

## 🛡 Admin Panel

Click **Admin** in the nav bar.

| Field | Value |
|---|---|
| Username | `admin` |
| Password | `admin123` |

### Admin features:
- **View all shipments** in a table
- **Update shipment status** — add a new history event with location + description
- **Create new shipment** — auto-generates a tracking number
- **Delete shipments**
- JWT-authenticated — sessions last 8 hours

---

## 🔌 API Endpoints

### Public
```
GET  /api/track/:trackingNumber    → Get shipment + history
GET  /api/demo-numbers             → List all tracking numbers
```

### Admin (requires `Authorization: Bearer <token>`)
```
POST   /api/admin/login                              → Get JWT token
GET    /api/admin/shipments                          → List all shipments
POST   /api/admin/shipments                          → Create shipment
POST   /api/admin/shipments/:id/update               → Update status
DELETE /api/admin/shipments/:id                      → Delete shipment
```

---

## ✨ Features

- ✅ Real-time status tracking (polls every 10s for active shipments)
- ✅ Visual progress stepper (Created → In Transit → Out for Delivery → Delivered)
- ✅ Animated shipment timeline (reverse-chronological history)
- ✅ Admin panel with JWT authentication
- ✅ Create, update, and delete shipments
- ✅ Demo tracking numbers shown in hero
- ✅ Responsive design — works on mobile and desktop
- ✅ Error handling for invalid tracking numbers

---

## 🔧 Customization

### Change admin credentials
Edit `server/index.js`:
```js
const ADMIN_USER = { username: "your-user", password: "your-pass" };
```

### Point to a different API
Create `client/.env`:
```
REACT_APP_API_URL=http://your-server-url:4000
```

### Connect a real database (MongoDB)
Replace the `shipments` object in `server/index.js` with Mongoose models:
```bash
npm install mongoose
```
Then replace all `shipments[key]` lookups with `Shipment.findOne({ trackingNumber })`.

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, CSS3, Google Fonts |
| Backend | Node.js, Express 4 |
| Auth | JSON Web Tokens (JWT) |
| Database | In-memory JSON (easily swappable for MongoDB) |
| Polling | `setInterval` (10s) for live updates |
