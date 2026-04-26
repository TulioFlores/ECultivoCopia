from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://user:1234@timescaledb:5432/smart_ecultivo"
    MQTT_HOST: str = "mosquitto"
    MQTT_PORT: int = 1883
    MQTT_TOPIC_LECTURAS: str = "sensores/+/lecturas"
    MODELS_PATH: str = "models/"

    class Config:
        env_file = ".env"

settings = Settings()