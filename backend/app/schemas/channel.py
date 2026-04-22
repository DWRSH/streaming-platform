from pydantic import BaseModel
from typing import Optional
from datetime import datetime
import uuid


class ChannelCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ChannelUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    banner_url: Optional[str] = None
    avatar_url: Optional[str] = None


class ChannelResponse(BaseModel):
    id: uuid.UUID
    name: str
    handle: str
    description: Optional[str] = None
    banner_url: Optional[str] = None
    avatar_url: Optional[str] = None
    subscriber_count: int
    video_count: int
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


class ChannelDetailResponse(ChannelResponse):
    owner_id: uuid.UUID
    updated_at: datetime


class ChannelWithVideosResponse(ChannelResponse):
    videos: list = []


class SubscriptionResponse(BaseModel):
    id: uuid.UUID
    subscriber_id: uuid.UUID
    channel_id: uuid.UUID
    created_at: datetime

    class Config:
        from_attributes = True
