# RoboMart – University Project Presentation Outline

**Course:** Introduction to Artificial Intelligence  
**Project Title:** RoboMart – AI & Robotics Hub  

---

## Slide 1: Title & Team Introduction
- **Title:** RoboMart – AI & Robotics Hub
- **Tagline:** Intelligent Robotics Marketplace, Project Hub & scikit-learn Hardware Recommender
- **Presenter(s):** Student / Team Details

## Slide 2: Problem Statement
- Engineering students struggle to pick compatible robots, controllers, motors, and sensors within strict PKR budgets.
- Beginners often buy incompatible parts or over-complex platforms.
- Existing stores lack transparent, AI-assisted hardware guidance and student project context.

## Slide 3: Project Vision & Objectives
- Unified platform for exploring robots, electronic components, and student prototypes.
- Side-by-side technical specification comparison.
- Transparent, explainable AI recommendation engine tailored to budget, goals, and skill level.

## Slide 4: System Architecture
- **Frontend:** React.js + Vite + Tailwind CSS + Lucide Icons + Recharts
- **Backend:** Python FastAPI + Pydantic v2
- **Database:** SQLite + SQLAlchemy ORM (7 normalized tables)
- **AI Layer:** `scikit-learn` (`TfidfVectorizer`, `cosine_similarity`, `MinMaxScaler`)

## Slide 5: Storefront & Student Projects Showcase
- **Robotics Store:** 7 categories (Humanoid, Industrial, Line Following, Wall Climbing, Obstacle Avoiding, Robotic Arms, Drones)
- **Components Store:** 11 core categories (Arduino Uno, ESP32, Ultrasonic/IR Sensors, DC/Servo Motors, Drivers, Wheels, Propellers, Batteries, Cameras)
- **Student Projects Gallery:** 7 seeded builds + live project submission form

## Slide 6: AI Recommendation Engine — Inputs & Constraints
- User inputs: Budget (PKR), Project Type, Required Functionality, Experience Level, Preferred Components.
- Hard/soft constraint handling with graceful fallback notice when budgets are tight.

## Slide 7: AI Algorithm — TF-IDF & Multi-Criteria Scoring
- Text corpus construction from specs, sensors, motors, features, and descriptions.
- Unigram + bigram TF-IDF cosine similarity (`0.32` weight).
- Budget fit (`0.25`), Project Type (`0.18`), Component Overlap (`0.15`), Experience Alignment (`0.10`).

## Slide 8: Live AI Demonstration & Explainability
- Walk through a live query (e.g., PKR 20,000, Autonomous Navigation, Obstacle Avoidance, ESP32 + Ultrasonic).
- Highlight Recharts score breakdown chart and per-item explanation bullets.

## Slide 9: Security, Cart & Admin Dashboard
- PBKDF2-HMAC-SHA256 salted password hashing & JWT Bearer tokens.
- Inquiry Cart (demonstration only, no real checkout).
- Role-protected Admin Dashboard: CRUD products, categories, project approvals, inquiry tracking, and analytics.

## Slide 10: Testing & Verification Results
- Automated `pytest` suite covering API endpoints, RBAC, and AI ranking determinism.
- Frontend production build (`vite build`) and live browser verification across all pages.

## Slide 11: Limitations & Future Work
- **Current Limitations:** Content-based only (no collaborative filtering), lexical TF-IDF boundaries, demo dataset.
- **Future Enhancements:** Sentence-transformer semantic embeddings, collaborative filtering from student ratings, automated BOM compatibility checker.

## Slide 12: Conclusion & Q&A
- Summary of how AI makes hardware selection accessible, explainable, and educational.
- Thank you & Live Q&A.
