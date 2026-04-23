from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.exceptions import setup_error_handlers
from app.logger import setup_logging

# Sabse pehle sab models import karo
from app.models.user import User
from app.models.video import Video
from app.models.channel import Channel
from app.models.comment import Comment
from app.models.interaction import VideoLike, Subscription, Notification

# Routers import karo
from app.routes import auth, videos, channels, interactions, notifications

# Setup logging
setup_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Error handlers
setup_error_handlers(app)

# /api prefix ke saath routes
app.include_router(auth.router, prefix="/api")
app.include_router(interactions.router, prefix="/api")
app.include_router(videos.router, prefix="/api")
app.include_router(channels.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")

# Bina prefix ke bhi — frontend compatibility ke liye
app.include_router(auth.router)
app.include_router(interactions.router)
app.include_router(videos.router)
app.include_router(channels.router)
app.include_router(notifications.router)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created and routers connected to /api")

# GET + HEAD dono — Render health check ke liye
@app.get("/")
@app.head("/")
async def root():
    return {
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "shandar"
    }

@app.get("/health")
@app.head("/health")
async def health():
    return {"status": "healthy"}
