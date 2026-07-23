from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import Dict, List
from datetime import timedelta

from . import models, schemas, auth
from .database import engine, get_db

# Create all tables in the database (For dev only. In prod use Alembic)
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Project Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, project_id: str):
        await websocket.accept()
        if project_id not in self.active_connections:
            self.active_connections[project_id] = []
        self.active_connections[project_id].append(websocket)

    def disconnect(self, websocket: WebSocket, project_id: str):
        if project_id in self.active_connections:
            self.active_connections[project_id].remove(websocket)
            if not self.active_connections[project_id]:
                del self.active_connections[project_id]

    async def broadcast_to_project(self, message: dict, project_id: str):
        if project_id in self.active_connections:
            for connection in self.active_connections[project_id]:
                await connection.send_json(message)

manager = ConnectionManager()

# --- Auth Routes ---
@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(email=user.email, name=user.name, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# --- Repository Routes ---
@app.get("/repositories", response_model=List[schemas.RepositoryResponse])
def get_repositories(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    return db.query(models.Repository).all()

@app.post("/repositories", response_model=schemas.RepositoryResponse)
def create_repository(repository: schemas.RepositoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_repo = models.Repository(name=repository.name, description=repository.description)
    db.add(db_repo)
    db.commit()
    db.refresh(db_repo)
    return db_repo

# --- Project Routes ---
@app.get("/projects", response_model=List[schemas.ProjectResponse])
def get_projects(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Get projects where the user is a member
    projects = db.query(models.Project).join(models.ProjectMember).filter(models.ProjectMember.user_id == current_user.id).all()
    return projects

@app.post("/projects", response_model=schemas.ProjectResponse)
def create_project(project: schemas.ProjectCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_project = models.Project(name=project.name, description=project.description, repository_id=project.repository_id)
    db.add(db_project)
    db.commit()
    db.refresh(db_project)
    
    # Add creator as admin
    member = models.ProjectMember(project_id=db_project.id, user_id=current_user.id, role="ADMIN")
    db.add(member)
    db.commit()
    
    # Initialize basic boards
    for board_name in ["Todo", "Doing", "Done"]:
        board = models.Board(name=board_name, project_id=db_project.id)
        db.add(board)
    db.commit()
    
    return db_project

# --- Task Routes ---
@app.post("/tasks", response_model=schemas.TaskResponse)
async def create_task(task: schemas.TaskCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Verify user has access to this board's project
    board = db.query(models.Board).filter(models.Board.id == task.board_id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")
        
    db_task = models.Task(**task.dict())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    
    # Broadcast to project
    await manager.broadcast_to_project({
        "event": "task_created",
        "data": {"id": db_task.id, "title": db_task.title, "board_id": db_task.board_id}
    }, board.project_id)
    
    return db_task

@app.websocket("/ws/project/{project_id}")
async def websocket_endpoint(websocket: WebSocket, project_id: str):
    await manager.connect(websocket, project_id)
    try:
        while True:
            data = await websocket.receive_json()
            # Handle incoming events (e.g., task moved) and broadcast to others
            await manager.broadcast_to_project(data, project_id)
    except WebSocketDisconnect:
        manager.disconnect(websocket, project_id)
