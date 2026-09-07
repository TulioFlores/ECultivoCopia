"""Control nutricional basado en NPK y los parametros agronomicos de la especie.

Este controlador no se entrena aun porque el dataset no contiene dosis aplicadas
ni la respuesta posterior del cultivo. Mientras se recopilan esos datos, usa una
politica conservadora y explicable que puede sustituirse por un modelo supervisado.
"""

from __future__ import annotations

from typing import Any

import numpy as np


NUTRIENTES = {
    "NITROGENO": {"columna": "nitrogeno", "canal": 1, "nombre": "nitrogeno", "accion": "FERTILIZAR_N"},
    "FOSFORO": {"columna": "fosforo", "canal": 2, "nombre": "fosforo", "accion": "FERTILIZAR_P"},
    "POTASIO": {"columna": "potasio", "canal": 3, "nombre": "potasio", "accion": "FERTILIZAR_K"},
}


def _numero(valor: Any) -> float | None:
    try:
        if valor is None or not np.isfinite(float(valor)):
            return None
        return float(valor)
    except (TypeError, ValueError):
        return None


class FertilizationController:
    """Calcula una recomendacion de fertilizacion segura y auditable."""

    @staticmethod
    def recomendar(perfil, valor_optimo: dict | None = None, historial=None) -> dict:
        resultado = {
            "accion": "MANTENER",
            "nutriente": None,
            "canal": None,
            "dosis_ml": 0.0,
            "duracion_ms": 0,
            "confianza": 0.0,
            "motivo": "NPK dentro del rango objetivo o sin parametros de especie.",
        }

        if not valor_optimo:
            resultado["motivo"] = "No hay valores optimos de NPK configurados para la especie."
            return resultado

        humedad = _numero(getattr(perfil, "hum_tierra", None))
        ph = _numero(getattr(perfil, "ph", None))
        salinidad = _numero(getattr(perfil, "salinidad", None))
        humedad_optima = _numero(valor_optimo.get("HUM_TIERRA"))
        ph_optimo = _numero(valor_optimo.get("PH"))
        salinidad_optima = _numero(valor_optimo.get("SALINIDAD"))

        # No fertilizar suelo seco: primero debe recuperarse la humedad.
        if humedad is not None and humedad_optima and humedad < humedad_optima * 0.70:
            resultado["motivo"] = "Aplicacion bloqueada: humedad del suelo demasiado baja."
            return resultado

        # El fertilizante puede empeorar un problema de pH o acumulacion de sales.
        if ph is not None and ph_optimo and abs(ph - ph_optimo) > 0.70:
            resultado["motivo"] = "Aplicacion bloqueada: pH fuera del rango seguro."
            return resultado
        if salinidad is not None and salinidad_optima and salinidad > salinidad_optima * 1.25:
            resultado["motivo"] = "Aplicacion bloqueada: salinidad elevada."
            return resultado

        candidatos = []
        for codigo, config in NUTRIENTES.items():
            actual = _numero(getattr(perfil, config["columna"], None))
            optimo = _numero(valor_optimo.get(codigo))
            if actual is None or not optimo or optimo <= 0:
                continue

            deficit = max(0.0, (optimo - actual) / optimo)
            tendencia = 0.0
            if historial is not None and config["columna"] in getattr(historial, "columns", []):
                serie = historial[config["columna"]].astype(float).dropna()
                if len(serie) >= 4:
                    referencia = float(serie.iloc[:-1].tail(min(8, len(serie) - 1)).mean())
                    if referencia > 0:
                        tendencia = max(0.0, (referencia - actual) / referencia)

            # El deficit manda; una caida reciente solo aumenta la prioridad.
            prioridad = deficit + min(tendencia, 0.20) * 0.5
            candidatos.append((prioridad, deficit, tendencia, codigo, config, actual, optimo))

        if not candidatos:
            return resultado

        prioridad, deficit, tendencia, codigo, config, actual, optimo = max(candidatos)
        if deficit < 0.15:
            return resultado

        confianza = min(0.95, 0.55 + deficit * 1.15 + tendencia * 0.35)
        dosis_ml = min(30.0, max(5.0, round(5.0 + deficit * 50.0, 1)))
        duracion_ms = int(dosis_ml * 1000)

        resultado.update({
            "accion": config["accion"],
            "nutriente": config["nombre"],
            "canal": config["canal"],
            "dosis_ml": dosis_ml,
            "duracion_ms": duracion_ms,
            "confianza": round(confianza, 4),
            "motivo": (
                f"Deficit estimado de {config['nombre']}: {deficit:.1%} "
                f"(actual {actual:.2f}, objetivo {optimo:.2f})."
            ),
        })
        return resultado
