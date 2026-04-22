from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import joinedload
from typing import Optional, List
from app.database import get_db
from app.models.user import User
from app.models.video import Video, VideoStatus
from app.models.channel import Channel 
from app.models.interaction import VideoLike, Subscription, Notification
from app.schemas.video import (
    VideoCreate, VideoResponse, 
    VideoDetailResponse, VideoListResponse
)
from app.services import video_service
from app.services.auth_service import get_current_user, get_current_user_optional
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/videos", tags=["Videos"])

@router.get("", response_model=VideoListResponse)
async def get_videos(
    skip: int = 0, 
    limit: int = 20, 
    category: Optional[str] = Query(None), # ✅ For Home Page Filters
    db: AsyncSession = Depends(get_db)
):
    """Home page videos with category filter"""
    videos = await video_service.get_videos(db, skip, limit, category)
    total = await video_service.count_videos(db)
    return VideoListResponse(
        videos=[VideoResponse.model_validate(v) for v in videos],
        total=total, page=skip // limit + 1, page_size=limit
    )

@router.get("/search", response_model=VideoListResponse)
async def search_videos(
    q: str = Query(..., min_length=1),
    skip: int = 0, limit: int = 20,
    db: AsyncSession = Depends(get_db)
):
    """Search functionality across titles and descriptions"""
    videos = await video_service.search_videos(db, q, skip, limit)
    return VideoListResponse(
        videos=[VideoResponse.model_validate(v) for v in videos],
        total=len(videos), page=1, page_size=limit
    )

@router.post("", response_model=VideoResponse, status_code=status.HTTP_201_CREATED)
async def create_video(
    data: VideoCreate, 
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Create video metadata before actual file upload"""
    result = await db.execute(select(Channel).where(Channel.owner_id == current_user.id))
    user_channel = result.scalar_one_or_none()
    
    if not user_channel:
        raise HTTPException(status_code=400, detail="Pehle apna channel banayein.")

    new_video = Video(
        title=data.title, 
        description=data.description, 
        visibility=data.visibility,
        tags=data.tags, 
        category=data.category, 
        uploader_id=current_user.id,
        channel_id=user_channel.id, 
        status=VideoStatus.UPLOADING
    )
    db.add(new_video)
    await db.commit()
    
    # ✅ Fix: Eager load relationships for the response schema
    stmt = (
        select(Video)
        .options(joinedload(Video.uploader), joinedload(Video.channel))
        .where(Video.id == new_video.id)
    )
    res = await db.execute(stmt)
    return res.scalar_one()

@router.post("/{video_id}/upload")
async def upload_video_file(
    video_id: str, 
    file: UploadFile = File(...), 
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Handle Cloudinary upload and trigger notifications"""
    video = await video_service.get_video_by_id(video_id, db)
    if not video or video.uploader_id != current_user.id:
        raise HTTPException(status_code=404, detail="Unauthorized video access.")
    
    try:
        contents = await file.read()
        res = await video_service.upload_video(contents, f"{video_id}_{file.filename}")
        
        video.cloudinary_public_id = res["public_id"]
        video.original_url = res["original_url"]
        video.thumbnail_url = res.get("thumbnail_url")
        video.status = VideoStatus.READY
        
        # ✅ AUTO-NOTIFICATION LOGIC
        # 1. Get all subscribers
        sub_query = await db.execute(
            select(Subscription.user_id).where(Subscription.channel_id == video.channel_id)
        )
        subscriber_ids = sub_query.scalars().all()

        # 2. Create notification records
        if subscriber_ids:
            new_notifications = [
                Notification(
                    user_id=sub_id,
                    title="Nayi Video Aayi! 🚀",
                    message=f"{video.channel.name} ne '{video.title}' upload kiya hai.",
                    link=f"/watch/{video.id}"
                ) for sub_id in subscriber_ids
            ]
            db.add_all(new_notifications)

        await db.commit()
        return {"message": "Success", "url": video.original_url}
        
    except Exception as e:
        await db.rollback()
        video.status = VideoStatus.FAILED
        await db.commit()
        logger.error(f"Upload Failure: {str(e)}")
        raise HTTPException(status_code=500, detail="Cloudinary upload fail ho gaya.")

@router.get("/{video_id}", response_model=VideoDetailResponse)
async def get_video(
    video_id: str, 
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """Get single video details with like/subscribe status for the viewer"""
    video = await video_service.get_video_by_id(video_id, db)
    if not video:
        raise HTTPException(status_code=404, detail="Video nahi mili.")
    
    is_liked = False
    is_subscribed = False 

    if current_user:
        # Check if current user liked this video
        like_check = await db.execute(
            select(VideoLike).where((VideoLike.video_id == video.id) & (VideoLike.user_id == current_user.id))
        )
        is_liked = like_check.scalar_one_or_none() is not None
        
        # Check if current user is subscribed to this channel
        sub_check = await db.execute(
            select(Subscription).where(
                (Subscription.channel_id == video.channel_id) & 
                (Subscription.user_id == current_user.id)
            )
        )
        is_subscribed = sub_check.scalar_one_or_none() is not None

    # Attach interactive flags to object
    video.is_liked = is_liked
    video.is_subscribed = is_subscribed 
    
    await video_service.increment_views(video_id, db)
    return video 

@router.delete("/{video_id}")
async def delete_video(
    video_id: str, 
    current_user: User = Depends(get_current_user), 
    db: AsyncSession = Depends(get_db)
):
    """Delete video from DB and Cloudinary"""
    video = await video_service.get_video_by_id(video_id, db)
    if not video or video.uploader_id != current_user.id:
        raise HTTPException(status_code=403, detail="Aap ye video delete nahi kar sakte.")
    
    if video.cloudinary_public_id:
        await video_service.delete_video_from_cloudinary(video.cloudinary_public_id)
    
    await db.delete(video)
    await db.commit()
    return {"message": "Video successfully deleted."}