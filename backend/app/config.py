from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Values come from environment variables, or from backend/.env in development."""

    model_config = SettingsConfigDict(env_file=".env")

    database_url: str = "sqlite:///./app.db"
    secure_cookies: bool = False  # true in production, where the site uses HTTPS
    log_sql: bool = False  # LOG_SQL=true prints every query


settings = Settings()
