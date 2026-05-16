# Usa una imagen de Python ligera
FROM python:3.10-slim

# Evita que Python genere archivos .pyc y permite que los logs se vean en tiempo real
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Establece el directorio de trabajo
WORKDIR /app

# Instala dependencias del sistema necesarias para psycopg2, compilación de paquetes y SWI-Prolog
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    swi-prolog \
    && rm -rf /var/lib/apt/lists/*

# Copia e instala las dependencias de Python
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copia el resto del código del servicio
COPY . .

# Crea la carpeta para los modelos si no existe
RUN mkdir -p models

# Expone el puerto que usa FastAPI
EXPOSE 8000

# Comando para arrancar la aplicación
# Usamos uvicorn para correr el entrypoint principal
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
