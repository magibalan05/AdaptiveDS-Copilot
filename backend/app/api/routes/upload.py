from fastapi import APIRouter, File, UploadFile, HTTPException
import os
import shutil
from app.utils.dataset_analyzer import analyze_dataset

router = APIRouter()

# Go up one level from backend/app/api/routes to reach root, then datasets
# Or simply relative to where main.py runs. Assuming it runs from backend/ directory.
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), "datasets", "raw", "uploaded")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are currently supported")

    file_path = os.path.join(UPLOAD_DIR, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Analyze dataset
        analysis_results = analyze_dataset(file_path)
        
        return {
            "message": "File uploaded and analyzed successfully",
            "filename": file.filename,
            "analysis": analysis_results
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
