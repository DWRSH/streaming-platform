from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.models.video import Video, VideoStatus
from app.services.auth_service import get_current_user
import uuid

router = APIRouter(prefix="/live", tags=["Live Streaming"])

@router.post("/create-session")
async def create_live_session(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Generates a Stream Key and creates a 'Live' record in the DB.
    In a production app, you'd call Cloudinary/Mux API here.
    """
    stream_key = f"sx_{uuid.uuid4().hex[:12]}"
    
    # Create a placeholder video record for the live stream
    new_live_video = Video(
        title=f"{current_user.username}'s Live Stream",
        status=VideoStatus.PROCESSING, # Status remains processing until stream starts
        uploader_id=current_user.id,
        category="Live",
        visibility="public"
    )
    
    db.add(new_live_video)
    await db.commit()
    
    return {
        "stream_url": "rtmp://upload.cloudinary.com/live", # Generic Cloudinary RTMP
        "stream_key": stream_key,
        "video_id": new_live_video.id
    }