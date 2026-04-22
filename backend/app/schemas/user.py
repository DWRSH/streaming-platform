from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
import uuid

# ✅ 1. Channel ka chota schema banao (Subscriber count ke liye)
class ChannelMiniResponse(BaseModel):
    id: uuid.UUID
    name: str
    handle: str
    subscriber_count: int = 0

    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    full_name: Optional[str] = None

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

# ✅ 2. UserResponse mein channel add karo
class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    username: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    is_verified: bool = False
    created_at: datetime
    
    # 🔥 YE SABSE ZAROORI HAI: Iske bina frontend ko subscriber count nahi milega
    channel: Optional[ChannelMiniResponse] = None 

    class Config:
        from_attributes = True

class UserDetailResponse(UserResponse):
    is_active: bool
    is_admin: bool
    updated_at: datetime

class LoginResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    # UserResponse ab channel data ke saath aayega
    user: UserResponse

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class RefreshRequest(BaseModel):
    refresh_token: str