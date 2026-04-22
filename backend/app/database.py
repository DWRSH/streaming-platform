from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings


engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,              
    future=True,
    connect_args={
        "statement_cache_size": 0,          
        "prepared_statement_cache_size": 0   
    }
)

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
    FastAPI dependency jo har request ke liye ek fresh database session deti hai
    aur kaam khatam hone par automatically connection close kar deti hai.
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
