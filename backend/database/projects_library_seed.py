from sqlalchemy.orm import Session

from backend.database.projects_data_part1 import PROJECTS_PART_1
from backend.database.projects_data_part2 import PROJECTS_PART_2
from backend.models.models import Category, StudentProject
from backend.services.product_service import make_slug

PROJECT_CATEGORIES = [
    {
        "name": "Arduino Projects",
        "slug": "arduino-projects",
        "section": "projects",
        "description": "ATmega328P / Mega2560 microcontroller builds for sensors, PID motion, and autonomous rovers.",
    },
    {
        "name": "ESP32 Projects",
        "slug": "esp32-projects",
        "section": "projects",
        "description": "Dual-core Wi-Fi/BLE robotics, ESP32-CAM vision streaming, and telemetry controllers.",
    },
    {
        "name": "AI & Machine Learning",
        "slug": "ai-machine-learning",
        "section": "projects",
        "description": "Edge neural networks, intelligent path planning, and adaptive classification systems.",
    },
    {
        "name": "Industrial Robotics",
        "slug": "industrial-robotics",
        "section": "projects",
        "description": "Manipulator arms, AGVs, automated sorting cells, and vertical inspection crawlers.",
    },
    {
        "name": "IoT Projects",
        "slug": "iot-projects",
        "section": "projects",
        "description": "Connected smart-home, agriculture, parking, and telemetry robotics platforms.",
    },
    {
        "name": "Computer Vision",
        "slug": "computer-vision",
        "section": "projects",
        "description": "OpenCV, YOLO, QR, and facial recognition visual perception robotics systems.",
    },
]

ALL_LIBRARY_PROJECTS = PROJECTS_PART_1 + PROJECTS_PART_2


