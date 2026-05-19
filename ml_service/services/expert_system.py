from pyswip import Prolog
import os
import threading

# Lock para evitar condiciones de carrera con pyswip (no es thread-safe)
_prolog_lock = threading.Lock()

# Ruta absoluta al archivo .pl (se resuelve una sola vez al cargar el módulo)
_BASE_PATH = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_PL_FILE = os.path.join(_BASE_PATH, "prolog", "reglas_enfermedades.pl")
_PL_PLANTAS_FILE = os.path.join(_BASE_PATH, "prolog", "reglas_plantas.pl")


def _decode(val):
    """Convierte bytes a str si es necesario (compatibilidad entre versiones de pyswip)."""
    if isinstance(val, bytes):
        return val.decode("utf-8")
    return str(val)


def diagnosticar(sintomas_si: list, sintomas_no: list, sintomas_desconocidos: list = []) -> dict:
    """
    Crea una sesión Prolog fresca por cada petición para evitar
    contaminación de estado entre llamadas concurrentes.
    """
    with _prolog_lock:
        try:
            prolog = Prolog()

            if not os.path.exists(_PL_FILE):
                return {"tipo": "error", "valor": f"No se encontró la base de conocimiento en {_PL_FILE}"}

            # Cargar la base de conocimiento en esta sesión
            prolog.consult(_PL_FILE)

            # Limpiar la memoria global de PySWIP de peticiones anteriores
            list(prolog.query("limpiar"))

            # Inyectar síntomas confirmados
            for s in sintomas_si:
                list(prolog.query(f"assertz(si({s}))"))

            # Inyectar síntomas negados
            for s in sintomas_no:
                list(prolog.query(f"assertz(no({s}))"))

            # Inyectar síntomas desconocidos
            for s in sintomas_desconocidos:
                list(prolog.query(f"assertz(desconocido({s}))"))

            # Buscar diagnóstico
            enfermedades = list(prolog.query("enfermedad(X)"))
            if enfermedades:
                nombres = list(set([_decode(e["X"]) for e in enfermedades]))
                return {"tipo": "resultado", "valor": ", ".join(nombres)}

            # Sin diagnóstico aún: buscar la siguiente pregunta pendiente
            preguntas = list(prolog.query("pregunta_actual(S)"))
            if preguntas:
                return {"tipo": "pregunta", "valor": _decode(preguntas[0]["S"])}

            # No hay más preguntas ni diagnóstico
            return {"tipo": "resultado", "valor": "Desconocida"}

        except Exception as e:
            import traceback
            traceback.print_exc()
            return {"tipo": "error", "valor": str(e)}


def adivinar_planta(caracteristicas_si: list, caracteristicas_no: list, caracteristicas_desconocidas: list = []) -> dict:
    """
    Inferencia de sistema experto Prolog para adivinar en qué planta piensa el usuario.
    """
    with _prolog_lock:
        try:
            prolog = Prolog()

            if not os.path.exists(_PL_PLANTAS_FILE):
                return {"tipo": "error", "valor": f"No se encontró la base de conocimiento en {_PL_PLANTAS_FILE}"}

            # Cargar la base de conocimiento en esta sesión
            prolog.consult(_PL_PLANTAS_FILE)

            # Limpiar la memoria global de PySWIP de peticiones anteriores
            list(prolog.query("limpiar"))

            # Inyectar características confirmadas
            for c in caracteristicas_si:
                list(prolog.query(f"assertz(si({c}))"))

            # Inyectar características negadas
            for c in caracteristicas_no:
                list(prolog.query(f"assertz(no({c}))"))

            # Inyectar características desconocidas
            for c in caracteristicas_desconocidas:
                list(prolog.query(f"assertz(desconocido({c}))"))

            # Buscar planta
            plantas = list(prolog.query("planta(X)"))
            if plantas:
                return {"tipo": "resultado", "valor": _decode(plantas[0]["X"])}

            # Sin respuesta aún: buscar la siguiente pregunta pendiente
            preguntas = list(prolog.query("pregunta_actual(S)"))
            if preguntas:
                return {"tipo": "pregunta", "valor": _decode(preguntas[0]["S"])}

            # No hay más preguntas ni diagnóstico
            return {"tipo": "resultado", "valor": "Desconocida"}

        except Exception as e:
            import traceback
            traceback.print_exc()
            return {"tipo": "error", "valor": str(e)}
