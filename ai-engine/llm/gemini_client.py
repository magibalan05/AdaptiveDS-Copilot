import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load the root .env file
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("WARNING: GEMINI_API_KEY is not set correctly in .env.")

def get_gemini_model():
    # Use gemini-pro as a more universally supported fallback
    model = genai.GenerativeModel('gemini-pro')
    return model
