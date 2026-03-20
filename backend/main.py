from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import models
from database import engine
from routers import users, notifications, operations

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="FDAS Backend")

# Allow requests from the Vite React frontend
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(users.router, tags=["users"])
app.include_router(notifications.router, tags=["notifications"])
app.include_router(operations.router, tags=["operations"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the FDAS API"}
