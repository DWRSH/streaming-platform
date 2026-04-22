from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from app.database import get_db
from app.models.channel import Channel
from app.models.video import Video
from app.models.user import User
from app.models.interaction import Subscription # ✅ interaction.py se model import
from app.schemas.channel import ChannelResponse, ChannelDetailResponse, ChannelUpdate
from app.schemas.video import VideoResponse
from app.services.auth_service import get_current_user
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/channels", tags=["Channels"])

@router.get("/", response_model=List[ChannelResponse])
async def get_channels(skip: int = Query(0, ge=0), limit: int = Query(20, ge=1, le=100), db: AsyncSession = Depends(get_db)):
    """Sare channels ki list fetch karna"""
    result = await db.execute(
        select(Channel)
        .order_by(Channel.subscriber_count.desc())
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()

@router.get("/{channel_id}", response_model=ChannelDetailResponse)
async def get_channel(channel_id: str, db: AsyncSession = Depends(get_db)):
    """Single channel details"""
    result = await db.execute(select(Channel).where(Channel.id == channel_id))
    channel = result.scalar_one_or_none()
    if not channel:
        raise HTTPException(status_code=404, detail="Channel nahi mila.")
    return channel

# ✅ TOGGLE SUBSCRIBE/UNSUBSCRIBE ROUTE
@router.post("/{channel_id}/subscribe")
async def toggle_subscribe(
    channel_id: str, 
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """
    Ek hi button se Subscribe aur Unsubscribe dono handle honge.
    """
    # 1. Check if channel exists
    chan_res = await db.execute(select(Channel).where(Channel.id == channel_id))
    channel = chan_res.scalar_one_or_none()
    if not channel:
        raise HTTPException(status_code=404, detail="Channel nahi mila.")

    # 2. Check if user is already subscribed
    sub_query = await db.execute(
        select(Subscription).where(
            (Subscription.user_id == current_user.id) & 
            (Subscription.channel_id == channel_id)
        )
    )
    existing_sub = sub_query.scalar_one_or_none()

    if existing_sub:
        # --- 🏃‍♂️ UN-SUBSCRIBE LOGIC ---
        await db.delete(existing_sub)
        # Subscriber count kam karo
        channel.subscriber_count = max(0, channel.subscriber_count - 1)
        await db.commit()
        return {
            "message": "Unsubscribed successfully", 
            "status": False, 
            "count": channel.subscriber_count
        }
    
    else:
        # --- 🚀 SUBSCRIBE LOGIC ---
        new_sub = Subscription(user_id=current_user.id, channel_id=channel_id)
        db.add(new_sub)
        # Subscriber count badhao
        channel.subscriber_count += 1
        await db.commit()
        return {
            "message": "Subscribed successfully", 
            "status": True, 
            "count": channel.subscriber_count
        }

@router.get("/subscriptions/me", response_model=List[ChannelResponse])
async def get_my_subscriptions(
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """User ne jinhe subscribe kiya hai unki list"""
    result = await db.execute(
        select(Channel)
        .join(Subscription, Subscription.channel_id == Channel.id)
        .where(Subscription.user_id == current_user.id)
    )
    return result.scalars().all()