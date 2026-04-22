import ssl
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import declarative_base
from app.config import settings

# --- SSL CONTEXT SETUP ---
# Render ke environment me Supabase ke certificates ko trust dilane ke liye 
# hum verification ko manually handle kar rahe hain.
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

# --- DATABASE ENGINE SETUP ---
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=True,
    future=True,
    connect_args={
        "ssl": ctx,                          # ✅ SSL Context jo verification skip karega
        "statement_cache_size": 0,           # PgBouncer fix
        "prepared_statement_cache_size": 0    # PgBouncer fix
    }
)

# --- SESSION MANAGEMENT ---
AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False
)

Base = declarative_base()

# --- DEPENDENCY INJECTION ---
async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
