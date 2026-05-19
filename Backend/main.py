from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import models, schemas, auth
from database import engine, SessionLocal

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="CineReflect API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/register")
def register_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, email=user.email, password_hash=hashed_password)
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return {"message": "User created successfully", "username": new_user.username}

@app.post("/login")
def login_user(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.password_hash):
        raise HTTPException(status_code=400, detail="Invalid username or password")
    return {"message": "Login successful", "user_id": db_user.id}

@app.post("/reflections")
def create_reflection(reflection: schemas.Reflection, db: Session = Depends(get_db)):
    new_reflection = models.Reflection(
        movie_title=reflection.movie_title,
        poster_path=reflection.poster_path,
        content=reflection.content,
        theme_tags=",".join(reflection.theme_tags),
        owner_id=reflection.owner_id
    )
    db.add(new_reflection)
    db.commit()
    db.refresh(new_reflection)
    return {"status": "Reflection securely saved to SQLite"}

@app.get("/dashboard/{user_id}")
def get_dashboard(user_id: int, db: Session = Depends(get_db)):
    user_reflections = db.query(models.Reflection).filter(models.Reflection.owner_id == user_id).all()
    return {"total_reflections": len(user_reflections), "data": user_reflections}

# --- UPDATED PAGINATION FEED ---
@app.get("/feed")
def get_global_feed(skip: int = 0, limit: int = 5, db: Session = Depends(get_db)):
    # Automatically orders by newest first and applies the limit chunk
    reflections = db.query(models.Reflection).order_by(models.Reflection.id.desc()).offset(skip).limit(limit).all()
    feed_data = []
    for r in reflections:
        comments = db.query(models.Comment).filter(models.Comment.reflection_id == r.id).all()
        comments_list = []
        for c in comments:
            author = db.query(models.User).filter(models.User.id == c.user_id).first()
            comments_list.append({
                "id": c.id, "text": c.text, "username": author.username if author else "Unknown"
            })
        
        owner = db.query(models.User).filter(models.User.id == r.owner_id).first()
        feed_data.append({
            "id": r.id, 
            "movie_title": r.movie_title, 
            "poster_path": r.poster_path, 
            "content": r.content,
            "theme_tags": r.theme_tags.split(",") if r.theme_tags else [],
            "username": owner.username if owner else "Unknown", 
            "comments": comments_list
        })
    return feed_data

@app.post("/comments")
def create_comment(comment: schemas.CommentCreate, db: Session = Depends(get_db)):
    new_comment = models.Comment(text=comment.text, reflection_id=comment.reflection_id, user_id=comment.user_id)
    db.add(new_comment)
    db.commit()
    return {"status": "Comment added"}

@app.delete("/reflections/{reflection_id}")
def delete_reflection(reflection_id: int, db: Session = Depends(get_db)):
    db.query(models.Comment).filter(models.Comment.reflection_id == reflection_id).delete()
    db_reflection = db.query(models.Reflection).filter(models.Reflection.id == reflection_id).first()
    if db_reflection:
        db.delete(db_reflection)
        db.commit()
        return {"status": "Deleted successfully"}
    raise HTTPException(status_code=404, detail="Reflection not found")

# --- UPDATED TO RETURN BIO ---
@app.get("/users")
def get_all_users(db: Session = Depends(get_db)):
    users = db.query(models.User).all()
    return [{"id": u.id, "username": u.username, "bio": u.bio} for u in users]