import json
from llm.gemini_client import get_gemini_model

def generate_recommendation(dataset_metadata: dict, target_column: str) -> dict:
    model = get_gemini_model()
    
    prompt = f"""
You are an expert Data Science AI Copilot. Analyze the following dataset metadata and recommend the machine learning problem type and the best models to use.

Dataset Overview:
- Total Rows: {dataset_metadata.get('rows')}
- Total Columns: {dataset_metadata.get('columns')}
- Target Column: {target_column}

Column Information (Features):
{json.dumps(dataset_metadata.get('columns_info', []), indent=2)}

Based on this information, return a strictly valid JSON response (without markdown formatting blocks) with the following structure:
{{
  "problem_type": "Classification" | "Regression" | "Clustering" | "Time-Series" | "Unknown",
  "reasoning": "A brief 2-sentence explanation of why you chose this problem type based on the target column data type and unique values.",
  "recommended_models": [
    {{
      "name": "Model Name",
      "description": "Why this model is suitable"
    }}
  ]
}}
"""
    try:
        response = model.generate_content(prompt)
        result_text = response.text.strip()
        
        # Clean up markdown code blocks if the LLM still returns them
        if result_text.startswith("```json"):
            result_text = result_text[7:-3].strip()
        elif result_text.startswith("```"):
            result_text = result_text[3:-3].strip()
            
        return json.loads(result_text)
    except Exception as e:
        print(f"Error calling Gemini: {str(e)}")
        # Fallback simulated response if API fails (e.g. 404 due to invalid API Key)
        return {
            "problem_type": "Classification" if "type" in [c['name'].lower() for c in dataset_metadata.get('columns_info', [])] else "Regression",
            "reasoning": f"(Simulated AI Response) Based on the target column, this appears to be a standard machine learning task. Note: Your Gemini API Key returned an error ({str(e)}), so this is a placeholder response.",
            "recommended_models": [
                {
                    "name": "Random Forest",
                    "description": "A robust ensemble method that works well with mixed data types and requires minimal preprocessing."
                },
                {
                    "name": "XGBoost",
                    "description": "Highly efficient gradient boosting algorithm that typically provides state-of-the-art performance."
                }
            ]
        }
