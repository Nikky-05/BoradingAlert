from functools import lru_cache

from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "BoardingAlert"
    environment: str = "development"
    timezone: str = "Asia/Kolkata"
    log_level: str = "INFO"

    google_sheet_id: str = "1dni92iE1rySzdKiYh6YQLyEnbIgs7F56CiF6VR_i91o"
    google_sheet_range: str = "Sheet1!A:N"
    google_application_credentials: str | None = None
    google_service_account_json: str | None = None

    admin_email: str | None = None
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    smtp_from_email: str | None = None
    smtp_use_tls: bool = True

    whatsapp_enabled: bool = False
    whatsapp_api_url: str | None = None
    whatsapp_access_token: str | None = None
    whatsapp_admin_mobile: str | None = None

    cors_origins: list[str] = Field(default_factory=lambda: ["http://localhost:5173"])
    sheet_refresh_minutes: int = 5
    alert_interval_minutes: int = 60

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @property
    def is_production(self) -> bool:
        return self.environment.strip().lower() == "production"


@lru_cache
def get_settings() -> Settings:
    return Settings()
