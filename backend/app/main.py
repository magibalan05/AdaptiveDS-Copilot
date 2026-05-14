from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import upload, recommendation, training, explainability

app = FastAPI(
    title="AdaptiveDS Copilot API",
    description="Backend API for AI-Powered Context-Aware Machine Learning Workflow Assistant",
    version="1.0.0"
)

# Configure CORS
origins = [
    "http://localhost:5173", # Vite default port
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(recommendation.router, prefix="/api/recommend", tags=["recommendation"])
app.include_router(training.router, prefix="/api/train", tags=["training"])
app.include_router(explainability.router, prefix="/api/explain", tags=["explainability"])

@app.get("/")
def read_root():
    return {"message": "Welcome to AdaptiveDS Copilot API"}
