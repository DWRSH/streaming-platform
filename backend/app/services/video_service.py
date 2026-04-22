import cloudinary.uploader
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_
from sqlalchemy.orm import joinedload
from app.models.video import Video
import logging

logger = logging.getLogger(__name__)

async def get_videos(db: AsyncSession, skip: int = 0, limit: int = 20, category: str = None):
    """
    Home page ke liye sari videos fetch karna.
    Category filter aur Relationship loading integrated hai.
    """
    query = (
        select(Video)
        .options(
            joinedload(Video.uploader), 
            joinedload(Video.channel)
        )
    )
    
    # ✅ Category Filtering logic
    if category and category.lower() != "all":
        query = query.where(Video.category == category)
        
    query = query.order_by(Video.created_at.desc()).offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()

async def count_videos(db: AsyncSession) -> int:
    """Total videos ka count (Pagination ke liye)"""
    query = select(func.count(Video.id))
    result = await db.execute(query)
    return result.scalar() or 0

async def get_video_by_id(video_id: str, db: AsyncSession) -> Video:
    """
    ID se video nikalna. 
    'joinedload' use kiya hai taaki MissingGreenlet error na aaye.
    """
    query = (
        select(Video)
        .options(
            joinedload(Video.uploader), 
            joinedload(Video.channel)
        )
        .where(Video.id == video_id)
    )
    result = await db.execute(query)
    return result.scalar_one_or_none()

async def search_videos(db: AsyncSession, query_str: str, skip: int = 0, limit: int = 20):
    """Search functionality: Title aur Description me keyword dhoondna"""
    search_filter = f"%{query_str}%"
    stmt = (
        select(Video)
        .options(
            joinedload(Video.uploader), 
            joinedload(Video.channel)
        )
        .where(
            or_(
                Video.title.ilike(search_filter),
                Video.description.ilike(search_filter)
            )
        )
        .order_by(Video.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    result = await db.execute(stmt)
    return result.scalars().all()

async def increment_views(video_id: str, db: AsyncSession):
    """Watch page par views badhane ka logic"""
    video = await db.get(Video, video_id)
    if video:
        video.views += 1
        await db.commit()

async def upload_video(contents: bytes, filename: str) -> dict:
    """
    Cloudinary par physical file upload karna.
    Adaptive bitrate (HLS) aur thumbnail automatic generate hota hai.
    """
    try:
        response = cloudinary.uploader.upload(
            contents,
            resource_type="video",
            public_id=filename.split('.')[0], # File name base ID
            chunk_size=6000000, # 6MB Chunks for stability
            eager=[
                {"streaming_profile": "hd", "format": "m3u8"} # Adaptive Streaming
            ],
            eager_async=True
        )
        
        return {
            "public_id": response.get("public_id"),
            "original_url": response.get("secure_url"),
            "thumbnail_url": response.get("secure_url").replace(".mp4", ".jpg") if response.get("secure_url") else None,
            "duration": response.get("duration"),
        }
    except Exception as e:
        logger.error(f"Cloudinary Upload Failed: {str(e)}")
        raise e

async def delete_video_from_cloudinary(public_id: str) -> bool:
    """Cloudinary se physical file delete karna jab video delete ho"""
    if not public_id: 
        return False
    try:
        response = cloudinary.uploader.destroy(public_id, resource_type="video")
        return response.get('result') in ['ok', 'not found']
    except Exception as e:
        logger.error(f"Cloudinary deletion failed: {str(e)}")
        return False

async def get_user_videos(db: AsyncSession, user_id: str):
    """
    Creator Dashboard ke liye sirf specific user ki videos lana.
    """
    query = (
        select(Video)
        .where(Video.uploader_id == user_id)
        .order_by(Video.created_at.desc())
    )
    result = await db.execute(query)
    return result.scalars().all()