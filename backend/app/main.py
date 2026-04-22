from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.exceptions import setup_error_handlers
from app.logger import setup_logging

# 1. IMPORTANT: Import all models here so Base knows about them before startup
# interaction.py me ab Like, Subscription aur Notification teeno hain
from app.models.user import User
from app.models.video import Video
from app.models.channel import Channel
from app.models.comment import Comment
from app.models.interaction import VideoLike, Subscription, Notification 

# 2. Import Routers
# Maine 'notifications' router yahan add kar diya hai
from app.routes import auth, videos, channels, interactions, notifications

# Setup logging
setup_logging()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Setup error handlers
setup_error_handlers(app)

# 3. Include Routers with /api prefix
app.include_router(auth.router, prefix="/api")
app.include_router(interactions.router, prefix="/api") 
app.include_router(videos.router, prefix="/api")
app.include_router(channels.router, prefix="/api")
app.include_router(notifications.router, prefix="/api") # ✅ Naya router register kiya

@app.on_event("startup")
async def startup():
    # Database tables creation logic
    async with engine.begin() as conn:
        # Isse Subscription aur Notification tables bhi ban jayengi
        await conn.run_sync(Base.metadata.create_all)
    print("✅ Database tables created and routers connected to /api")

@app.get("/")
async def root():
    return {
        "app": settings.APP_NAME, 
        "version": settings.APP_VERSION,
        "status": "shandar"
    }