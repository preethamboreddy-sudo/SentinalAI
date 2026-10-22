from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")
    database_url: str = "postgresql://sentinelai:sentinelai@localhost:5432/sentinelai"
    backend_host: str = "0.0.0.0"
    backend_port: int = 8000
    upload_dir: str = "./uploads"
    max_upload_size_bytes: int = 10 * 1024 * 1024
    groq_api_key: SecretStr = SecretStr("")
    groq_model: str = "llama-3.3-70b-versatile"
    github_app_id: str = ""
    github_private_key: SecretStr = SecretStr("")
    github_app_name: str = ""
    github_redirect_uri: str = ""
    frontend_url: str = "http://localhost:3000"



settings = Settings()
