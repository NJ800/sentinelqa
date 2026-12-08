from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import connect_db, close_db
from routers import auth, qa, admin
from api import risk
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: apply schema migrations, open the Neon connection pool
    await connect_db()
    yield
    # Shutdown
    await close_db()

app = FastAPI(
    title="SentinelQA API",
    description="SentinelQA — AI-Powered Context-Aware Release Testing System API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
origins = [
    "http://localhost:5173", # Vite default
    "http://127.0.0.1:5173",
    "*"  # Allowing all for demo purposes
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(qa.router, prefix="/api/qa", tags=["QA Engine"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin Dashboard"])
app.include_router(risk.router, prefix="/api", tags=["Risk Engine Model"])

@app.get("/")
def read_root():
    return {"message": "SentinelQA system is operational"}
