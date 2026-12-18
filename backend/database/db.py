from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker
from backend.app.config import DATABASE_URL

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}

engine = create_engine(DATABASE_URL, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine, future=True)
Base = declarative_base()


def ensure_schema_updates(target_engine=engine):
    """Safely add new columns to existing SQLite tables without dropping existing data."""
    if not str(target_engine.url).startswith("sqlite"):
        return

    expected_columns = {
        "student_projects": {
            "slug": "VARCHAR(200) DEFAULT ''",
            "short_description": "TEXT DEFAULT ''",
            "categories": "JSON DEFAULT '[]'",
            "objectives": "JSON DEFAULT '[]'",
            "required_components": "JSON DEFAULT '[]'",
            "estimated_budget_pkr": "INTEGER DEFAULT 15000",
            "construction_steps": "JSON DEFAULT '[]'",
            "circuit_explanation": "TEXT DEFAULT ''",
            "circuit_connections": "JSON DEFAULT '[]'",
            "circuit_diagram_url": "VARCHAR(300) DEFAULT ''",
            "source_code": "TEXT DEFAULT ''",
            "code_language": "VARCHAR(40) DEFAULT 'Arduino C++'",
            "applications": "JSON DEFAULT '[]'",
            "advantages": "JSON DEFAULT '[]'",
            "limitations": "JSON DEFAULT '[]'",
            "popularity_score": "INTEGER DEFAULT 80",
            "favorites_count": "INTEGER DEFAULT 0",
        }
    }

    with target_engine.begin() as conn:
        for table_name, columns in expected_columns.items():
            rows = conn.execute(text(f"PRAGMA table_info({table_name})")).fetchall()
            existing = {row[1] for row in rows}
            if not existing:
                continue
            for col_name, col_def in columns.items():
                if col_name not in existing:
                    conn.execute(
                        text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}")
                    )


def get_db():
    """Yield a SQLAlchemy database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
