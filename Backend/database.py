from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# This tells SQLite to create a physical file named 'cine_reflect.db' in your backend folder
SQLALCHEMY_DATABASE_URL = "sqlite:///./cine_reflect.db"

# The engine is the main connection point to the database
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# This creates a session factory for our database operations
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# All of our future database tables (like Users and Reflections) will inherit from this Base
Base = declarative_base()