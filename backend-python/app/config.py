from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Pydantic Settings — reads from .env file.
    Crashes on startup if required vars are missing.
    """
    # Internal service auth
    node_api_secret: str

    # LLM providers (Phase 3)
    openai_api_key: str = ""
    gemini_api_key: str = ""

    # Vector DB (Phase 3)
    pinecone_api_key: str = ""
    pinecone_environment: str = "us-east-1"

    # HuggingFace (Phase 3)
    huggingface_model: str = "distilbert-base-uncased-finetuned-sst-2-english"

    # Environment
    environment: str = "development"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
