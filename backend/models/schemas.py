from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


# --- Auth & User ---
class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=160)
    password: str = Field(..., min_length=6, max_length=128)
    university: Optional[str] = "University Demo Student"
    experience_level: Optional[str] = "Beginner"


class UserLogin(BaseModel):
    email: str
    password: str


class UserUpdate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    university: Optional[str] = ""
    experience_level: Optional[str] = "Beginner"


class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: str
    university: str
    experience_level: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserRoleUpdate(BaseModel):
    role: str = Field(..., pattern="^(student|admin)$")


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# --- Categories ---
class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    slug: str = Field(..., min_length=2, max_length=120)
    section: str = Field(default="robotics")
    description: str = ""


class CategoryOut(BaseModel):
    id: int
    name: str
    slug: str
    section: str
    description: str

    model_config = {"from_attributes": True}


# --- Products ---
class ProductCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=160)
    category_id: int
    product_type: str = "robot"
    price_pkr: int = Field(..., ge=1)
    discount_percent: int = Field(default=0, ge=0, le=80)
    stock_count: int = Field(default=12, ge=0, le=1000)
    short_description: str = Field(..., min_length=5)
    description: str = Field(..., min_length=5)
    availability: str = "Demo In Stock"
    difficulty_level: str = "Intermediate"
    microcontroller: str = ""
    motors: str = ""
    sensors: str = ""
    power_requirements: str = ""
    features: List[str] = Field(default_factory=list)
    applications: List[str] = Field(default_factory=list)
    tags: List[str] = Field(default_factory=list)
    image_url: str = "/assets/images/robot-obstacle-1.jpg"
    gallery_images: List[str] = Field(default_factory=list)
    is_featured: bool = False
    is_bestseller: bool = False


class ProductUpdate(ProductCreate):
    pass


class ProductOut(BaseModel):
    id: int
    name: str
    slug: str
    category_id: int
    category_name: str = ""
    category_slug: str = ""
    product_type: str
    price_pkr: int
    discount_percent: int = 0
    discounted_price_pkr: int = 0
    stock_count: int = 12
    short_description: str
    description: str
    availability: str
    difficulty_level: str
    microcontroller: str
    motors: str
    sensors: str
    power_requirements: str
    features: List[str]
    applications: List[str] = Field(default_factory=list)
    tags: List[str]
    image_url: str
    gallery_images: List[str] = Field(default_factory=list)
    rating: float
    review_count: int
    is_featured: bool
    is_bestseller: bool = False

    model_config = {"from_attributes": True}


# --- Student Projects ---
class ComponentRequirement(BaseModel):
    name: str
    quantity: str = "1x"
    notes: str = ""


class ConstructionStep(BaseModel):
    step: int
    title: str
    description: str


class CircuitConnection(BaseModel):
    source: str
    target: str
    pin: str = ""
    purpose: str = ""


class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=180)
    short_description: str = ""
    description: str = Field(..., min_length=10)
    categories: List[str] = Field(default_factory=list)
    objectives: List[str] = Field(default_factory=list)
    components_used: List[str] = Field(default_factory=list)
    required_components: List[dict] = Field(default_factory=list)
    estimated_budget_pkr: int = Field(default=15000, ge=500, le=5000000)
    working_principle: str = Field(..., min_length=10)
    construction_steps: List[dict] = Field(default_factory=list)
    circuit_explanation: str = ""
    circuit_connections: List[dict] = Field(default_factory=list)
    circuit_diagram_url: str = ""
    source_code: str = ""
    code_language: str = "Arduino C++"
    applications: List[str] = Field(default_factory=list)
    advantages: List[str] = Field(default_factory=list)
    limitations: List[str] = Field(default_factory=list)
    ai_technology: str = "Sensor Fusion & Embedded Control"
    difficulty_level: str = "Intermediate"
    popularity_score: int = Field(default=80, ge=0, le=100)
    team_name: str = Field(default="RoboMart Community Team", min_length=2, max_length=120)
    university: str = "AI & Robotics Dept (Demo)"
    members: List[str] = Field(default_factory=list)
    image_url: str = "/assets/images/project-custom.svg"
    gallery_images: List[str] = Field(default_factory=list)
    demo_video_url: str = ""
    status: Optional[str] = None


class ProjectUpdate(ProjectCreate):
    pass


class ProjectStatusUpdate(BaseModel):
    status: str


class ProjectFavoriteToggle(BaseModel):
    favorited: bool = True


class ProjectImageUpload(BaseModel):
    filename: str = Field(..., min_length=1, max_length=200)
    data_url: str = Field(..., min_length=20)


