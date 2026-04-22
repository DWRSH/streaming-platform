from pydantic import BaseModel, ConfigDict
from typing import List, Optional
from datetime import datetime
from uuid import UUID
from app.models.video import VideoStatus, VideoVisibility

# --- Nested Schemas for Uploader & Channel Info ---

class UserMinimalResponse(BaseModel):
    username: str
    avatar_url: Optional[str] = None
    model_config = ConfigDict(from_attributes=True)

class ChannelMinimalResponse(BaseModel):
    name: str
    handle: str
    avatar_url: Optional[str] = None
    subscriber_count: int = 0
    is_verified: bool = False
    model_config = ConfigDict(from_attributes=True)

# --- Video Schemas ---

class VideoBase(BaseModel):
    title: str
    description: Optional[str] = None
    visibility: Optional[VideoVisibility] = VideoVisibility.PUBLIC
    category: Optional[str] = "General"
    tags: Optional[List[str]] = []

class VideoCreate(VideoBase):
    pass

class VideoResponse(VideoBase):
    id: UUID
    uploader_id: UUID
    channel_id: Optional[UUID] = None 
    status: VideoStatus
    thumbnail_url: Optional[str] = None
    original_url: Optional[str] = None  # Hover preview ke liye
    views: int
    likes: int
    dislikes: int = 0 
    created_at: datetime
    
    # Nested data relationships
    uploader: Optional[UserMinimalResponse] = None
    channel: Optional[ChannelMinimalResponse] = None

    model_config = ConfigDict(from_attributes=True)

class VideoDetailResponse(VideoResponse):
    # ✅ Interaction persistence fields
    is_liked: bool = False 
    is_subscribed: bool = False  # ✅ Frontend isi se check karega button state
    duration: Optional[int] = None
    file_size: Optional[int] = None
    
    model_config = ConfigDict(from_attributes=True)

class VideoListResponse(BaseModel):
    videos: List[VideoResponse]
    total: int
    page: int
    page_size: int