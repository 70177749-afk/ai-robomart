from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.config import ASSETS_DIR, CORS_ORIGINS, CORS_ORIGIN_REGEX
from backend.database.db import Base, SessionLocal, engine, ensure_schema_updates
from backend.database.seed import seed_database
from backend.routes import (
    admin,
    auth,
    cart,
    categories,
    chat,
    inquiries,
    newsletter,
    products,
    projects,
    recommendations,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    ensure_schema_updates(engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="RoboMart – AI & Robotics Hub API",
    description="Backend API for RoboMart marketplace, student projects, and scikit-learn AI Robot Finder.",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_origin_regex=CORS_ORIGIN_REGEX,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ASSETS_DIR.mkdir(parents=True, exist_ok=True)
(ASSETS_DIR / "uploads").mkdir(parents=True, exist_ok=True)
app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")

app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(products.router)
app.include_router(projects.router)
app.include_router(cart.router)
app.include_router(inquiries.router)
app.include_router(recommendations.router)
app.include_router(chat.router)
app.include_router(newsletter.router)
app.include_router(admin.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "RoboMart AI & Robotics Hub v2"}
