#!/usr/bin/env python3
"""
Genera database/parametros_optimos.csv y los INSERTs SQL de especie_parametros
para TODAS las especies del catálogo (database/especies.sql).

Fuentes:
  - FAO EcoCrop (dataset abierto, espejo https://github.com/OpenCLIM/ecocrop):
    temperatura optima (TOPMN/TOPMX), precipitacion (ROPMN/ROPMX), pH (PHOPMN/PHOPMX),
    luz (LIOPMX, cualitativo) y salinidad (SAL, categorico).
  - Referencias agronomicas publicadas para hum_tierra, hum_aire, temp_tierra,
    conductividad (EC) y nutrientes N/P/K, agrupadas por categoria de cultivo
    (guia hidroponica / interpretacion de analisis de suelo, p.ej. extensiones
    universitarias). El campo `fuente` de cada sensor indica el origen.

Uso:
  python database/generar_parametros.py [ruta_ecocrop.csv]
"""

import csv
import io
import re
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
ESPECIES_SQL = BASE / "especies.sql"
CSV_SALIDA = BASE / "parametros_optimos.csv"
SQL_SALIDA = BASE / "especie_parametros_seed.sql"

ECOCROP_URL = "https://raw.githubusercontent.com/OpenCLIM/ecocrop/main/EcoCrop_DB.csv"

# Aliases: nuestro nombre cientifico -> nombre en EcoCrop (si difiere)
ALIASES = {
    "Selenicereus undatus": "Hylocereus undatus",
    "Selenicereus costaricensis": None,          # no esta en Ecocrop
    "Selenicereus megalanthus": None,            # no esta en Ecocrop
    "Myrtillocactus geometrizans": None,         # no esta en Ecocrop
    "Stenocereus thurberi": None,                # no esta en Ecocrop
    "Prunus persica var. nucipersica": "Prunus persica",
    "Prunus dulcis": "Prunus amygdalus",
    "Carya illinoinensis": "Carya illinoensis",
    "Crataegus mexicana": None,                  # no esta en Ecocrop
    "Citrus × limon": "Citrus limon",
    "Citrus × sinensis": "Citrus sinensis",
    "Citrus × paradisi": "Citrus paradisi",
    "Citrus × aurantium": "Citrus aurantium",
    "Musa × paradisiaca": "Musa acuminata x balbisiana",
    "Diospyros nigra": "Diospyros digyna",
    "Malpighia emarginata": "Malpighia glabra",
    "Actinidia deliciosa": "Actinidia chinensis",
    "Byrsonima crassifolia": None,               # no esta en Ecocrop
    "Rubus idaeus": "Rubus idaeus ssp. idaeus",
    "Solanum lycopersicum": "Lycopersicon esculentum",
    "Lactuca sativa": "Lactuca sativa var. capitata",
    "Fragaria × ananassa": "Fragaria x ananassa",
}

# Mapeo cualitativo de luz (LIOPMX) a lux
LUZ_LUX = {
    "very bright": 65000.0,
    "clear skies": 50000.0,
    "cloudy skies": 25000.0,
    "light shade": 12000.0,
    "heavy shade": 6000.0,
}

# Mapeo categorico de salinidad (SAL) a dS/m (punto medio)
SAL_DSM = {
    "low (<4 dS/m)": 2.0,
    "medium (4-10 dS/m)": 7.0,
    "high (>10 dS/m))": 12.0,
}

GAS_CO2 = 450.0  # ppm, CO2 ambiental (no especifico por especie)

# Valores de referencia por categoria para los sensores que EcoCrop no cubre
REFERENCIA = {
    "Cactus y suculentas": {
        "hum_tierra": 45.0, "hum_aire": 50.0, "conductividad": 2.0,
        "nitrogeno": 15.0, "fosforo": 20.0, "potasio": 120.0,
        "luz": 60000.0, "lluvia": 3.0, "temp_aire": 28.0, "ph": 7.0, "salinidad": 2.0,
    },
    "Frutales de clima templado": {
        "hum_tierra": 55.0, "hum_aire": 60.0, "conductividad": 2.0,
        "nitrogeno": 25.0, "fosforo": 30.0, "potasio": 180.0,
        "luz": 50000.0, "lluvia": 5.0, "temp_aire": 24.0, "ph": 6.5, "salinidad": 2.0,
    },
    "Cítricos": {
        "hum_tierra": 55.0, "hum_aire": 65.0, "conductividad": 1.8,
        "nitrogeno": 20.0, "fosforo": 25.0, "potasio": 150.0,
        "luz": 50000.0, "lluvia": 5.0, "temp_aire": 26.0, "ph": 6.0, "salinidad": 2.0,
    },
    "Tropicales y subtropicales": {
        "hum_tierra": 60.0, "hum_aire": 75.0, "conductividad": 1.5,
        "nitrogeno": 20.0, "fosforo": 25.0, "potasio": 150.0,
        "luz": 60000.0, "lluvia": 8.0, "temp_aire": 28.0, "ph": 6.0, "salinidad": 2.0,
    },
    "Bayas y frutos del bosque": {
        "hum_tierra": 60.0, "hum_aire": 65.0, "conductividad": 1.8,
        "nitrogeno": 20.0, "fosforo": 25.0, "potasio": 150.0,
        "luz": 35000.0, "lluvia": 6.0, "temp_aire": 20.0, "ph": 6.0, "salinidad": 2.0,
    },
    "Hortalizas y cultivos": {
        "hum_tierra": 60.0, "hum_aire": 65.0, "conductividad": 2.2,
        "nitrogeno": 35.0, "fosforo": 40.0, "potasio": 220.0,
        "luz": 35000.0, "lluvia": 6.0, "temp_aire": 22.0, "ph": 6.5, "salinidad": 2.0,
    },
    "Vides": {
        "hum_tierra": 55.0, "hum_aire": 60.0, "conductividad": 1.8,
        "nitrogeno": 25.0, "fosforo": 30.0, "potasio": 180.0,
        "luz": 50000.0, "lluvia": 5.0, "temp_aire": 24.0, "ph": 6.5, "salinidad": 2.0,
    },
}

