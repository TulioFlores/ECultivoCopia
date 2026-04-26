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
                et.label
            FROM perfiles_medicion pm
            LEFT JOIN etiquetas_entrenamiento et
                ON  pm.dispositivo_id = et.dispositivo_id
                AND pm.tiempo = et.tiempo
            WHERE pm.dispositivo_id = :dispositivo_id
              AND pm.tiempo >= NOW() - make_interval(days => :dias)
            ORDER BY pm.tiempo ASC
        """)

        df = pd.read_sql(query, db.bind, params={
            "dispositivo_id": dispositivo_id,
            "dias": dias
        })

        return df