class ProjectOut(BaseModel):
    id: int
    title: str
    slug: str = ""
    short_description: str = ""
    description: str
    categories: List[str] = Field(default_factory=list)
    objectives: List[str] = Field(default_factory=list)
    components_used: List[str] = Field(default_factory=list)
    required_components: List[dict] = Field(default_factory=list)
    estimated_budget_pkr: int = 15000
    working_principle: str
    construction_steps: List[dict] = Field(default_factory=list)
    circuit_explanation: str = ""
    circuit_connections: List[dict] = Field(default_factory=list)
    circuit_diagram_url: str = ""
    source_code: str = ""
    code_language: str = "Arduino C++"
    applications: List[str] = Field(default_factory=list)
    advantages: List[str] = Field(default_factory=list)
    limitations: List[str] = Field(default_factory=list)
    ai_technology: str = "Sensor Fusion & Embedded Control"
    difficulty_level: str
    popularity_score: int = 80
    favorites_count: int = 0
    team_name: str
    university: str
    members: List[str]
    image_url: str
    gallery_images: List[str] = Field(default_factory=list)
    demo_video_url: str = ""
    status: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# --- Cart ---
class CartAdd(BaseModel):
    product_id: int
    quantity: int = Field(default=1, ge=1, le=50)


class CartUpdate(BaseModel):
    quantity: int = Field(..., ge=1, le=50)


class CartItemOut(BaseModel):
    id: int
    quantity: int
    product: ProductOut


class CartResponse(BaseModel):
    items: List[CartItemOut]
    total_pkr: int


# --- Inquiries ---
class InquiryItemIn(BaseModel):
    product_id: Optional[int] = None
    product_name: str
    quantity: int = 1
    price_pkr: int = 0


class InquiryCreate(BaseModel):
    contact_name: str = Field(..., min_length=2, max_length=120)
    contact_email: str = Field(..., min_length=5, max_length=160)
    contact_phone: str = ""
    message: str = Field(..., min_length=3)
    items: List[InquiryItemIn] = Field(default_factory=list)
    total_pkr: int = 0


class InquiryStatusUpdate(BaseModel):
    status: str


class InquiryOut(BaseModel):
    id: int
    contact_name: str
    contact_email: str
    contact_phone: str
    message: str
    items: List[dict]
    total_pkr: int
    status: str
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


# --- AI Robot Finder / Recommendations ---
class RecommendationRequest(BaseModel):
    budget_pkr: int = Field(..., ge=500, le=5000000)
    project_type: Optional[str] = None
    project_purpose: Optional[str] = None
    robot_type: Optional[str] = None
    required_functionality: Optional[str] = None
    required_features: List[str] = Field(default_factory=list)
    experience_level: str = Field(default="Intermediate")
    preferred_components: List[str] = Field(default_factory=list)

    def resolved_purpose(self) -> str:
        return (self.project_purpose or self.project_type or "Autonomous Robotics").strip()

    def resolved_robot_type(self) -> str:
        return (self.robot_type or self.project_type or "").strip()

    def resolved_features(self) -> List[str]:
        combined = list(self.required_features or []) + list(self.preferred_components or [])
        return [x.strip() for x in combined if x and x.strip()]

    def resolved_functionality_text(self) -> str:
        parts = []
        if self.required_functionality:
            parts.append(self.required_functionality.strip())
        if self.required_features:
            parts.extend(self.required_features)
        if self.project_purpose:
            parts.append(self.project_purpose.strip())
        if self.robot_type:
            parts.append(self.robot_type.strip())
        return ", ".join(p for p in parts if p) or "Autonomous Navigation"


class ScoreBreakdown(BaseModel):
    tfidf_similarity: float
    budget_fit: float
    project_type_match: float
    component_match: float
    experience_match: float


class RecommendedProductOut(BaseModel):
    product: ProductOut
    total_score: float
    score_breakdown: ScoreBreakdown
    explanations: List[str]


class RecommendationResponse(BaseModel):
    query_summary: dict
    total_candidates_evaluated: int
    within_budget_count: int
    budget_note: Optional[str] = None
    recommendations: List[RecommendedProductOut]


# --- Newsletter ---
class NewsletterSubscribe(BaseModel):
    email: str = Field(..., min_length=5, max_length=160)


class NewsletterOut(BaseModel):
    message: str
    email: str
    total_subscribers: int


# --- Gemini AI Chat ---
class ChatHistoryItem(BaseModel):
    role: str = Field(..., pattern="^(user|assistant|model)$")
    content: str = Field(..., min_length=1, max_length=12000)


class GeminiChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=8000)
    history: List[ChatHistoryItem] = Field(default_factory=list)
    previous_interaction_id: Optional[str] = None
    provider: Optional[str] = Field(default=None, pattern="^(groq|gemini)$")


class ChatRecommendedProject(BaseModel):
    id: int
    title: str
    difficulty_level: str
    estimated_budget_pkr: int
    image_url: str
    categories: List[str] = Field(default_factory=list)


class ChatRecommendedProduct(BaseModel):
    id: int
    name: str
    product_type: str
    category_name: str = ""
    price_pkr: int
    image_url: str
    availability: str


class GeminiChatResponse(BaseModel):
    reply: str
    interaction_id: Optional[str] = None
    provider: str = "groq"
    model: str
    usage: Optional[dict] = None
    recommended_projects: List[ChatRecommendedProject] = Field(default_factory=list)
    recommended_products: List[ChatRecommendedProduct] = Field(default_factory=list)
