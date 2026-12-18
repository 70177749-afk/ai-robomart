from datetime import datetime, timezone
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from backend.database.db import Base


def utcnow():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), unique=True, index=True, nullable=False)
    password_hash = Column(String(256), nullable=False)
    role = Column(String(20), default="student", nullable=False)  # 'student' or 'admin'
    university = Column(String(160), default="University Demo Student")
    experience_level = Column(String(30), default="Beginner")
    created_at = Column(DateTime(timezone=True), default=utcnow)

    cart_items = relationship("CartItem", back_populates="user", cascade="all, delete-orphan")
    inquiries = relationship("Inquiry", back_populates="user")


class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(120), nullable=False, unique=True, index=True)
    section = Column(String(30), nullable=False, default="robotics")  # 'robotics' or 'components'
    description = Column(Text, default="")

    products = relationship("Product", back_populates="category")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(160), nullable=False, index=True)
    slug = Column(String(180), unique=True, index=True, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)
    product_type = Column(String(30), nullable=False, default="robot")  # 'robot' or 'component'
    price_pkr = Column(Integer, nullable=False)
    discount_percent = Column(Integer, default=0)
    stock_count = Column(Integer, default=12)
    short_description = Column(Text, nullable=False)
    description = Column(Text, nullable=False)
    availability = Column(String(50), default="Demo In Stock")
    difficulty_level = Column(String(30), default="Intermediate")
    microcontroller = Column(String(120), default="Arduino Uno / ESP32")
    motors = Column(String(160), default="Standard DC / Servo")
    sensors = Column(String(200), default="Ultrasonic / IR")
    power_requirements = Column(String(120), default="7.4V - 12V LiPo")
    features = Column(JSON, default=list)
    applications = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    image_url = Column(String(300), default="/assets/images/robot-obstacle-1.jpg")
    gallery_images = Column(JSON, default=list)
    rating = Column(Float, default=4.7)
    review_count = Column(Integer, default=14)
    is_featured = Column(Boolean, default=False)
    is_bestseller = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    category = relationship("Category", back_populates="products")


class StudentProject(Base):
    __tablename__ = "student_projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(180), nullable=False)
    slug = Column(String(200), index=True, default="")
    short_description = Column(Text, default="")
    description = Column(Text, nullable=False)
    categories = Column(JSON, default=list)
    objectives = Column(JSON, default=list)
    components_used = Column(JSON, default=list)
    required_components = Column(JSON, default=list)
    estimated_budget_pkr = Column(Integer, default=15000)
    working_principle = Column(Text, nullable=False)
    construction_steps = Column(JSON, default=list)
    circuit_explanation = Column(Text, default="")
    circuit_connections = Column(JSON, default=list)
    circuit_diagram_url = Column(String(300), default="")
    source_code = Column(Text, default="")
    code_language = Column(String(40), default="Arduino C++")
    applications = Column(JSON, default=list)
    advantages = Column(JSON, default=list)
    limitations = Column(JSON, default=list)
    ai_technology = Column(String(220), default="PID Control & Sensor Fusion")
    difficulty_level = Column(String(30), default="Intermediate")
    popularity_score = Column(Integer, default=80)
    favorites_count = Column(Integer, default=0)
    team_name = Column(String(120), nullable=False)
    university = Column(String(160), default="AI & Robotics Dept (Demo)")
    members = Column(JSON, default=list)
    image_url = Column(String(300), default="/assets/images/project-custom.svg")
    gallery_images = Column(JSON, default=list)
    demo_video_url = Column(String(300), default="")
    status = Column(String(30), default="Approved")  # Pending, Approved, Rejected
    submitted_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class CartItem(Base):
    __tablename__ = "cart_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="cart_items")
    product = relationship("Product")


class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    contact_name = Column(String(120), nullable=False)
    contact_email = Column(String(160), nullable=False)
    contact_phone = Column(String(40), default="")
    message = Column(Text, nullable=False)
    items = Column(JSON, default=list)
    total_pkr = Column(Integer, default=0)
    status = Column(String(30), default="Pending")  # Pending, Reviewed, Responded
    created_at = Column(DateTime(timezone=True), default=utcnow)

    user = relationship("User", back_populates="inquiries")


class RecommendationLog(Base):
    __tablename__ = "recommendation_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    budget_pkr = Column(Integer, nullable=False)
    project_type = Column(String(120), nullable=False)
    required_functionality = Column(Text, nullable=False)
    experience_level = Column(String(30), nullable=False)
    preferred_components = Column(JSON, default=list)
    top_product_ids = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utcnow)


class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(160), unique=True, index=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
