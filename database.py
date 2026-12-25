from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker,DeclarativeBase

from config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)

session_local = sessionmaker(bind = engine, autoflush = False)

class Base(DeclarativeBase):
    pass

def get_db():
    db = session_local()
    try:
        yield db
    finally:
        db.close()