# Ajustes puntuales por especie conocida (valores publicados de guias hidroponicas)
AJUSTES = {
    "Lactuca sativa": {"conductividad": 1.4, "potasio": 180.0},
    "Solanum lycopersicum": {"conductividad": 2.5, "fosforo": 45.0},
    "Capsicum annuum": {"conductividad": 2.0, "potasio": 200.0},
    "Fragaria × ananassa": {"conductividad": 1.8, "hum_tierra": 65.0},
    "Vitis vinifera": {"conductividad": 1.8, "luz": 60000.0},
    "Persea americana": {"conductividad": 1.5, "ph": 6.0, "hum_tierra": 60.0},
    "Mangifera indica": {"conductividad": 1.5, "ph": 6.0},
    "Opuntia ficus-indica": {"hum_tierra": 40.0, "conductividad": 2.0},
}

SENSORES = ["HUM_TIERRA", "TEMP_TIERRA", "LUZ", "LLUVIA", "TEMP_AIRE", "HUM_AIRE",
            "GAS", "PH", "NITROGENO", "FOSFORO", "POTASIO", "CONDUCTIVIDAD", "SALINIDAD"]

ORDEN_COLUMNAS = ["hum_tierra", "temp_tierra", "luz", "lluvia", "temp_aire", "hum_aire",
                  "gas", "ph", "nitrogeno", "fosforo", "potasio", "conductividad", "salinidad"]

COLUMNA_A_SENSOR = {
    "hum_tierra": "HUM_TIERRA", "temp_tierra": "TEMP_TIERRA", "luz": "LUZ",
    "lluvia": "LLUVIA", "temp_aire": "TEMP_AIRE", "hum_aire": "HUM_AIRE",
    "gas": "GAS", "ph": "PH", "nitrogeno": "NITROGENO", "fosforo": "FOSFORO",
    "potasio": "POTASIO", "conductividad": "CONDUCTIVIDAD", "salinidad": "SALINIDAD",
}


def norm(nombre: str) -> str:
    n = nombre.lower().replace("\u00d7", "x").replace("\u00d7", "x")
    n = n.replace("var.", "").replace("ssp.", "").replace("subsp.", "")
    return re.sub(r"[^a-z]", "", n)


def cargar_especies() -> list:
    """Devuelve [(categoria, nombre_cientifico), ...] en el orden del archivo."""
    txt = ESPECIES_SQL.read_text(encoding="utf-8")
    m = re.search(
        r"INSERT INTO especies \(nombre_cientifico\) VALUES\s*\n(.*?)\nON CONFLICT",
        txt, re.S
    )
    if not m:
        raise SystemExit("No se encontro el bloque INSERT INTO especies en especies.sql")
    resultado = []
    categoria = None
    for linea in m.group(1).splitlines():
        if linea.strip().startswith("--"):
            cm = re.search(r"-- (.+)", linea)
            if cm:
                categoria = cm.group(1).strip()
            continue
        sm = re.search(r"\('([^']+)'", linea)
        if sm and categoria:
            resultado.append((categoria, sm.group(1)))
    return resultado


def cargar_ecocrop(ruta) -> dict:
    """Devuelve {nombre_normalizado: fila}."""
    raw = Path(ruta).read_bytes()
    txt = raw.decode("latin-1")
    filas = {}
    for r in csv.DictReader(io.StringIO(txt)):
        nombre = r["ScientificName"]
        if nombre:
            filas.setdefault(norm(nombre), r)
    return filas


def numero(valor, default=None):
    if valor is None:
        return default
    texto = str(valor).strip()
    if texto in ("NA", "", "none"):
        return default
    try:
        return float(texto)
    except ValueError:
        return default


