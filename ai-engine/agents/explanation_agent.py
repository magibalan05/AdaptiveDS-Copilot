from llm.gemini_client import get_gemini_model

def generate_explanation(model_name: str, problem_type: str, feature_importances: list) -> dict:
    model = get_gemini_model()
    
    # Format the feature importances for the prompt
    features_text = "\n".join([f"- {item['feature']}: {item['importance']}" for item in feature_importances])
    
    prompt = f"""
You are an expert Explainable AI (XAI) agent. Your job is to translate complex machine learning model behavior into human-readable insights.

Model Trained: {model_name}
Problem Type: {problem_type}

Top Feature Importances (What the model focused on to make predictions):
{features_text}

Provide a clear, engaging, and professional 3-4 sentence explanation of what these features mean in the context of the model's decision-making process. Speak directly to the business user (e.g., "The model learned that..."). Focus on the "why".
Do not use markdown blocks, just return plain text.
"""
    try:
        response = model.generate_content(prompt)
        return {
            "explanation": response.text.strip(),
            "status": "success"
        }
    except Exception as e:
        print(f"Error calling Gemini for XAI: {str(e)}")
        # Fallback simulated response
        features_list = [item['feature'] for item in feature_importances[:3]]
        return {
            "explanation": f"(Simulated AI Response) The model relies heavily on {', '.join(features_list)}. These variables show the strongest correlation with the target outcome, meaning they are the primary drivers of the model's predictions. (Note: Gemini API returned an error: {str(e)})",
            "status": "fallback"
        }
