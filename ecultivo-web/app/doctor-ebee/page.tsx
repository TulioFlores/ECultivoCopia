"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Stethoscope, RefreshCw, CheckCircle, XCircle, HelpCircle, AlertTriangle } from "lucide-react";

// Apunta al endpoint correcto de tu ml_service
const API_URL = "/api/expert/diagnosticar";

type BeeState = "normal" | "thinking" | "celebrating" | "unknown_result";

export default function DoctorEbeePage() {
  const [sintomasSi, setSintomasSi] = useState<string[]>([]);
  const [sintomasNo, setSintomasNo] = useState<string[]>([]);
  const [sintomasDesconocidos, setSintomasDesconocidos] = useState<string[]>([]);
  const [currentSymptom, setCurrentSymptom] = useState<string | null>(null);
  const [disease, setDisease] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [beeState, setBeeState] = useState<BeeState>("thinking");
  const [visualBeeState, setVisualBeeState] = useState<BeeState>("thinking");
  const [isFading, setIsFading] = useState(false);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const askDiagnosis = useCallback(async (si: string[], no: string[], desconocidos: string[]) => {
    setLoading(true);
    setBeeState("thinking");
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sintomas_si: si,
          sintomas_no: no,
          sintomas_desconocidos: desconocidos,
        }),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => "(sin cuerpo)");
        console.error(`API error ${response.status} ${response.statusText}:`, body);
        throw new Error(`Error ${response.status}: ${body}`);
      }

      const data = await response.json();

      if (data.tipo === "resultado") {
        setDisease(data.valor);
        setCurrentSymptom(null);
        setBeeState(data.valor === "Desconocida" ? "unknown_result" : "celebrating");
      } else if (data.tipo === "pregunta") {
        setCurrentSymptom(data.valor);
        setDisease(null);
        setBeeState("normal");
      } else {
        setError("Respuesta desconocida del servidor.");
      }
    } catch (e) {
      console.error(e);
      setError("No se pudo conectar con el servidor. Asegúrate de que Docker esté encendido.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Ejecuta la consulta cada vez que cambien los síntomas
  useEffect(() => {
    askDiagnosis(sintomasSi, sintomasNo, sintomasDesconocidos);
  }, [sintomasSi, sintomasNo, sintomasDesconocidos, askDiagnosis]);

  // Transición suave de imagen de la abeja
  useEffect(() => {
    if (beeState !== visualBeeState) {
      setIsFading(true);
      const timer = setTimeout(() => {
        setVisualBeeState(beeState);
        setIsFading(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [beeState, visualBeeState]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const answerQuestion = (type: "si" | "no" | "desconocido") => {
    if (!currentSymptom || beeState === "thinking") return;
    setBeeState("thinking");
    timeoutRef.current = setTimeout(() => {
      if (type === "si") setSintomasSi((prev) => prev.includes(currentSymptom!) ? prev : [...prev, currentSymptom!]);
      else if (type === "no") setSintomasNo((prev) => prev.includes(currentSymptom!) ? prev : [...prev, currentSymptom!]);
      else setSintomasDesconocidos((prev) => prev.includes(currentSymptom!) ? prev : [...prev, currentSymptom!]);
    }, 800);
  };

  const restart = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setSintomasSi([]);
    setSintomasNo([]);
    setSintomasDesconocidos([]);
    setDisease(null);
    setCurrentSymptom(null);
    setError(null);
    setBeeState("thinking");
  };

  const formatText = (text: string) => {
    if (!text) return "";
    return text.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  };

  const getBeeImage = (state: BeeState) => {
    switch (state) {
      case "thinking": return "/expertSystem/bee-pensando.png";
      case "celebrating": return "/expertSystem/bee-diagnostic.png";
      case "unknown_result": return "/expertSystem/bee.png";
      default: return "/expertSystem/bee-normal.jpeg";
    }
  };

  const questionsAnswered = sintomasSi.length + sintomasNo.length + sintomasDesconocidos.length;

  return (
    <div className="min-h-screen bg-bg-main">
      <Navbar />

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-surface border border-outline-subtle rounded-full px-4 py-1.5 mb-4">
            <Stethoscope size={16} className="text-brand-main" />
            <span className="text-sm font-medium text-content-muted">Sistema Experto de Plagas y Enfermedades</span>
          </div>
          <h1 className="text-4xl font-extrabold text-content-main mb-2 tracking-tight">
            Dr. <span className="text-brand-main">Ebee</span>
          </h1>
          <p className="text-content-muted text-base">
            Responde las preguntas y diagnosticaré qué le pasa a tu planta
          </p>
        </div>

        {/* Card principal */}
        <div className="bg-surface rounded-3xl shadow-lg border border-outline-subtle overflow-hidden">

          {/* Barra de progreso */}
          <div className="h-1.5 bg-outline-subtle w-full">
            <div
              className="h-full bg-brand-main transition-all duration-500 rounded-full"
              style={{ width: questionsAnswered > 0 ? `${Math.min(questionsAnswered * 8, 95)}%` : "5%" }}
            />
          </div>

          <div className="p-8 flex flex-col items-center">

            {/* Imagen de la abeja con transición */}
            <div className="relative w-40 h-40 mb-6">
              <img
                src={getBeeImage(visualBeeState)}
                alt="Dr. Ebee"
                className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${isFading ? "opacity-0" : "opacity-100"}`}
                style={{ mixBlendMode: "multiply" }}
              />
              <img
                src={getBeeImage(beeState)}
                alt="Dr. Ebee"
                className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${isFading ? "opacity-100" : "opacity-0"}`}
                style={{ mixBlendMode: "multiply" }}
              />
            </div>

            {/* Contenido dinámico */}
            <div className="w-full min-h-[200px] flex flex-col justify-center items-center">

              {/* Error */}
              {error && (
                <div className="w-full text-center">
                  <AlertTriangle size={48} className="mx-auto mb-3 text-yellow-500" />
                  <p className="text-lg font-semibold text-content-main mb-1">Error de conexión</p>
                  <p className="text-sm text-content-muted mb-6">{error}</p>
                  <button
                    onClick={restart}
                    className="inline-flex items-center gap-2 btn-submit px-6 py-3 rounded-xl w-auto"
                  >
                    <RefreshCw size={16} />
                    Reintentar
                  </button>
                </div>
              )}

              {/* Cargando */}
              {loading && !error && (
                <div className="text-center">
                  <div className="w-8 h-8 border-4 border-outline-subtle border-t-brand-main rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-content-muted text-sm animate-pulse">Dr. Ebee está analizando...</p>
                </div>
              )}

              {/* Pregunta actual */}
              {!loading && !error && currentSymptom && (
                <div className="w-full">
                  <p className="text-xs font-semibold uppercase tracking-widest text-content-muted mb-3 text-center">
                    Pregunta {questionsAnswered + 1}
                  </p>
                  <p className="text-xl font-semibold text-content-main text-center leading-snug mb-8">
                    ¿La planta presenta{" "}
                    <span className="text-brand-main">{formatText(currentSymptom).toLowerCase()}</span>?
                  </p>

                  <div className="flex flex-col gap-3">
                    <div className="flex gap-3">
                      <button
                        id="answer-yes"
                        onClick={() => answerQuestion("si")}
                        disabled={beeState === "thinking"}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white bg-brand-main hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                      >
                        <CheckCircle size={18} />
                        Sí
                      </button>
                      <button
                        id="answer-no"
                        onClick={() => answerQuestion("no")}
                        disabled={beeState === "thinking"}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-white bg-error-main hover:opacity-90 transition-all active:scale-95 disabled:opacity-50"
                      >
                        <XCircle size={18} />
                        No
                      </button>
                    </div>
                    <button
                      id="answer-unknown"
                      onClick={() => answerQuestion("desconocido")}
                      disabled={beeState === "thinking"}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-content-muted bg-outline-subtle hover:bg-surface-hover transition-all active:scale-95 disabled:opacity-50 border border-outline-strong text-sm"
                    >
                      <HelpCircle size={16} />
                      No lo sé / No estoy seguro
                    </button>
                  </div>
                </div>
              )}

              {/* Resultado */}
              {!loading && !error && disease && (
                <div className="w-full text-center">
                  {disease === "Desconocida" ? (
                    <>
                      <p className="text-lg font-semibold text-content-muted mb-1">
                        No pude determinar el problema.
                      </p>
                      <p className="text-sm text-content-muted mb-6">
                        Los síntomas no coinciden con ningún diagnóstico conocido.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold uppercase tracking-widest text-content-muted mb-2">
                        Diagnóstico
                      </p>
                      <p className="text-3xl font-extrabold text-brand-main mb-2">
                        {formatText(disease)}
                      </p>
                      <p className="text-sm text-content-muted mb-6">
                        Basado en {questionsAnswered} síntoma{questionsAnswered !== 1 ? "s" : ""} analizado{questionsAnswered !== 1 ? "s" : ""}
                      </p>
                    </>
                  )}

                  <button
                    id="restart-diagnosis"
                    onClick={restart}
                    className="inline-flex items-center gap-2 btn-submit px-6 py-3 rounded-xl w-auto"
                  >
                    <RefreshCw size={16} />
                    Diagnosticar otra planta
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Síntomas respondidos */}
        {questionsAnswered > 0 && (
          <div className="mt-6 bg-surface border border-outline-subtle rounded-2xl p-5">
            <p className="text-sm font-semibold text-content-muted mb-3 uppercase tracking-wider">
              Síntomas evaluados ({questionsAnswered})
            </p>
            <div className="flex flex-wrap gap-2">
              {sintomasSi.map((s, idx) => (
                <span key={`si-${s}-${idx}`} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-success-subtle text-brand-main font-medium">
                  <CheckCircle size={11} /> {formatText(s)}
                </span>
              ))}
              {sintomasNo.map((s, idx) => (
                <span key={`no-${s}-${idx}`} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-50 text-red-600 font-medium">
                  <XCircle size={11} /> {formatText(s)}
                </span>
              ))}
              {sintomasDesconocidos.map((s, idx) => (
                <span key={`desc-${s}-${idx}`} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-outline-subtle text-content-muted font-medium">
                  <HelpCircle size={11} /> {formatText(s)}
                </span>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}