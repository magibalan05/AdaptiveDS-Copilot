from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
import sys
import os

# Ensure ai-engine is in path
root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))))
ai_engine_dir = os.path.join(root_dir, "ai-engine")
if ai_engine_dir not in sys.path:
    sys.path.append(ai_engine_dir)

from agents.explanation_agent import generate_explanation

router = APIRouter()

class FeatureImportanceItem(BaseModel):
    feature: str
    importance: str

class ExplanationRequest(BaseModel):
    model_name: str
    problem_type: str
    feature_importances: List[FeatureImportanceItem]

@router.post("/")
async def get_explanation(request: ExplanationRequest):
    try:
        # Convert pydantic models to dict
        importances_dict = [{"feature": item.feature, "importance": item.importance} for item in request.feature_importances]
        
        result = generate_explanation(
            model_name=request.model_name,
            problem_type=request.problem_type,
            feature_importances=importances_dict
        )
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
