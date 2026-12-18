from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from backend.database.db import get_db
from backend.models.models import StudentProject, User
from backend.models.schemas import ProjectCreate, ProjectFavoriteToggle, ProjectOut
from backend.services.auth_service import get_optional_user
from backend.services.product_service import make_slug
from backend.services.project_service import create_project_record, get_related_projects

router = APIRouter(prefix="/api/projects", tags=["Student Projects"])


@router.get("", response_model=List[ProjectOut])
def list_projects(
    difficulty: Optional[str] = None,
    category: Optional[str] = None,
    min_budget: Optional[int] = Query(default=None, ge=0),
    max_budget: Optional[int] = Query(default=None, ge=0),
    sort: str = Query(default="popularity"),
    q: Optional[str] = None,
    limit: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
):
    query = db.query(StudentProject).filter(StudentProject.status != "Rejected")

    if difficulty:
        query = query.filter(StudentProject.difficulty_level.ilike(difficulty.strip()))

    if min_budget is not None:
        query = query.filter(StudentProject.estimated_budget_pkr >= min_budget)

    if max_budget is not None:
        query = query.filter(StudentProject.estimated_budget_pkr <= max_budget)

    projects = query.all()

    if category:
        cat_needle = category.strip().lower()
        cat_slug = make_slug(category)
        projects = [
            p
            for p in projects
            if any(
                c.lower() == cat_needle or make_slug(c) == cat_slug
                for c in (p.categories or [])
            )
        ]

    if q:
        needle = q.strip().lower()
        projects = [
            p
            for p in projects
            if needle in (p.title or "").lower()
            or needle in (p.short_description or "").lower()
            or needle in (p.description or "").lower()
            or needle in (p.working_principle or "").lower()
            or needle in (p.ai_technology or "").lower()
            or needle in (p.team_name or "").lower()
            or any(needle in str(c).lower() for c in (p.components_used or []))
            or any(needle in str(cat).lower() for cat in (p.categories or []))
        ]

    if sort == "cost_asc":
        projects.sort(key=lambda p: (p.estimated_budget_pkr or 0, p.id))
    elif sort == "cost_desc":
        projects.sort(key=lambda p: (-(p.estimated_budget_pkr or 0), p.id))
    elif sort == "newest":
        projects.sort(key=lambda p: -p.id)
    else:  # popularity (default)
        projects.sort(
            key=lambda p: (-(p.popularity_score or 0), -(p.favorites_count or 0), p.id)
        )

    return projects[:limit]


@router.get("/{project_id}", response_model=ProjectOut)
def get_project(project_id: int, db: Session = Depends(get_db)):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Student project not found")
    return proj


@router.get("/{project_id}/related", response_model=List[ProjectOut])
def related_projects(
    project_id: int,
    limit: int = Query(default=3, ge=1, le=8),
    db: Session = Depends(get_db),
):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Student project not found")
    return get_related_projects(db, proj, limit=limit)


@router.post("/{project_id}/favorite", response_model=ProjectOut)
def toggle_project_favorite(
    project_id: int,
    payload: ProjectFavoriteToggle,
    db: Session = Depends(get_db),
):
    proj = db.query(StudentProject).filter(StudentProject.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Student project not found")
    current_favs = proj.favorites_count or 0
    proj.favorites_count = current_favs + 1 if payload.favorited else max(0, current_favs - 1)
    db.commit()
    db.refresh(proj)
    return proj


@router.post("", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def submit_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    if not payload.components_used and not payload.required_components:
        raise HTTPException(
            status_code=422, detail="At least one required component must be provided."
        )
    return create_project_record(
        db,
        payload,
        default_status="Pending",
        submitted_by=current_user.id if current_user else None,
    )
