import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load from the root .env file if running from backend folder
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(__file__)))), ".env"))

class Settings(BaseSettings):
    PROJECT_NAME: str = "AdaptiveDS Copilot API"
    VERSION: str = "1.0.0"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    class Config:
        case_sensitive = True

settings = Settings()
