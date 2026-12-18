import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.main import app
from backend.database.db import Base, get_db
from backend.database.seed import seed_database

TEST_DB_URL = "sqlite:///./backend/database/test_robomart.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False}, future=True)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(scope="module")
def client():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    seed_database(db)
    db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)


def test_health(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_categories_and_products_seeded(client):
    cats = client.get("/api/categories").json()
    robot_cats = [c for c in cats if c["section"] == "robotics"]
    comp_cats = [c for c in cats if c["section"] == "components"]
    assert len(robot_cats) == 8
    assert len(comp_cats) == 13

    robots = client.get("/api/products?product_type=robot").json()
    components = client.get("/api/products?product_type=component").json()
    assert len(robots) >= 16
    assert len(components) >= 14

    # Verify every product has a unique image_url
    all_products = robots + components
    image_urls = [p["image_url"] for p in all_products]
    assert len(image_urls) == len(set(image_urls))


def test_product_search_price_filter_related_and_compare(client):
    res = client.get("/api/products?q=Arduino")
    assert res.status_code == 200
    assert len(res.json()) >= 1

    filtered = client.get("/api/products?product_type=component&min_price=1000&max_price=5000")
    assert filtered.status_code == 200
    for item in filtered.json():
        assert 1000 <= item["price_pkr"] <= 5000

    rel = client.get("/api/products/1/related")
    assert rel.status_code == 200
    assert len(rel.json()) >= 1

    cmp_res = client.get("/api/products/compare?ids=5,7,9")
    assert cmp_res.status_code == 200
    assert len(cmp_res.json()) == 3


def test_ai_robot_finder_ranks_relevant_products(client):
    res1 = client.post(
        "/api/recommendations",
        json={
            "budget_pkr": 15000,
            "project_purpose": "Competition Line Following",
            "robot_type": "Line Following Robots",
            "experience_level": "Beginner",
            "required_features": ["Line Tracking", "IR Sensor", "Arduino Uno"],
        },
    )
    assert res1.status_code == 200
    data1 = res1.json()
    assert len(data1["recommendations"]) == 3
    top_name_1 = data1["recommendations"][0]["product"]["name"].lower()
    assert "line" in top_name_1 or "trace" in top_name_1 or "velocity" in top_name_1
    assert data1["recommendations"][0]["total_score"] >= data1["recommendations"][1]["total_score"]

    res2 = client.post(
        "/api/recommendations",
        json={
            "budget_pkr": 45000,
            "project_purpose": "Vertical Wall Inspection",
            "robot_type": "Wall Climbing Robots",
            "experience_level": "Advanced",
            "required_features": ["Wall Suction Climbing", "ESP32", "Ultrasonic", "Camera Module"],
        },
    )
    assert res2.status_code == 200
    data2 = res2.json()
    assert len(data2["recommendations"]) == 3
    top_name_2 = data2["recommendations"][0]["product"]["name"].lower()
    assert "gecko" in top_name_2 or "wall" in top_name_2 or "crawler" in top_name_2
    assert len(data2["recommendations"][0]["explanations"]) >= 3


def test_student_projects_detail_and_submission(client):
    res = client.get("/api/projects")
    assert res.status_code == 200
    projects = res.json()
    assert len(projects) >= 8

    detail = client.get(f"/api/projects/{projects[0]['id']}")
    assert detail.status_code == 200
    assert detail.json()["ai_technology"]

    sub = client.post(
        "/api/projects",
        json={
            "title": "Autonomous Solar Cleaner Bot",
            "description": "Demo student project for cleaning solar panels using ultrasonic edge sensors.",
            "components_used": ["ESP32", "DC Motors", "Ultrasonic Sensor"],
            "working_principle": "Uses edge sonar to reverse before panel boundaries while brushing.",
            "ai_technology": "Ultrasonic Edge Heuristic",
            "difficulty_level": "Intermediate",
            "team_name": "Team HelioClean (Demo)",
        },
    )
    assert sub.status_code == 201
    assert sub.json()["status"] == "Pending"


def test_newsletter_and_admin_user_management(client):
    nl = client.post("/api/newsletter/subscribe", json={"email": "new.student@robomart.demo"})
    assert nl.status_code == 201
    assert nl.json()["total_subscribers"] >= 2

    reg = client.post(
        "/api/auth/register",
        json={
            "full_name": "Test Engineer",
            "email": "tester@robomart.demo",
            "password": "Password123!",
            "university": "Test University",
            "experience_level": "Beginner",
        },
    )
    assert reg.status_code == 201
    student_token = reg.json()["access_token"]
    student_headers = {"Authorization": f"Bearer {student_token}"}

    forbidden = client.get("/api/admin/users", headers=student_headers)
    assert forbidden.status_code == 403

    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@robomart.demo", "password": "Admin123!"},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    users = client.get("/api/admin/users", headers=admin_headers)
    assert users.status_code == 200
    assert len(users.json()) >= 3


def test_projects_library_20_projects_filters_and_details(client):
    from pathlib import Path
    from backend.app.config import ASSETS_DIR

    required_titles = [
        "Robotic Arm",
        "Line Following Robot",
        "Fire Fighting Robot",
        "AI Surveillance Robot",
        "Smart Agriculture Robot",
        "Obstacle Avoiding Robot",
        "Bluetooth Controlled Robot",
        "Wall Climbing Robot",
        "Pick and Place Robot",
        "Autonomous Delivery Robot",
        "Smart Waste Sorting Robot",
        "Voice Controlled Robot",
        "Gesture Controlled Robot",
        "Human Following Robot",
        "Mini Sumo Robot",
        "Solar Tracking Robot",
        "Smart Home Automation",
        "AI Face Recognition Security System",
        "Robotic Vacuum Cleaner",
        "Automatic Parking System",
    ]

    res = client.get("/api/projects?limit=100")
    assert res.status_code == 200
    projects = res.json()
    titles = {p["title"] for p in projects}
    for title in required_titles:
        assert title in titles, f"Missing required project: {title}"

    # Verify all 6 project categories exist
    proj_cats = client.get("/api/categories?section=projects").json()
    cat_names = {c["name"] for c in proj_cats}
    for expected_cat in [
        "Arduino Projects",
        "ESP32 Projects",
        "AI & Machine Learning",
        "Industrial Robotics",
        "IoT Projects",
        "Computer Vision",
    ]:
        assert expected_cat in cat_names

    # Verify rich detail fields and image file existence on disk
    for p in projects:
        if p["title"] in required_titles:
            assert p["estimated_budget_pkr"] >= 1000
            assert len(p["objectives"]) >= 3
            assert len(p["required_components"]) >= 3
            assert len(p["construction_steps"]) >= 3
            assert p["circuit_explanation"]
            assert p["source_code"]
            assert len(p["applications"]) >= 3
            assert len(p["advantages"]) >= 2
            assert len(p["limitations"]) >= 2
            rel_path = p["image_url"].lstrip("/").replace("assets/", "", 1)
            assert (ASSETS_DIR / Path(rel_path)).exists(), f"Missing image file: {p['image_url']}"

    # Test category filter, difficulty filter, budget filter, and sorting
    esp_projects = client.get("/api/projects?category=ESP32+Projects").json()
    assert len(esp_projects) >= 4
    assert all("ESP32 Projects" in p["categories"] for p in esp_projects)

    beginner_budget = client.get("/api/projects?difficulty=Beginner&max_budget=10000&sort=cost_asc").json()
    assert len(beginner_budget) >= 4
    budgets = [p["estimated_budget_pkr"] for p in beginner_budget]
    assert all(b <= 10000 for b in budgets)
    assert budgets == sorted(budgets)

    # Test related projects and favorite toggle
    first_id = projects[0]["id"]
    rel = client.get(f"/api/projects/{first_id}/related")
    assert rel.status_code == 200
    assert len(rel.json()) >= 2

    fav_res = client.post(f"/api/projects/{first_id}/favorite", json={"favorited": True})
    assert fav_res.status_code == 200
    assert fav_res.json()["favorites_count"] == projects[0]["favorites_count"] + 1


def test_admin_project_crud_image_upload_and_category_management(client):
    admin_login = client.post(
        "/api/auth/login",
        json={"email": "admin@robomart.demo", "password": "Admin123!"},
    )
    assert admin_login.status_code == 200
    headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Upload SVG image via admin upload endpoint
    import base64
    sample_svg = b'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>'
    data_url = "data:image/svg+xml;base64," + base64.b64encode(sample_svg).decode("ascii")
    up_res = client.post(
        "/api/admin/projects/upload-image",
        headers=headers,
        json={"filename": "test-bot.svg", "data_url": data_url},
    )
    assert up_res.status_code == 200
    uploaded_url = up_res.json()["image_url"]
    assert uploaded_url.startswith("/assets/uploads/")

    # Verify uploaded asset is served via StaticFiles
    asset_res = client.get(uploaded_url)
    assert asset_res.status_code == 200

    # Create category, update it, then delete it
    cat_create = client.post(
        "/api/admin/categories",
        headers=headers,
        json={
            "name": "Swarm Robotics",
            "slug": "swarm-robotics",
            "section": "projects",
            "description": "Multi-agent cooperative robotics.",
        },
    )
    assert cat_create.status_code == 201
    cat_id = cat_create.json()["id"]

    cat_upd = client.put(
        f"/api/admin/categories/{cat_id}",
        headers=headers,
        json={
            "name": "Swarm & Multi-Agent",
            "slug": "swarm-multi-agent",
            "section": "projects",
            "description": "Updated swarm description.",
        },
    )
    assert cat_upd.status_code == 200
    assert cat_upd.json()["name"] == "Swarm & Multi-Agent"

    # Admin create, edit, and delete project
    proj_create = client.post(
        "/api/admin/projects",
        headers=headers,
        json={
            "title": "Autonomous Hexapod Scout",
            "short_description": "6-legged terrain crawler.",
            "description": "18-servo tripod gait autonomous hexapod for rough terrain inspection.",
            "categories": ["Arduino Projects", "Industrial Robotics"],
            "difficulty_level": "Advanced",
            "estimated_budget_pkr": 29000,
            "required_components": [{"name": "Arduino Mega", "quantity": "1x", "notes": "Gait MCU"}],
            "working_principle": "Alternating tripod gait coordinates 18 servos cleanly.",
            "image_url": uploaded_url,
            "team_name": "Admin Lab",
        },
    )
    assert proj_create.status_code == 201
    pid = proj_create.json()["id"]
    assert proj_create.json()["status"] == "Approved"

    proj_edit = client.put(
        f"/api/admin/projects/{pid}",
        headers=headers,
        json={
            "title": "Autonomous Hexapod Scout v2",
            "short_description": "Upgraded 6-legged crawler.",
            "description": "18-servo tripod gait autonomous hexapod with LiDAR.",
            "categories": ["ESP32 Projects", "Industrial Robotics"],
            "difficulty_level": "Advanced",
            "estimated_budget_pkr": 31000,
            "required_components": [{"name": "ESP32", "quantity": "1x", "notes": "Gait MCU"}],
            "working_principle": "Updated tripod gait with LiDAR avoidance.",
            "image_url": uploaded_url,
            "team_name": "Admin Lab",
        },
    )
    assert proj_edit.status_code == 200
    assert proj_edit.json()["title"] == "Autonomous Hexapod Scout v2"
    assert proj_edit.json()["estimated_budget_pkr"] == 31000

    assert client.delete(f"/api/admin/projects/{pid}", headers=headers).status_code == 204
    assert client.delete(f"/api/admin/categories/{cat_id}", headers=headers).status_code == 204

    # Clean up uploaded test file
    from pathlib import Path
    from backend.app.config import ASSETS_DIR
    uploaded_file = ASSETS_DIR / Path(uploaded_url.replace("/assets/", "", 1))
    if uploaded_file.exists():
        uploaded_file.unlink()


def test_gemini_chat_status_and_validation(client, monkeypatch):
    status_res = client.get("/api/chat/status")
    assert status_res.status_code == 200
    data = status_res.json()
    assert data["provider"] == "groq"
    assert data["model"] == "qwen/qwen3.8-27b"
    assert data["providers"]["gemini"]["model"] == "gemini-3.8-flash"
    assert data["projects_indexed"] >= 20
    assert data["products_indexed"] >= 30

    # Empty message rejected by FastAPI validation
    empty_res = client.post("/api/chat", json={"message": "   "})
    assert empty_res.status_code == 422

    # Missing GROQ_API_KEY returns clean 503 without crashing
    monkeypatch.setattr("backend.services.groq_service.get_groq_api_key", lambda: "")
    missing_groq = client.post("/api/chat", json={"message": "What is PWM?"})
    assert missing_groq.status_code == 503
    assert "GROQ_API_KEY" in missing_groq.json()["detail"]

    # Missing GEMINI_API_KEY when provider=gemini returns clean 503 without crashing
    monkeypatch.setattr("backend.services.gemini_service.get_gemini_api_key", lambda: "")
    missing_gem = client.post(
        "/api/chat", json={"message": "What is PWM?", "provider": "gemini"}
    )
    assert missing_gem.status_code == 503
    assert "GEMINI_API_KEY" in missing_gem.json()["detail"]


def test_cors_allows_vercel_and_local_origins(client):
    for origin in ("http://localhost:5173", "https://robomart-hub.vercel.app"):
        res = client.options(
            "/api/health",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "GET",
            },
        )
        assert res.status_code == 200
        assert res.headers.get("access-control-allow-origin") == origin
