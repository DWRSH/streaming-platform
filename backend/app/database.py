from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# Engine setup with PgBouncer Fix
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True, 
    future=True,
    # ✅ FIX: Disable prepared statement caching for PgBouncer (Transaction Mode)
    connect_args={
        "prepared_statement_cache_size": 0,  # For SQLAlchemy dialect
        "statement_cache_size": 0            # For asyncpg driver
    }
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
