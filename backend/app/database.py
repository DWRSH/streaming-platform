import ssl
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import NullPool  # <--- Naya import
from app.config import settings

# SSL Context fix for Render/Supabase
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

# Final Engine with NullPool and Cache Fix
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,
    future=True,
    # ✅ FIX 1: Engine level cache disable
    prepared_statement_cache_size=0, 
    # ✅ FIX 2: Prevent connection reuse issues in cloud
    poolclass=NullPool,
    connect_args={
        "ssl": ctx,
        # ✅ FIX 3: Driver level cache disable
        "statement_cache_size": 0
    }
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
