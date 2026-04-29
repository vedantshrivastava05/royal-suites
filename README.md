# 👑 Royal Suites — Hotel Management System

A full-stack hotel room portal system. Guests scan a QR code in their room to order food, request services, and report issues. Staff see everything live via Socket.IO.

---

## 🏗 Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express |
| Database | MongoDB via Mongoose |
| Real-time | Socket.IO |
| Frontend | Vanilla HTML, CSS, JavaScript |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| QR codes | `qrcode` npm package (server), `qrcode[pil]` Python (bulk export) |
| Scripts | Python 3 |
| Deployment | Render (render.yaml) |
| Config | `.env`, `package.json`, `render.yaml` |

---

## 📁 Project Structure

```
royal-suites/
├── server/
│   ├── index.js          # Express + Socket.IO entry point
│   ├── models.js         # Mongoose schemas (Room, Order, ServiceRequest, Issue, Staff)
│   ├── catalog.js        # Menu, services, room numbers (static data)
│   ├── seed.js           # Database seeder (demo data + staff accounts)
│   ├── middleware/
│   │   └── auth.js       # JWT middleware
│   └── routes/
│       ├── auth.js       # POST /api/auth/login
│       ├── rooms.js      # GET/PUT/DELETE /api/rooms
│       ├── orders.js     # POST /api/orders, PATCH status
│       ├── services.js   # POST /api/services, PATCH status
│       ├── issues.js     # POST /api/issues, PATCH status
│       └── misc.js       # /api/catalog, /api/qr/:roomNo, /api/stats, /api/health
├── public/
│   ├── index.html        # Landing page
│   ├── css/
│   │   └── style.css     # Global styles (Cormorant Garamond + DM Sans, gold theme)
│   ├── js/
│   │   └── utils.js      # Shared frontend: API wrapper, toast, formatters
│   └── pages/
│       ├── guest.html    # Guest portal (served at /guest?room=101)
│       └── staff.html    # Staff dashboard (served at /staff)
├── scripts/
│   ├── export_bills.py   # Python: export all room bills to CSV
│   └── generate_qr.py    # Python: bulk generate QR PNGs for all rooms
├── .env.example          # Environment variable template
├── render.yaml           # Render.com deployment config
└── package.json
```

---

## 🚀 Local Setup

### 1. Prerequisites
- Node.js 18+
- MongoDB (local) OR a free [MongoDB Atlas](https://cloud.mongodb.com) cluster
- Python 3.8+ (for scripts, optional)

### 2. Clone & install
```bash
git clone <your-repo>
cd royal-suites
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
```

### 4. Seed demo data
```bash
npm run seed
# Creates 12 rooms, 3 staff accounts, and demo orders for room 101
```

### 5. Start the server
```bash
npm run dev        # development (nodemon auto-restart)
# OR
npm start          # production
```

### 6. Open in browser
| Page | URL |
|---|---|
| Landing | http://localhost:3000 |
| Guest (Room 101) | http://localhost:3000/guest?room=101 |
| Staff Dashboard | http://localhost:3000/staff |

---

## 🔐 Staff Credentials (after seeding)

| Staff ID | Password | Role |
|---|---|---|
| STAFF001 | staff2024 | admin |
| STAFF002 | staff2024 | restaurant |
| STAFF003 | staff2024 | housekeeping |

Change `STAFF_DEFAULT_PASSWORD` in `.env` before seeding for custom passwords.

---

## 📡 API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | — | Login, returns JWT |

### Rooms
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/rooms` | ✅ Staff | All rooms with bills |
| GET | `/api/rooms/:roomNo` | — | Single room (guest use) |
| PUT | `/api/rooms/:roomNo` | ✅ Staff | Update guest info |
| DELETE | `/api/rooms/:roomNo/checkout` | ✅ Staff | Checkout & clear room |

### Orders
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/orders` | — | Place food order |
| PATCH | `/api/orders/:id/status` | ✅ Staff | Update status |

### Services
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/services` | — | Request a service |
| PATCH | `/api/services/:id/status` | ✅ Staff | Update status |

### Issues
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/issues` | — | Report an issue |
| PATCH | `/api/issues/:id/status` | ✅ Staff | Update status |

### Misc
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/catalog` | — | Menu + services + room list |
| GET | `/api/qr/:roomNo` | ✅ Staff | QR code PNG image |
| GET | `/api/qr/:roomNo/url` | ✅ Staff | QR URL as JSON |
| GET | `/api/stats` | ✅ Staff | Dashboard statistics |
| GET | `/api/health` | — | Health check for Render |

---

## 🔌 Socket.IO Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `join_staff` | — | Staff joins the `staff` room |
| `join_room` | `roomNo` | Guest joins their room channel |

### Server → Client
| Event | Payload | Listeners |
|---|---|---|
| `new_order` | `{ roomNo, order }` | Staff |
| `new_service` | `{ roomNo, service }` | Staff |
| `new_issue` | `{ roomNo, issue }` | Staff |
| `order_status_changed` | `{ order }` | Staff + Guest |
| `service_status_changed` | `{ service }` | Staff + Guest |
| `issue_status_changed` | `{ issue }` | Staff + Guest |
| `order_update` | `{ order }` | Guest (their room) |
| `service_update` | `{ service }` | Guest (their room) |
| `issue_update` | `{ issue }` | Guest (their room) |

---

## 🐍 Python Scripts

### Export bills to CSV
```bash
pip install requests
python3 scripts/export_bills.py --host http://localhost:3000 --staff-id STAFF001
# → saves royal_suites_bills_YYYYMMDD_HHMMSS.csv
```

### Bulk generate QR code PNGs
```bash
pip install requests qrcode[pil] Pillow
python3 scripts/generate_qr.py --host http://localhost:3000 --out ./qrcodes
# → saves room_101_qr.png ... room_304_qr.png in ./qrcodes/

# Single room:
python3 scripts/generate_qr.py --room 201
```

---

## ☁️ Deploy to Render

1. Push your project to GitHub
2. Go to [render.com](https://render.com) → New Web Service → Connect your repo
3. Render will auto-detect `render.yaml`
4. Set environment variables in Render dashboard:
   - `MONGODB_URI` — your Atlas connection string
   - `JWT_SECRET` — a long random string
5. Deploy! Guest URLs become: `https://your-app.onrender.com/guest?room=101`

---

## 🏨 Rooms

12 rooms across 3 floors:
- **Floor 1:** 101, 102, 103, 104
- **Floor 2:** 201, 202, 203, 204  
- **Floor 3:** 301, 302, 303, 304

Each room has its own QR code that links to `/guest?room=ROOMNO`.

---

## ✨ Features

- 🛏 **12 rooms** with per-room billing
- 🍽 **Full menu** — Food (8), Beverages (6), Desserts (4)
- 🛎 **8 hotel services** — Laundry, Spa, Airport Transfer, etc.
- 🔧 **Issue reporting** with 9 categories
- 📡 **Real-time Socket.IO** — guest actions appear instantly on staff dashboard
- 📊 **Staff dashboard** — live stats, room grid, order/service/issue management
- 💰 **Auto-calculated bills** — room charge + food + services
- 📱 **QR generator** built into staff panel + Python bulk exporter
- 🔐 **JWT authentication** for staff
- 🚀 **Render-ready** deployment config
