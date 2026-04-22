import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# --- DATABASE ENGINE SETUP ---

# Note: Humne yahan do specific fixes daale hain:
# 1. prepared_statement_cache_size=0: SQLAlchemy ko bolta hai ki queries cache na kare.
# 2. statement_cache_size=0: asyncpg driver ko bolta hai ki PgBouncer ke sath jhagda na kare.

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,              # Production me logs dekhne ke liye True (baad me False kar sakte ho)
    future=True,
    prepared_statement_cache_size=0,
    connect_args={
        "statement_cache_size": 0
    }
)

# --- SESSION MANAGEMENT ---

# expire_on_commit=False zaroori hai kyunki async me commit ke baad 
# hum objects ko access karna chahte hain bina naya DB call kiye.
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

# --- BASE MODEL ---
Base = declarative_base()

# --- DEPENDENCY INJECTION ---

async def get_db():
    """
    FastAPI dependency jo har request ke liye ek naya DB session provide karegi
    aur kaam khatam hone par usey band (close) kar degi.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            # Agar sab sahi raha toh changes commit honge (optional manually handle in routes)
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