def ensure_projects_library_seeded(db: Session) -> None:
    """Idempotently seed project categories and all 20 robotics library projects."""
    existing_cat_slugs = {
        c.slug
        for c in db.query(Category).filter(Category.section == "projects").all()
    }
    for cat in PROJECT_CATEGORIES:
        if cat["slug"] not in existing_cat_slugs:
            # Guard against name collision across sections just in case
            if not db.query(Category).filter(Category.name == cat["name"]).first():
                db.add(Category(**cat))
    db.flush()

    existing_projects = {
        (p.title or "").strip().lower(): p for p in db.query(StudentProject).all()
    }

    for item in ALL_LIBRARY_PROJECTS:
        req_comps = item.get("required_components", [])
        comp_used = item.get("components_used") or [
            f"{c.get('quantity', '1x')} {c.get('name', '')}".strip()
            for c in req_comps
        ]
        slug = make_slug(item["title"])
        key = item["title"].strip().lower()
        existing = existing_projects.get(key)

        fields = {
            "title": item["title"],
            "slug": slug,
            "short_description": item["short_description"],
            "description": item["description"],
            "categories": item["categories"],
            "objectives": item["objectives"],
            "components_used": comp_used,
            "required_components": req_comps,
            "estimated_budget_pkr": item["estimated_budget_pkr"],
            "working_principle": item["working_principle"],
            "construction_steps": item["construction_steps"],
            "circuit_explanation": item["circuit_explanation"],
            "circuit_connections": item["circuit_connections"],
            "circuit_diagram_url": item.get("circuit_diagram_url", ""),
            "source_code": item["source_code"],
            "code_language": item["code_language"],
            "applications": item["applications"],
            "advantages": item["advantages"],
            "limitations": item["limitations"],
            "ai_technology": item["ai_technology"],
            "difficulty_level": item["difficulty_level"],
            "popularity_score": item["popularity_score"],
            "favorites_count": item["favorites_count"],
            "team_name": item["team_name"],
            "university": item["university"],
            "members": item["members"],
            "image_url": item["image_url"],
            "gallery_images": item["gallery_images"],
            "demo_video_url": item.get("demo_video_url", ""),
            "status": "Approved",
        }

        if existing:
            # Upgrade legacy v1 project records while preserving user-modified status if already set
            if not existing.objectives or not existing.source_code:
                for k, v in fields.items():
                    if k != "status":
                        setattr(existing, k, v)
        else:
            db.add(StudentProject(**fields))

    # Also enrich legacy "Object Detection Robot" if present so no project lacks rich details
    obj_det = existing_projects.get("object detection robot")
    if obj_det and (not obj_det.objectives or not obj_det.source_code):
        obj_det.slug = "object-detection-robot"
        obj_det.short_description = (
            "Edge-AI autonomous rover running real-time MobileNet/YOLO object recognition to track targets and avoid hazards."
        )
        obj_det.categories = ["AI & Machine Learning", "Computer Vision", "Arduino Projects"]
        obj_det.estimated_budget_pkr = 28500
        obj_det.popularity_score = 92
        obj_det.favorites_count = obj_det.favorites_count or 31
        obj_det.objectives = [
            "Run real-time edge neural object detection on Raspberry Pi 4.",
            "Translate bounding-box horizontal offset into proportional steering commands.",
            "Combine vision tracking with ultrasonic collision safety.",
        ]
        obj_det.required_components = [
            {"name": "Raspberry Pi 4 (4GB)", "quantity": "1x", "notes": "Edge neural vision"},
            {"name": "Pi Camera / USB Webcam", "quantity": "1x", "notes": "Video stream input"},
            {"name": "Arduino Uno R3 + L298N", "quantity": "1x", "notes": "Motor PWM execution"},
            {"name": "HC-SR04 + 4WD Chassis", "quantity": "1x", "notes": "Sonar guard & drive"},
        ]
        obj_det.construction_steps = [
            {"step": 1, "title": "Mount Vision Mast & 4WD Base", "description": "Secure Pi 4 and camera on the upper deck above the Arduino motor controller."},
            {"step": 2, "title": "Deploy OpenCV DNN / YOLOv8-Nano", "description": "Load quantized weights and verify frame detection latency under 90ms."},
            {"step": 3, "title": "Connect Serial Steering Bridge", "description": "Stream steering error commands over USB UART to the Arduino."},
        ]
        obj_det.circuit_explanation = "Raspberry Pi communicates target offset over USB Serial to Arduino Uno, which drives the L298N H-bridge while reading HC-SR04 sonar."
        obj_det.circuit_connections = [
            {"source": "Raspberry Pi USB", "target": "Arduino Serial", "pin": "115200 Baud", "purpose": "Send target steering vector"},
            {"source": "L298N Driver", "target": "Arduino D4-D9", "pin": "PWM + Dir", "purpose": "Steer rover toward target"},
        ]
        obj_det.code_language = "Python"
        obj_det.source_code = (
            "import cv2\n"
            "# Real-time object tracking loop (YOLOv8 / OpenCV DNN)\n"
            "cap = cv2.VideoCapture(0)\n"
            "while True:\n"
            "    ok, frame = cap.read()\n"
            "    if not ok: break\n"
            "    # Compute bbox center_x error relative to frame width // 2\n"
            "    cv2.imshow('Object Detection Rover', frame)\n"
            "    if cv2.waitKey(1) & 0xFF == ord('q'): break\n"
            "cap.release()\n"
        )
        obj_det.applications = [
            "Autonomous target-tracking security & inspection rovers",
            "Smart warehouse inventory item localization",
            "Edge computer-vision robotics research",
        ]
        obj_det.advantages = [
            "Semantic target awareness beyond simple distance sensors",
            "Clean separation of AI compute and motor control",
        ]
        obj_det.limitations = [
            "Higher power draw from Raspberry Pi 4 under continuous inference",
            "Performance drops in severe motion blur or darkness",
        ]

    # Also enrich legacy "Smart Surveillance Robot" if present
    smart_surv = existing_projects.get("smart surveillance robot")
    if smart_surv and (not smart_surv.objectives or not smart_surv.source_code):
        ai_surv = next(
            (p for p in ALL_LIBRARY_PROJECTS if p["title"] == "AI Surveillance Robot"),
            None,
        )
        if ai_surv:
            smart_surv.slug = "smart-surveillance-robot"
            smart_surv.short_description = ai_surv["short_description"]
            smart_surv.categories = ai_surv["categories"]
            smart_surv.objectives = ai_surv["objectives"]
            smart_surv.required_components = ai_surv["required_components"]
            smart_surv.estimated_budget_pkr = ai_surv["estimated_budget_pkr"]
            smart_surv.construction_steps = ai_surv["construction_steps"]
            smart_surv.circuit_explanation = ai_surv["circuit_explanation"]
            smart_surv.circuit_connections = ai_surv["circuit_connections"]
            smart_surv.source_code = ai_surv["source_code"]
            smart_surv.code_language = ai_surv["code_language"]
            smart_surv.applications = ai_surv["applications"]
            smart_surv.advantages = ai_surv["advantages"]
            smart_surv.limitations = ai_surv["limitations"]
            smart_surv.popularity_score = 89

    db.commit()
