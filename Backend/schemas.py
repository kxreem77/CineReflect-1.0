from pydantic import BaseModel
from typing import List, Optional

class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Reflection(BaseModel):
    movie_title: str
    poster_path: Optional[str] = None # <-- TELLS FASTAPI TO EXPECT AN IMAGE LINK
    content: str
    theme_tags: List[str]
    owner_id: int

class CommentCreate(BaseModel):
    text: str
    reflection_id: int
    user_id: int