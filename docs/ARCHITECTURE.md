# RoboMart – System Architecture

## 1. High-Level Overview

RoboMart follows a decoupled three-tier client-server architecture:

1. **Presentation Tier (`frontend/`)**:
   - Single-page application built with **React 18**, **Vite**, **Tailwind CSS**, **React Router**, **Lucide React**, and **Recharts**.
   - Client state is organized into four React Context providers: `AuthContext`, `CartContext`, `WishlistContext`, and `CompareContext`.
   - Requests use `/api/*` and `/assets/*`, proxied in development by Vite to the FastAPI backend.

2. **Application & AI Tier (`backend/`)**:
   - **FastAPI** serves modular REST routers (`auth`, `categories`, `products`, `projects`, `cart`, `inquiries`, `recommendations`, `admin`).
   - **Authentication Service (`backend/services/auth_service.py`)** handles PBKDF2-HMAC-SHA256 salted password hashing and HS256 JWT token generation/verification, enforcing role-based access control (`require_admin`).
   - **AI Recommendation Engine (`backend/ai/recommender.py`)** runs real-time `scikit-learn` TF-IDF vectorization, cosine similarity, `MinMaxScaler` normalization, and weighted multi-criteria scoring.

3. **Data Persistence Tier (`backend/database/`)**:
   - **SQLite** (`backend/database/robomart.db`) managed through **SQLAlchemy 2.0 ORM**.
   - Auto-initialized and seeded on application startup via FastAPI's `lifespan` handler.

---

## 2. Database Schema

| Table | Purpose | Key Columns |
| :--- | :--- | :--- |
| `users` | Student and admin accounts | `id`, `full_name`, `email`, `password_hash`, `role`, `university`, `experience_level` |
| `categories` | Robotics (7) & Component (11) taxonomy | `id`, `name`, `slug`, `section`, `description` |
| `products` | Demo robots & electronics catalog | `id`, `name`, `slug`, `category_id`, `product_type`, `price_pkr`, `difficulty_level`, `microcontroller`, `motors`, `sensors`, `power_requirements`, `features` (JSON), `tags` (JSON) |
| `student_projects` | University robotics builds & submissions | `id`, `title`, `description`, `components_used` (JSON), `working_principle`, `difficulty_level`, `team_name`, `status` |
| `cart_items` | Authenticated user inquiry cart items | `id`, `user_id`, `product_id`, `quantity` |
| `inquiries` | Product & contact inquiry requests | `id`, `user_id`, `contact_name`, `contact_email`, `message`, `items` (JSON), `total_pkr`, `status` |
| `recommendation_logs` | Audit trail of AI recommendation queries | `id`, `user_id`, `budget_pkr`, `project_type`, `required_functionality`, `experience_level`, `top_product_ids` (JSON) |

---

## 3. REST API Summary

- `GET /api/health` — Service health probe
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`
- `GET /api/categories` — List categories (filterable by `section`)
- `GET /api/products`, `GET /api/products/{id}`, `GET /api/products/compare?ids=1,2,3`
- `GET /api/projects`, `POST /api/projects`
- `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/{id}`, `DELETE /api/cart/{id}`, `DELETE /api/cart`
- `POST /api/inquiries`, `GET /api/inquiries/mine`
- `POST /api/recommendations`, `GET /api/recommendations/history`
- `GET /api/admin/stats`, CRUD `/api/admin/products`, `/api/admin/categories`, `/api/admin/projects`, `/api/admin/inquiries` (Admin role required)