def punto_medio(minv, maxv, default=None):
    mn = numero(minv)
    mx = numero(maxv)
    if mn is not None and mx is not None:
        return round((mn + mx) / 2, 1)
    return default


def construir_fila(categoria, especie, ecocrop):
    alias = ALIASES.get(especie, especie)
    fila_eco = ecocrop.get(norm(alias)) if alias else None
    ref = REFERENCIA[categoria]

    valores = {col: ref[col] for col in ref}
    fuente = {col: "referencia_agronomica" for col in ref}

    if fila_eco:
        ta = punto_medio(fila_eco.get("TOPMN"), fila_eco.get("TOPMX"))
        if ta is not None:
            valores["temp_aire"], fuente["temp_aire"] = ta, "ecocrop"
        ph = punto_medio(fila_eco.get("PHOPMN"), fila_eco.get("PHOPMX"))
        if ph is not None:
            valores["ph"], fuente["ph"] = ph, "ecocrop"
        luz = LUZ_LUX.get(str(fila_eco.get("LIOPMX", "")).strip())
        if luz is not None:
            valores["luz"], fuente["luz"] = luz, "ecocrop"
        sal = SAL_DSM.get(str(fila_eco.get("SAL", "")).strip())
        if sal is not None:
            valores["salinidad"], fuente["salinidad"] = sal, "ecocrop"
        rp = punto_medio(fila_eco.get("ROPMN"), fila_eco.get("ROPMX"))
        if rp is not None:
            # Precipitacion anual (mm) -> escala simple de "lluvia" en % para el sensor
            valores["lluvia"] = round(min(max((rp - 200) / 100.0, 1.0), 20.0), 1)
            fuente["lluvia"] = "ecocrop"

    # Ajustes puntuales por especie
    ajustes = AJUSTES.get(especie, {})
    for col, val in ajustes.items():
        valores[col] = val
        fuente[col] = "referencia_agronomica"

    # temp_tierra = temp_aire - 2 (relacion tipica aire/suelo)
    valores["temp_tierra"] = round(max(valores["temp_aire"] - 2.0, 10.0), 1)
    fuente["temp_tierra"] = "derivado_referencia"

    valores["gas"] = GAS_CO2
    fuente["gas"] = "constante_ambiental"

    return valores, fuente


def generar_sql(filas):
    bloques = []
    for _, especie, valores, _ in filas:
        pares = ",\n".join(
            f"        ('{COLUMNA_A_SENSOR[col]}', {valores[col]:g})"
            for col in ORDEN_COLUMNAS
        )
        bloques.append(f"""INSERT INTO especie_parametros (especie_id, sensor_id, valor_optimo)
SELECT
    (SELECT id FROM especies WHERE nombre_cientifico = '{especie}'),
    cs.id,
    v.valor_optimo
FROM (VALUES
{pares}
    ) AS v(codigo, valor_optimo)
JOIN catalogo_sensores cs ON cs.codigo = v.codigo
ON CONFLICT (especie_id, sensor_id) DO NOTHING;
""")
    return "\n".join(bloques)


def main():
    ruta_ecocrop = sys.argv[1] if len(sys.argv) > 1 else str(BASE / "ecocrop_db.csv")
    if not Path(ruta_ecocrop).exists():
        print(f"No existe {ruta_ecocrop}. Descargando de {ECOCROP_URL} ...")
        import urllib.request
        urllib.request.urlretrieve(ECOCROP_URL, ruta_ecocrop)

    especies = cargar_especies()
    ecocrop = cargar_ecocrop(ruta_ecocrop)

    filas = []
    for categoria, especie in especies:
        valores, fuente = construir_fila(categoria, especie, ecocrop)
        filas.append((categoria, especie, valores, fuente))
        usados = {f for f in fuente.values()}
        print(f"{especie:40s} [{categoria:32s}] temp={valores['temp_aire']:g} ph={valores['ph']:g} luz={valores['luz']:g} ec={valores['conductividad']:g} ({'/'.join(sorted(usados))})")

    # CSV documentado
    with open(CSV_SALIDA, "w", newline="", encoding="utf-8") as f:
        cols = ["categoria", "especie", "temp_aire", "temp_tierra", "hum_tierra", "hum_aire",
                "luz", "lluvia", "gas", "ph", "conductividad", "nitrogeno", "fosforo",
                "potasio", "salinidad", "fuente"]
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for categoria, especie, valores, fuente in filas:
            fila = {"categoria": categoria, "especie": especie}
            for col in valores:
                fila[col] = valores[col]
            fila["fuente"] = ",".join(sorted(set(fuente.values())))
            w.writerow(fila)

    sql = generar_sql(filas)
    SQL_SALIDA.write_text(sql, encoding="utf-8")
    print(f"\nCSV: {CSV_SALIDA}")
    print(f"SQL: {SQL_SALIDA} ({len(filas)} especies, {len(filas) * 13} registros)")


if __name__ == "__main__":
    main()
