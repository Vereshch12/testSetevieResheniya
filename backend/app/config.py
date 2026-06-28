from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="app_", env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./tickets.db"
    admin_username: str = "admin"
    admin_password: str = "admin"
    secret_key: str = "dev-secret-change-me"
    access_token_ttl_minutes: int = 720
    cors_origins: list[str] = ["http://localhost:5173"]


settings = Settings()
