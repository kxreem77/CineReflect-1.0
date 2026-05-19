from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    bio = Column(String, default="A dedicated CineReflect film critic.") # <-- NEW BIO FIELD

    reflections = relationship("Reflection", back_populates="owner")
    comments = relationship("Comment", back_populates="author")

class Reflection(Base):
    __tablename__ = "reflections"

    id = Column(Integer, primary_key=True, index=True)
    movie_title = Column(String)
    poster_path = Column(String) 
    content = Column(String)
    theme_tags = Column(String)
    owner_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="reflections")
    comments = relationship("Comment", back_populates="reflection")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    text = Column(String)
    reflection_id = Column(Integer, ForeignKey("reflections.id"))
    user_id = Column(Integer, ForeignKey("users.id"))

    reflection = relationship("Reflection", back_populates="comments")
    author = relationship("User", back_populates="comments")