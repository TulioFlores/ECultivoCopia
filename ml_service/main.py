from contextlib import asynccontextmanager
from fastapi import FastAPI
from api.routes import predict, dataset, training, expert, predicciones, metrics
from workers.inference_worker import start_mqtt_worker
from workers.retrain_worker import start_retrain_worker
from fastapi.middleware.cors import CORSMiddleware
import asyncio

@asynccontextmanager
async def lifespan(app: FastAPI):
    task_mqtt = asyncio.create_task(start_mqtt_worker())
    task_retrain = asyncio.create_task(start_retrain_worker())
    yield
    task_mqtt.cancel()
    task_retrain.cancel()

app = FastAPI(
    title="Ecultivo ML Service",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(predict.router,   prefix="/predict",  tags=["Inferencia"])
app.include_router(dataset.router,   prefix="/dataset",  tags=["Dataset"])
app.include_router(training.router,  prefix="/train",    tags=["Entrenamiento"])
app.include_router(expert.router,    prefix="/expert",   tags=["Sistema Experto"])
app.include_router(predicciones.router, prefix="/predicciones", tags=["Historial de Predicciones"])
app.include_router(metrics.router, prefix="/internal/metrics", tags=["Métricas del Modelo"])

@app.get("/health")
def health():
    return {"status": "ok"}