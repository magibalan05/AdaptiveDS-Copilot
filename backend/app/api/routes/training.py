from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
from app.services.preprocessing_service import preprocess_dataset
from app.services.training_service import train_model

router = APIRouter()

class TrainRequest(BaseModel):
    filename: str
    target_column: str
    problem_type: str
    model_name: str

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "datasets", "raw", "uploaded")

@router.post("/")
async def run_training_pipeline(request: TrainRequest):
    try:
        file_path = os.path.join(UPLOAD_DIR, request.filename)
        if not os.path.exists(file_path):
            raise HTTPException(status_code=404, detail="Dataset file not found on server.")
            
        # 1. Preprocess
        X, y, scaler, encoders, y_encoder = preprocess_dataset(file_path, request.target_column)
        
        # 2. Train
        results = train_model(X, y, request.problem_type, request.model_name)
        
        return {"success": True, "data": results}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
