from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Any
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, description="Password must be at least 8 characters")
    name: str = Field(min_length=2, description="Name must be at least 2 characters")
    role: str = "user"

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    name: str
    role: str

class Token(BaseModel):
    access_token: str
    token_type: str

class QARequest(BaseModel):
    input_type: str = "story" # e.g. "story", "pr"
    content: str
    historical_data: Optional[str] = None

class TestCase(BaseModel):
    test_id: str
    category: str # "Functional", "Edge", "Negative"
    priority: str = "Medium" # "High", "Medium", "Low"
    description: str
    steps: List[str]
    expected_result: str

class QAResponse(BaseModel):
    risk_score: int # 0 to 100
    priority: str = "Medium"
    impacted_modules: List[str]
    recommendations: List[str]
    ai_explanation: str = ""
    explanation: str = ""
    bug_predictions: List[str]
    test_cases: List[TestCase]
    edge_cases: List[TestCase] = []
    negative_cases: List[TestCase] = []

class TestRun(BaseModel):
    id: Optional[str] = Field(alias="_id", default=None)
    user_id: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    user_story: str = ""
    code_changes: str = ""
    risk_score: int
    priority: str = "Medium"
    test_cases: List[Any]
    edge_cases: List[Any] = []
    negative_cases: List[Any] = []
    recommendations: List[str]
    impacted_modules: List[str] = []
    ai_explanation: str
    bug_predictions: List[str] = []

class PRFetchRequest(BaseModel):
    url: str

class PRFetchResponse(BaseModel):
    title: str
    diff: str

class ChatRequest(BaseModel):
    message: str
    context: dict

class ChatResponse(BaseModel):
    reply: str

class SimulateRequest(BaseModel):
    test_cases: List[TestCase]
    risk_score: int

class SimulateResponse(BaseModel):
    success_rate: float
    passed: int
    failed: int
    failed_tests: List[str]
