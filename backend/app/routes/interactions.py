from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from pydantic import BaseModel

from app.database import get_db
from app.models.user import User
from app.models.video import Video
from app.models.interaction import VideoLike
from app.models.comment import Comment
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/videos", tags=["Interactions"])

# --- Schemas ---
class CommentCreate(BaseModel):
    text: str

# --- Endpoints ---

@router.post("/{video_id}/like")
async def toggle_like(
    video_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Toggle a like on a video (adds like if missing, removes if exists)"""
    
    # 1. Fetch the video to update its cached count
    result = await db.execute(select(Video).where(Video.id == video_id))
    video = result.scalar_one_or_none()
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")

    # 2. Check if the user already liked this video
    like_query = await db.execute(
        select(VideoLike).where(
            (VideoLike.video_id == video_id) & 
            (VideoLike.user_id == current_user.id)
        )
    )
    existing_like = like_query.scalar_one_or_none()

    if existing_like:
        # User already liked it -> Unlike it
        await db.delete(existing_like)
        video.likes = max(0, video.likes - 1)
        action = "unliked"
    else:
        # Add new like
        new_like = VideoLike(video_id=video_id, user_id=current_user.id, is_like=True)
        db.add(new_like)
        video.likes += 1
        action = "liked"

    await db.commit()
    return {"message": f"Successfully {action} video", "total_likes": video.likes}


@router.post("/{video_id}/comments")
async def add_comment(
    video_id: str,
    data: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Add a new comment to a video"""
    if not data.text.strip():
        raise HTTPException(status_code=400, detail="Comment cannot be empty")

    new_comment = Comment(
        text=data.text,
        user_id=current_user.id,
        video_id=video_id
    )
    
    db.add(new_comment)
    await db.commit()
    await db.refresh(new_comment)
    
    return {"message": "Comment added successfully", "comment_id": new_comment.id}


@router.get("/{video_id}/comments")
async def get_comments(video_id: str, db: AsyncSession = Depends(get_db)):
    """Fetch all comments for a video, including the user details"""
    
    # Use selectinload to eagerly fetch the user who made the comment
    query = (
        select(Comment)
        .where(Comment.video_id == video_id)
        .options(selectinload(Comment.user))
        .order_by(Comment.created_at.desc())
    )
    
    result = await db.execute(query)
    comments = result.scalars().all()
    
    return [
        {
            "id": c.id,
            "text": c.text,
            "created_at": c.created_at,
            "user": {
                "id": c.user.id,
                "username": c.user.username,
                "avatar_url": c.user.avatar_url
            }
        }
        for c in comments
    ]