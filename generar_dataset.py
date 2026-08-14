import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta
from pathlib import Path

def generar_dataset():
    num_muestras = 20000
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

        # Nuevas variables agronómicas (rangos reales de cultivos)
        temp_tierra = random.uniform(14, 28)              # °C, temperatura del suelo
        lluvia = random.uniform(0, 15)                    # mm/día, precipitación
        nitrogeno = random.uniform(20, 200)               # ppm NO3-N
        fosforo = random.uniform(10, 80)                  # ppm P (Olsen)
        potasio = random.uniform(100, 400)                # ppm K disponible
        salinidad = random.uniform(0.2, 3.5)              # dS/m, CE del suelo

        label = "normal"

        # Inyectar anomalías (Forzar a que crucen la línea roja según tu tabla)
        # Distribución objetivo (balanceada): ninguna clase por debajo del 12%.
        # Se sobremuestrean las clases minoritarias (poca_luz, alerta_ph, alerta_gas)
        # hasta alcanzar el 15% cada una y se submuestra la mayoría "normal" al 22%.
        # Objetivo: normal=22%, estres_hidrico=18%, exceso_humedad=15%, poca_luz=15%, alerta_ph=15%, alerta_gas=15%
        prob = random.random()

        if prob < 0.18:
            # Estrés hídrico (hum_tierra < 30%)
            hum_tierra = random.uniform(5, 29)
            lluvia = random.uniform(0, 2)                 # escasez de lluvia
            temp_tierra = random.uniform(18, 32)          # suelo caliente y seco
            salinidad = random.uniform(1.5, 4.0)          # sales se concentran al secarse
            label = "estres_hidrico"

        elif prob < 0.33:
            # Exceso de humedad (hum_tierra > 85%)
            hum_tierra = random.uniform(86, 100)
            lluvia = random.uniform(20, 60)               # lluvias intensas
            nitrogeno = random.uniform(10, 60)            # lixiviación de nitrógeno
            label = "exceso_humedad"

        elif prob < 0.48:
            # Poca luz (luz < 2000 lx)
            luz = random.uniform(0, 1999)
            temp_tierra = random.uniform(12, 18)          # suelo frío sin radiación
            label = "poca_luz"

        elif prob < 0.63:
            # Riesgo químico / pH Anormal (< 5.5 o > 7.5)
            if random.random() < 0.5:
                ph = random.uniform(0, 5.4)
            else:
                ph = random.uniform(7.6, 14)
            # pH extremo limita la disponibilidad de nutrientes
            nitrogeno = random.uniform(10, 60)
            fosforo = random.uniform(2, 15)
            potasio = random.uniform(40, 120)
            label = "alerta_ph"

        elif prob < 0.78:
            # Peligro Gas / Putrefacción (> 2000 ppm)
            gas = random.uniform(2001, 5000)
            salinidad = random.uniform(1.0, 3.0)
            label = "alerta_gas"

        # Para el resto (prob >= 0.78), se mantiene en "normal"
        # pero forzamos a que estén dentro de los rangos ideales de tu tabla para que la IA reconozca lo perfecto.
        if label == "normal":
            temp_aire = random.uniform(18, 26)
            hum_aire = random.uniform(50, 70)
            hum_tierra = random.uniform(60, 80)
            ph = random.uniform(6.0, 6.8)
            conductividad = random.uniform(1000, 2500)
            luz = random.uniform(10000, 30000)
            gas = random.uniform(400, 800)
            temp_tierra = random.uniform(15, 24)
            lluvia = random.uniform(0, 10)
            nitrogeno = random.uniform(40, 120)
            fosforo = random.uniform(15, 50)
            potasio = random.uniform(120, 300)
            salinidad = random.uniform(0.3, 1.5)

        # OPCIÓN B: Lógica de Forecasting (Predicción del futuro)
        # Calculamos una "tasa de secado" (% de humedad que pierde por hora)
        # Hace más calor o más luz = se seca más rápido. Más humedad en el aire = se seca más lento.
        tasa_secado = (temp_aire * 0.05) + (luz * 0.00002) - (hum_aire * 0.01)
        if tasa_secado < 0.1:
            tasa_secado = random.uniform(0.1, 0.3) # Siempre hay un mínimo de secado

        # Timestamp sintético: cobertura uniforme de ~2 años para que las features
        # temporales (hora, día de semana, mes, pico de sol) tengan todas sus variantes.
        tiempo = datetime(2024, 1, 1) + timedelta(
            days=random.uniform(0, 730),
            hours=random.uniform(0, 24),
            minutes=random.uniform(0, 60),
            seconds=random.uniform(0, 60)
        )

        # Calculamos cuántas horas faltan para llegar a la línea roja (humedad < 30)
        if hum_tierra <= 30:
            horas_para_estres = 0.0
        else:
            horas_para_estres = (hum_tierra - 30) / tasa_secado

        datos.append({
            "tiempo": tiempo,
            "temp_aire": round(temp_aire, 1),
            "hum_aire": round(hum_aire, 1),
            "hum_tierra": round(hum_tierra, 1),
            "temp_tierra": round(temp_tierra, 1),
            "ph": round(ph, 1),
            "conductividad": round(conductividad, 1),
            "luz": round(luz, 1),
            "gas": round(gas, 1),
            "lluvia": round(lluvia, 1),
            "nitrogeno": round(nitrogeno, 1),
            "fosforo": round(fosforo, 1),
            "potasio": round(potasio, 1),
            "salinidad": round(salinidad, 2),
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
    print(f"Columnas: {list(df.columns)}")

    # Imprimir la distribución final de clases (criterio de aceptación)
    print("\nDistribución final de clases:")
    dist = df["label"].value_counts()
    for clase, conteo in dist.items():
        print(f"  {clase}: {conteo} muestras ({conteo / num_muestras * 100:.1f}%)")

    min_pct = dist.min() / num_muestras * 100
    print(f"\nClase con menor proporción: {dist.idxmin()} ({min_pct:.1f}%)")
    if min_pct < 12.0:
        print("ADVERTENCIA: hay clases por debajo del 12%, el balanceo no es suficiente.")
    else:
        print("OK: ninguna clase tiene menos del 12% del dataset.")

    print("Muestra de los datos generados:")
    print(df.head(10))

if __name__ == "__main__":
    generar_dataset()
