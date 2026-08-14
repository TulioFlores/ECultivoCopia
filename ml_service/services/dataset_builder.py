import pandas as pd
from sqlalchemy import text
from sqlalchemy.orm import Session

# Sensores base registrados en perfiles_medicion (13 en total)
SENSORES_BASE = [
    "temp_aire", "hum_aire", "hum_tierra", "temp_tierra", "ph",
    "conductividad", "luz", "gas", "lluvia", "nitrogeno",
    "fosforo", "potasio", "salinidad"
]

SUFIJOS_TENDENCIA = ["delta_1h", "delta_6h", "media_movil_3h", "desviacion_estandar_6h"]

# Mapeo de códigos del catálogo de sensores (especie_parametros) a las columnas de perfiles_medicion
CODIGO_A_COLUMNA = {
    "HUM_TIERRA": "hum_tierra",
    "TEMP_TIERRA": "temp_tierra",
    "LUZ": "luz",
    "LLUVIA": "lluvia",
    "TEMP_AIRE": "temp_aire",
    "HUM_AIRE": "hum_aire",
    "GAS": "gas",
    "PH": "ph",
    "NITROGENO": "nitrogeno",
    "FOSFORO": "fosforo",
    "POTASIO": "potasio",
    "CONDUCTIVIDAD": "conductividad",
    "SALINIDAD": "salinidad",
}

