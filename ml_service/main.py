from contextlib import asynccontextmanager
from fastapi import FastAPI
from api.routes import predict, dataset, training
from workers.inference_worker import start_mqtt_worker
import asyncio

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Arranca el worker MQTT en background al iniciar FastAPI
    task = asyncio.create_task(start_mqtt_worker())
    yield
    task.cancel()

app = FastAPI(
    title="Ecultivo ML Service",
    version="1.0.0",
    lifespan=lifespan
)

app.include_router(predict.router,   prefix="/predict",  tags=["Inferencia"])
app.include_router(dataset.router,   prefix="/dataset",  tags=["Dataset"])
app.include_router(training.router,  prefix="/train",    tags=["Entrenamiento"])

@app.get("/health")
def health():
    return {"status": "ok"}