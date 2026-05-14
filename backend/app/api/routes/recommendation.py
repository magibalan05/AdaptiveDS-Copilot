from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os

# Add ai-engine to sys path so we can import from it easily
root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))))
ai_engine_dir = os.path.join(root_dir, "ai-engine")
if ai_engine_dir not in sys.path:
    sys.path.append(ai_engine_dir)

from agents.recommendation_agent import generate_recommendation

router = APIRouter()

class RecommendationRequest(BaseModel):
    dataset_metadata: dict
    target_column: str

@router.post("/")
async def get_recommendation(request: RecommendationRequest):
    try:
        recommendation_result = generate_recommendation(
            dataset_metadata=request.dataset_metadata,
            target_column=request.target_column
        )
        return {"success": True, "data": recommendation_result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
