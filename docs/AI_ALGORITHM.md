# RoboMart AI Recommendation Algorithm

## 1. Problem Formulation

Choosing robotics hardware for a university project involves balancing **budget constraints (PKR)**, **functional requirements**, **preferred components**, **project domain**, and **student experience level**. RoboMart solves this using an interpretable **Hybrid Content-Based Recommendation Engine** implemented in `backend/ai/recommender.py` with `scikit-learn`.

---

## 2. Pipeline Steps

### Step 1: Budget Constraint Filtering (with Graceful Relaxation)
- All catalog products with `price_pkr <= budget_pkr` are selected first.
- If fewer than 3 products meet the strict budget, the engine widens the candidate pool to `1.35 * budget_pkr` (or the full catalog if needed) and attaches a clear budget notice so the user always sees top options without silent failures.

### Step 2: Feature Extraction & TF-IDF Cosine Similarity (`scikit-learn`)
- Each candidate product is converted into a rich technical text document combining:
  - Product name, category name, product type
  - Short & full technical descriptions
  - Microcontroller, motors, sensors, power specs
  - Capability features, tags, and difficulty level
- The user's inputs (`project_type`, `required_functionality`, `preferred_components`, `experience_level`) are combined into a query document.
- `TfidfVectorizer(stop_words="english", ngram_range=(1, 2))` transforms all documents into sparse TF-IDF vectors, capturing both single keywords (`"ultrasonic"`) and technical phrases (`"line following"`, `"wall climbing"`).
- `cosine_similarity` computes semantic closeness in `[0, 1]`, stabilized with `MinMaxScaler` across the candidate set.

### Step 3: Multi-Criteria Domain Scoring
1. **Budget Fit ($S_{\text{budget}}$)**:
   - Uses `MinMaxScaler`-normalized PKR prices.
   - Products within budget score `0.55–1.00`, rewarding sensible budget utilization; over-budget fallback candidates receive a proportional linear penalty.
2. **Project Type Match ($S_{\text{type}}$)**:
   - Tokenizes the selected project type and checks matches across product category and technical corpus.
3. **Component Overlap ($S_{\text{comp}}$)**:
   - Evaluates the fraction of user-selected preferred components (`Arduino Uno`, `ESP32`, `Ultrasonic Sensor`, etc.) found in the product's hardware stack.
4. **Experience Level Alignment ($S_{\text{exp}}$)**:
   - Maps `Beginner = 1`, `Intermediate = 2`, `Advanced = 3`.
   - Exact match = `1.0`, adjacent level (`|diff| = 1`) = `0.65`, two-tier gap = `0.25`.

### Step 4: Weighted Linear Aggregation
$$\text{TotalScore} = 0.32 \cdot S_{\text{tfidf}} + 0.25 \cdot S_{\text{budget}} + 0.18 \cdot S_{\text{type}} + 0.15 \cdot S_{\text{comp}} + 0.10 \cdot S_{\text{exp}}$$

### Step 5: Ranking & Explainability
- Candidates are sorted descending by `TotalScore`, and the **Top 3** are returned.
- Every recommendation includes its exact sub-score breakdown (visualized with a Recharts bar chart) and 4–5 human-readable explanation bullets detailing budget headroom, TF-IDF score, matched hardware, category fit, and skill level alignment.

---

## 3. Limitations

1. **Cold-Start / No Collaborative Filtering**: Without large-scale historical user purchase logs, rankings rely solely on item metadata rather than peer student behavior.
2. **Lexical Sensitivity**: TF-IDF matches exact stemmed/n-gram terms; synonyms absent from product descriptions (e.g., `"quadrotor"` vs `"quadcopter"`) do not match without dense embeddings.
3. **Demo Dataset Scope**: Scores reflect the curated 25-item academic catalog rather than live vendor inventories.