class DatasetBuilder:

    @staticmethod
    def agregar_features_temporales(df: pd.DataFrame) -> pd.DataFrame:
        """
        Extrae features temporales de la columna 'tiempo':
        hora_dia (0-23), dia_semana (0-6, 0=Lunes), mes (1-12),
        es_hora_pico_sol (10am-4pm) y es_noche (según el sensor de luz).
        """
        if df is None or df.empty or 'tiempo' not in df.columns:
            return df

        t = pd.to_datetime(df['tiempo'])

        df['hora_dia'] = t.dt.hour.astype(int)
        df['dia_semana'] = t.dt.dayofweek.astype(int)
        df['mes'] = t.dt.month.astype(int)
        df['es_hora_pico_sol'] = ((t.dt.hour >= 10) & (t.dt.hour <= 16)).astype(int)

        # es_noche se deriva del sensor de luz (luz < 1000 lx = de noche)
        if 'luz' in df.columns:
            df['es_noche'] = (df['luz'] < 1000).astype(int)
        else:
            df['es_noche'] = 0

        return df

    @staticmethod
    def agregar_features_tendencia(df: pd.DataFrame) -> pd.DataFrame:
        """
        Por cada sensor base calcula 4 features de tendencia usando ventanas de tiempo:
        delta_1h (cambio en la última hora), delta_6h (cambio en las últimas 6 horas),
        media_movil_3h (promedio de las últimas 3 horas) y
        desviacion_estandar_6h (desviación estándar de las últimas 6 horas).
        """
        if df is None or df.empty or 'tiempo' not in df.columns:
            return df

        sensores = [c for c in SENSORES_BASE if c in df.columns]
        if not sensores:
            return df

        df['tiempo'] = pd.to_datetime(df['tiempo'])

        # Orden cronológico ascendente (las ventanas de tiempo lo requieren)
        df_ordenado = df.sort_values('tiempo').reset_index(drop=True)
        idx = df_ordenado.set_index('tiempo')

        derivadas = pd.DataFrame(index=df_ordenado.index)
        for col in sensores:
            s = idx[col].astype(float)
            valores_s = s.to_numpy()
            valor_hace_1h = s.asof(s.index - pd.Timedelta(hours=1)).to_numpy()
            valor_hace_6h = s.asof(s.index - pd.Timedelta(hours=6)).to_numpy()
            derivadas[f"{col}_delta_1h"] = valores_s - valor_hace_1h
            derivadas[f"{col}_delta_6h"] = valores_s - valor_hace_6h
            derivadas[f"{col}_media_movil_3h"] = s.rolling('3h', min_periods=1).mean().to_numpy()
            derivadas[f"{col}_desviacion_estandar_6h"] = s.rolling('6h', min_periods=2).std().to_numpy()

        # Reordenar las features derivadas al orden original del dataframe
        perm = df['tiempo'].argsort().to_numpy()
        df = df.reset_index(drop=True)
        for col in derivadas.columns:
            df[col] = derivadas[col].iloc[perm].values

        return df

    @staticmethod
    def obtener_optimos(db, dispositivo_id) -> dict:
        """
        Devuelve {codigo_sensor: valor_optimo} de la especie del dispositivo
        a partir de especie_parametros (seed.sql). Vacío si no hay especie o parámetros.
        """
        try:
            query = text("""
                SELECT cs.codigo, ep.valor_optimo
                FROM especie_parametros ep
                JOIN catalogo_sensores cs ON cs.id = ep.sensor_id
                WHERE ep.especie_id = (
                    SELECT especie_id FROM dispositivos WHERE id = :dispositivo_id
                )
            """)
            filas = db.execute(query, {"dispositivo_id": str(dispositivo_id)}).fetchall()
            return {fila[0]: float(fila[1]) for fila in filas}
        except Exception:
            return {}

    @staticmethod
    def etiquetar_por_optimos(df: pd.DataFrame, optimos: dict) -> pd.DataFrame:
        """
        Etiqueta las filas SIN etiqueta ('label' nula) usando los valores óptimos
        de la especie del dispositivo. Los umbrales aproximan el criterio del
        dataset sintético pero centrado en los óptimos reales de cada especie.
        Las filas que ya tienen etiqueta se conservan tal cual.
        """
        if df is None or df.empty or not optimos:
            return df
        if 'label' not in df.columns:
            df['label'] = None

        def _decidir(row):
            h = row.get('hum_tierra')
            oh = optimos.get('HUM_TIERRA')
            if h is not None and oh:
                if h < 0.75 * oh:
                    return 'estres_hidrico'
                if h > 1.20 * oh:
                    return 'exceso_humedad'

            l = row.get('luz')
            ol = optimos.get('LUZ')
            if l is not None and ol and l < 0.30 * ol:
                return 'poca_luz'

            p = row.get('ph')
            op = optimos.get('PH')
            if p is not None and op and abs(p - op) > 0.7:
                return 'alerta_ph'

            g = row.get('gas')
            og = optimos.get('GAS')
            if g is not None and og and g > 1.50 * og:
                return 'alerta_gas'

            return 'normal'

        mascara = df['label'].isna()
        if mascara.any():
            df.loc[mascara, 'label'] = df.loc[mascara].apply(_decidir, axis=1)
        return df

    @staticmethod
    def build(db: Session, dispositivo_id: str, dias: int = 30) -> pd.DataFrame:
        query = text("""
            SELECT
                pm.tiempo,
                pm.hum_tierra,
                pm.temp_tierra,
                pm.luz,
                pm.lluvia,
                pm.temp_aire,
                pm.hum_aire,
                pm.gas,
                pm.ph,
                pm.nitrogeno,
                pm.fosforo,
                pm.potasio,
                pm.conductividad,
                pm.salinidad,
                et.label
            FROM perfiles_medicion pm

            LEFT JOIN etiquetas_entrenamiento et
                ON  pm.dispositivo_id = et.dispositivo_id
                AND pm.tiempo = et.tiempo
            WHERE pm.dispositivo_id = :dispositivo_id
              AND pm.tiempo >= NOW() - make_interval(days => :dias)
            ORDER BY pm.tiempo DESC
        """)

        df = pd.read_sql(query, db.bind, params={
            "dispositivo_id": dispositivo_id,
            "dias": dias
        })

        # Etiquetar las filas sin etiqueta usando los valores óptimos de la especie
        optimos = DatasetBuilder.obtener_optimos(db, dispositivo_id)
        if optimos:
            df = DatasetBuilder.etiquetar_por_optimos(df, optimos)

        # Convertir a zona horaria de México antes de enviar al JSON
        if not df.empty and 'tiempo' in df.columns:
            # Primero nos aseguramos de que sea datetime
            df['tiempo'] = pd.to_datetime(df['tiempo'])
            # Si tiene zona horaria (UTC), la convertimos. Si no, la localizamos.
            if df['tiempo'].dt.tz is not None:
                df['tiempo'] = df['tiempo'].dt.tz_convert('America/Mexico_City')
            else:
                df['tiempo'] = df['tiempo'].dt.tz_localize('UTC').dt.tz_convert('America/Mexico_City')

            # Features temporales derivadas del momento de la medición
            df = DatasetBuilder.agregar_features_temporales(df)

            # Features de tendencia por sensor (deltas, media móvil, desviación)
            df = DatasetBuilder.agregar_features_tendencia(df)

            # Opcional: Convertir a string para evitar que FastAPI lo normalice de nuevo a UTC al serializar
            df['tiempo'] = df['tiempo'].dt.strftime('%Y-%m-%d %H:%M:%S')

        return df