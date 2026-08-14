import pandas as pd
from sqlalchemy import text
from sqlalchemy.orm import Session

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

            # Opcional: Convertir a string para evitar que FastAPI lo normalice de nuevo a UTC al serializar
            df['tiempo'] = df['tiempo'].dt.strftime('%Y-%m-%d %H:%M:%S')

        return df