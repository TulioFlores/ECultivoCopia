import pandas as pd
from sqlalchemy import text
from sqlalchemy.orm import Session

class DatasetBuilder:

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
            
            # Opcional: Convertir a string para evitar que FastAPI lo normalice de nuevo a UTC al serializar
            df['tiempo'] = df['tiempo'].dt.strftime('%Y-%m-%d %H:%M:%S')

        return df