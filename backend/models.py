from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class UserInDB(UserBase):
    hashed_password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class PredictionModel(BaseModel):
    input_type: str  # "image" or "audio"
    prediction: str
    confidence: float
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    advice: Optional[str] = None
    
class PredictionResponse(PredictionModel):
    id: str
    user_id: str
