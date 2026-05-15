import pandas as pd
import numpy as np
import random
from pathlib import Path

def generar_dataset():
    num_muestras = 10000
    datos = []

    for _ in range(num_muestras):
        # Generar valores base (ligeramente fuera de lo ideal para que la IA aprenda rangos intermedios)
        temp_aire = random.uniform(15, 30)
        hum_aire = random.uniform(40, 80)
        hum_tierra = random.uniform(40, 70)
        ph = random.uniform(5.8, 7.2)
        conductividad = random.uniform(800, 3000)
        luz = random.uniform(5000, 40000)
        gas = random.uniform(300, 1000)
        
        label = "normal"
        
        # Inyectar anomalías (Forzar a que crucen la línea roja según tu tabla)
        prob = random.random()
        
        if prob < 0.20:
            # Estrés hídrico (hum_tierra < 30%)
            hum_tierra = random.uniform(5, 29)
            label = "estres_hidrico"
            
        elif prob < 0.35:
            # Exceso de humedad (hum_tierra > 85%)
            hum_tierra = random.uniform(86, 100)
            label = "exceso_humedad"
            
        elif prob < 0.45:
            # Poca luz (luz < 2000 lx)
            luz = random.uniform(0, 1999)
            label = "poca_luz"
            
        elif prob < 0.50:
            # Riesgo químico / pH Anormal (< 5.5 o > 7.5)
            if random.random() < 0.5:
                ph = random.uniform(0, 5.4)
            else:
                ph = random.uniform(7.6, 14)
            label = "alerta_ph"
            
        elif prob < 0.55:
            # Peligro Gas / Putrefacción (> 2000 ppm)
            gas = random.uniform(2001, 5000)
            label = "alerta_gas"
            
        # Para el resto (prob >= 0.55), se mantiene en "normal"
        # pero forzamos a que estén dentro de los rangos ideales de tu tabla para que la IA reconozca lo perfecto.
        if label == "normal":
            temp_aire = random.uniform(18, 26)
            hum_aire = random.uniform(50, 70)
            hum_tierra = random.uniform(60, 80)
            ph = random.uniform(6.0, 6.8)
            conductividad = random.uniform(1000, 2500)
            luz = random.uniform(10000, 30000)
            gas = random.uniform(400, 800)

        # OPCIÓN B: Lógica de Forecasting (Predicción del futuro)
        # Calculamos una "tasa de secado" (% de humedad que pierde por hora)
        # Hace más calor o más luz = se seca más rápido. Más humedad en el aire = se seca más lento.
        tasa_secado = (temp_aire * 0.05) + (luz * 0.00002) - (hum_aire * 0.01)
        if tasa_secado < 0.1: 
            tasa_secado = random.uniform(0.1, 0.3) # Siempre hay un mínimo de secado

        # Calculamos cuántas horas faltan para llegar a la línea roja (humedad < 30)
        if hum_tierra <= 30:
            horas_para_estres = 0.0
        else:
            horas_para_estres = (hum_tierra - 30) / tasa_secado

        datos.append({
            "temp_aire": round(temp_aire, 1),
            "hum_aire": round(hum_aire, 1),
            "hum_tierra": round(hum_tierra, 1),
            "ph": round(ph, 1),
            "conductividad": round(conductividad, 1),
            "luz": round(luz, 1),
            "gas": round(gas, 1),
            "label": label,
            "horas_para_estres": round(horas_para_estres, 1)
        })

    df = pd.DataFrame(datos)
    
    # Renombrar tu archivo de reglas para que no interfiera
    ruta_ml = Path("ml_service/ml")
    ruta_ml.mkdir(parents=True, exist_ok=True)
    
    # Guardar el nuevo dataset de entrenamiento
    ruta_csv = ruta_ml / "dataset.csv"
    df.to_csv(ruta_csv, index=False)
    print(f"Dataset sintético generado con éxito en {ruta_csv} con {num_muestras} filas.")
    print("Muestra de los datos generados:")
    print(df.head(10))

if __name__ == "__main__":
    generar_dataset()
