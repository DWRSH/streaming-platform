import cloudinary
import cloudinary.uploader
from app.config import settings

# Cloudinary configure karo
cloudinary.config(
    cloud_name=settings.CLOUDINARY_CLOUD_NAME,
    api_key=settings.CLOUDINARY_API_KEY,
    api_secret=settings.CLOUDINARY_API_SECRET,
    secure=True
)

async def upload_video(file_bytes: bytes, filename: str) -> dict:
    # Video upload karo — Cloudinary khud transcode karega!
    response = cloudinary.uploader.upload_large(
        file_bytes,
        resource_type="video",
        public_id=f"videos/{filename}",
        eager=[
            {"quality": "auto", "format": "mp4", "width": 640,  "height": 360},
            {"quality": "auto", "format": "mp4", "width": 1280, "height": 720},
            {"quality": "auto", "format": "mp4", "width": 1920, "height": 1080},
        ],
        eager_async=True,
    )
    return {
        "public_id": response["public_id"],
        "original_url": response["secure_url"],
        "thumbnail_url": get_thumbnail_url(response["public_id"]),
        "duration": response.get("duration"),
    }

def get_video_url(public_id: str, quality: str = "720") -> str:
    # Quality ke hisaab se URL banao
    heights = {"360": 360, "720": 720, "1080": 1080}
    return cloudinary.CloudinaryVideo(public_id).build_url(
        height=heights.get(quality, 720),
        quality="auto",
        format="mp4"
    )

def get_thumbnail_url(public_id: str) -> str:
    # Auto thumbnail generate karo
    return cloudinary.CloudinaryVideo(public_id).build_url(
        resource_type="video",
        format="jpg",
        transformation=[
            {"width": 480, "height": 270, "crop": "fill"},
            {"quality": "auto"}
        ]
    )

async def delete_video(public_id: str):
    cloudinary.uploader.destroy(public_id, resource_type="video")