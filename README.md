# RoboMart – AI & Robotics Hub

**RoboMart – AI & Robotics Hub** is a full-stack university semester project for **Introduction to Artificial Intelligence**. It combines a futuristic robotics marketplace, electronic components catalog, student project showcase, product comparison tool, inquiry cart, role-based admin dashboard, and a **real `scikit-learn` AI Product Recommendation System**.

> **Academic Demonstration Notice:** All product listings, PKR prices, availability statuses, and student teams shown on this platform are demonstration data only. No real commercial transactions or payment processing occur.

---

## Key Features

- **Home Page**: Hero search, featured robotics products, 7 robotics categories, trending student projects, AI recommendation preview, and platform highlights.
- **Robotics Store**: 7 specialized categories (*Humanoid Robots, Industrial Robots, Line Following Robots, Wall Climbing Robots, Obstacle Avoiding Robots, Robotic Arms, Drone Robotics*) with search, difficulty filtering, sorting, and detailed specification pages.
- **Components Store**: 11 component categories (*Arduino Uno, ESP32, Ultrasonic Sensors, IR Sensors, DC Motors, Servo Motors, Motor Drivers, Wheels, Propellers, Batteries, Camera Modules*) with search, filter, and sorting.
- **Student Projects Gallery**: 7 detailed university robotics prototypes (*Wall Climbing Robot, Line Following Robot, Obstacle Avoiding Robot, Robotic Arm, Smart Surveillance Robot, AI Object Detection Robot, Fire Fighting Robot*) plus an interactive project submission form.
- **AI Product Recommendation System (`scikit-learn`)**: Accepts PKR budget, project type, required functionality, experience level, and preferred components; runs TF-IDF cosine similarity + MinMaxScaler budget fit + multi-criteria weighted scoring; visualizes scores with Recharts; and explains the top 3 matches transparently.
- **Product Comparison**: Side-by-side comparison of 2–3 products across price, type, features, motors, sensors, power requirements, and difficulty, with difference highlighting.
- **Authentication & Role-Based Admin Dashboard**: PBKDF2-HMAC-SHA256 password hashing, JWT sessions, user profile, and protected admin console (CRUD products, manage categories, approve/reject student projects, review inquiries, and view stats).
- **Inquiry Cart & Wishlist**: Persistent cart and inquiry submission without real payment processing.

---

## Folder Structure

```text
RoboMart/
├── frontend/                 # React.js + Vite + Tailwind CSS + Recharts + Lucide
├── backend/
│   ├── app/                  # FastAPI entrypoint & configuration
│   ├── ai/                   # scikit-learn TF-IDF & weighted recommendation engine
│   ├── database/             # SQLAlchemy engine, session & seed data
│   ├── models/               # ORM models & Pydantic schemas
│   ├── routes/               # Modular REST API routers
│   ├── services/             # Auth hashing/JWT & serialization helpers
│   └── tests/                # Pytest API & AI verification suite
├── assets/                   # Custom futuristic CAD SVG illustrations
├── docs/                     # Architecture, AI algorithm, testing & presentation docs
├── requirements.txt          # Python backend dependencies
└── README.md
```

---

## Installation & Running Instructions

### Prerequisites
- **Python 3.10+** (tested on Python 3.12)
- **Node.js 18+** and **npm**

### 1. Backend Setup (FastAPI + SQLite + scikit-learn)

```bash
# From the project root directory
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# (Or Linux/macOS: source .venv/bin/activate)

pip install -r requirements.txt

# Start the FastAPI server (auto-creates SQLite DB & seeds demo data on startup)
uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at `http://127.0.0.1:8000` and interactive Swagger docs at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup (React + Vite + Tailwind CSS)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` and `/assets` requests directly to `http://127.0.0.1:8000`.

### 3. Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@robomart.demo` | `Student123!` |
| **Administrator** | `admin@robomart.demo` | `Admin123!` |

### 4. Running Automated Tests

```bash
pytest backend/tests/test_api.py -v
```
