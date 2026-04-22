# app/models/__init__.py

from app.models.user import User
from app.models.video import Video
from app.models.channel import Channel
from app.models.comment import Comment
# ✅ Subscription ko interaction se import karo, channel se nahi
from app.models.interaction import VideoLike, Subscription, Notification