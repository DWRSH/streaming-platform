from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload # ✅ Relationship loading ke liye zaroori hai
from pydantic import BaseModel, EmailStr
from typing import Optional
import cloudinary.uploader

from app.database import get_db
from app.models.user import User
from app.models.channel import Channel
from app.services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_token,
    get_current_user,
)
from app.schemas.user import (
    UserCreate,
    UserResponse,
    LoginResponse,
    RefreshRequest,
    TokenResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Validation schema for profile updates
class UserUpdate(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = ""

@router.post("/register", status_code=status.HTTP_201_CREATED, response_model=UserResponse)
async def register(data: UserCreate, db: AsyncSession = Depends(get_db)):
    """Register a new user and create a default channel"""
    
    # Check if email exists
    result = await db.execute(select(User).where(User.email == data.email))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Email already registered")

    # Check if username exists
    result = await db.execute(select(User).where(User.username == data.username))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Username already taken")

    # Create user
    user = User(
        email=data.email,
        username=data.username,
        hashed_password=hash_password(data.password),
        full_name=data.full_name,
    )
    db.add(user)
    await db.flush()

    # Create default channel for the new user
    channel = Channel(
        name=data.full_name or data.username,
        handle=data.username,
        owner_id=user.id,
    )
    db.add(channel)
    await db.commit()
    
    # ✅ Load channel back for the response
    res = await db.execute(
        select(User).options(joinedload(User.channel)).where(User.id == user.id)
    )
    return res.scalar_one()

@router.post("/login", response_model=LoginResponse)
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: AsyncSession = Depends(get_db)
):
    """Login user and return access/refresh tokens with channel data"""
    
    # ✅ FIX: User ke saath uska channel aur subscriber count load karo
    result = await db.execute(
        select(User)
        .options(joinedload(User.channel)) # 👈 Important
        .where(
            (User.email == form_data.username) |
            (User.username == form_data.username)
        )
    )
    user = result.scalar_one_or_none()

    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is deactivated")

    # Create tokens
    access_token = create_access_token({"sub": str(user.id)})
    refresh_token = create_refresh_token({"sub": str(user.id)})

    return LoginResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
async def get_me(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current authenticated user info with channel data."""
    # ✅ FIX: current_user (token se aaya) ke relationships loaded nahi hote. 
    # Humein database se taaza data with joinedload mangwana padega.
    result = await db.execute(
        select(User)
        .options(joinedload(User.channel))
        .where(User.id == current_user.id)
    )
    return result.scalar_one()

@router.put("/me", response_model=UserResponse)
async def update_me(
    data: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update profile and return updated user with channel info"""
    
    if data.username != current_user.username:
        result = await db.execute(select(User).where(User.username == data.username))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Username already taken")

    if data.email != current_user.email:
        result = await db.execute(select(User).where(User.email == data.email))
        if result.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Email already registered")

    current_user.username = data.username
    current_user.email = data.email
    current_user.full_name = data.full_name

    try:
        await db.commit()
        # ✅ Load updated user with channel
        res = await db.execute(
            select(User).options(joinedload(User.channel)).where(User.id == current_user.id)
        )
        return res.scalar_one()
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to update profile")

@router.post("/avatar", response_model=UserResponse)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Upload avatar and return user with channel info"""
    try:
        contents = await file.read()
        response = cloudinary.uploader.upload(
            contents,
            folder="streamx_avatars",
            transformation=[
                {"width": 400, "height": 400, "crop": "fill", "gravity": "face"}
            ]
        )
        
        current_user.avatar_url = response.get("secure_url")
        await db.commit()
        
        # ✅ Load back with channel
        res = await db.execute(
            select(User).options(joinedload(User.channel)).where(User.id == current_user.id)
        )
        return res.scalar_one()
    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail="Failed to upload avatar.")

# ... baaki routes same rahengi