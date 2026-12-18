from typing import List, Optional
from sqlalchemy.orm import Session

from backend.models.models import StudentProject
from backend.models.schemas import ProjectCreate
from backend.services.product_service import make_slug


def normalize_project_payload(payload: ProjectCreate) -> dict:
    """Normalize optional/structured project fields into a consistent DB-ready dict."""
    title = payload.title.strip()
    description = payload.description.strip()
    short_description = (payload.short_description or "").strip()
    if not short_description:
        short_description = description[:160].strip()

    req_components = list(payload.required_components or [])
    comp_used = [c.strip() for c in (payload.components_used or []) if c and c.strip()]
    if not comp_used and req_components:
        comp_used = [
            f"{c.get('quantity', '1x')} {c.get('name', '').strip()}".strip()
            for c in req_components
            if c.get("name")
        ]
    if not req_components and comp_used:
        req_components = [{"name": c, "quantity": "1x", "notes": ""} for c in comp_used]

    main_img = (payload.image_url or "/assets/images/project-custom.svg").strip()
    gallery = [img for img in (payload.gallery_images or []) if img]
    if main_img and main_img not in gallery:
        gallery = [main_img] + gallery

    categories = [c.strip() for c in (payload.categories or []) if c and c.strip()]
    if not categories:
        categories = ["Arduino Projects"]

    objectives = [o.strip() for o in (payload.objectives or []) if o and o.strip()]
    if not objectives:
        objectives = [
            f"Design and prototype a reliable {title} using modern embedded & robotics hardware.",
            "Integrate sensor feedback with deterministic or AI-assisted control logic.",
            "Validate system performance through structured laboratory bench testing.",
        ]

    return {
        "title": title,
        "slug": make_slug(title),
        "short_description": short_description,
        "description": description,
        "categories": categories,
        "objectives": objectives,
        "components_used": comp_used,
        "required_components": req_components,
        "estimated_budget_pkr": int(payload.estimated_budget_pkr or 15000),
        "working_principle": payload.working_principle.strip(),
        "construction_steps": list(payload.construction_steps or []),
        "circuit_explanation": (payload.circuit_explanation or "").strip(),
        "circuit_connections": list(payload.circuit_connections or []),
        "circuit_diagram_url": (payload.circuit_diagram_url or "").strip(),
        "source_code": payload.source_code or "",
        "code_language": (payload.code_language or "Arduino C++").strip(),
        "applications": [a.strip() for a in (payload.applications or []) if a and a.strip()],
        "advantages": [a.strip() for a in (payload.advantages or []) if a and a.strip()],
        "limitations": [l.strip() for l in (payload.limitations or []) if l and l.strip()],
        "ai_technology": (payload.ai_technology or "Sensor Fusion & Embedded Control").strip(),
        "difficulty_level": payload.difficulty_level or "Intermediate",
        "popularity_score": int(payload.popularity_score or 80),
        "team_name": (payload.team_name or "RoboMart Community Team").strip(),
        "university": (payload.university or "AI & Robotics Dept (Demo)").strip(),
        "members": [m.strip() for m in (payload.members or []) if m and m.strip()],
        "image_url": main_img,
        "gallery_images": gallery,
        "demo_video_url": (payload.demo_video_url or "").strip(),
    }


def create_project_record(
    db: Session,
    payload: ProjectCreate,
    default_status: str = "Pending",
    submitted_by: Optional[int] = None,
) -> StudentProject:
    data = normalize_project_payload(payload)
    project = StudentProject(
        **data,
        status=payload.status or default_status,
        submitted_by=submitted_by,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project


def get_related_projects(db: Session, project: StudentProject, limit: int = 4) -> List[StudentProject]:
    """Return related approved projects ranked by shared categories, difficulty, and budget proximity."""
    candidates = (
        db.query(StudentProject)
        .filter(StudentProject.id != project.id, StudentProject.status != "Rejected")
        .all()
    )
    target_cats = {c.lower() for c in (project.categories or [])}

    def score(cand: StudentProject) -> tuple:
        cand_cats = {c.lower() for c in (cand.categories or [])}
        overlap = len(target_cats & cand_cats)
        same_diff = 1 if (cand.difficulty_level or "").lower() == (project.difficulty_level or "").lower() else 0
        budget_diff = abs((cand.estimated_budget_pkr or 15000) - (project.estimated_budget_pkr or 15000))
        return (overlap, same_diff, cand.popularity_score or 0, -budget_diff)

    candidates.sort(key=score, reverse=True)
    return candidates[:limit]
