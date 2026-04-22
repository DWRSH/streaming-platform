from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# Engine setup
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True, # Logs dekhne ke liye True rakha hai
    future=True
)

# ✅ Fix: expire_on_commit=False is mandatory for Async logic
AsyncSessionLocal = async_sessionmaker(
    engine, 
    class_=AsyncSession, 
    expire_on_commit=False, 
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()