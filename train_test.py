import os
import sys
from pathlib import Path

# Agregar la ruta de ml_service al PATH para que Python encuentre los módulos
ml_service_path = Path("ml_service").resolve()
sys.path.append(str(ml_service_path))

os.chdir("ml_service")

# Importar la clase TrainerService
from services.trainer import TrainerService

print("Iniciando entrenamiento...")
TrainerService.entrenar(None, None)
print("Entrenamiento finalizado.")
