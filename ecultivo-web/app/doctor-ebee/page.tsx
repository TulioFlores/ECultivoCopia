"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Stethoscope, RefreshCw, CheckCircle, XCircle, HelpCircle, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";

// Apunta al endpoint correcto de tu ml_service
const API_URL = "/api/expert/diagnosticar";

type BeeState = "normal" | "thinking" | "celebrating" | "unknown_result";

export default function DoctorEbeePage() {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);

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

  // Verificación de autenticación
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const localUser = localStorage.getItem("user");
        if (!localUser) {
          router.push("/login");
          return;
        }

        const response = await fetch("/api/usuarios/perfil", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          localStorage.removeItem("user");
          router.push("/login");
          return;
        }

        setAuthLoading(false);
      } catch (err) {
        console.error("Error verificando autenticación en doctor-ebee:", err);
        router.push("/login");
      }
    };

    checkAuth();
  }, [router]);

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
    if (authLoading) return;
    askDiagnosis(sintomasSi, sintomasNo, sintomasDesconocidos);
  }, [sintomasSi, sintomasNo, sintomasDesconocidos, askDiagnosis, authLoading]);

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
      default: return "/expertSystem/bee-normal.png";
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-bg-main flex flex-col items-center justify-center font-sans">
        <div className="w-12 h-12 border-4 border-outline-subtle border-t-brand-main rounded-full animate-spin mb-4" />
        <p className="text-brand-main font-bold text-lg animate-pulse">Verificando sesión...</p>
      </div>
    );
  }

  const questionsAnswered = sintomasSi.length + sintomasNo.length + sintomasDesconocidos.length;

  return (
    <div className="min-h-screen bg-bg-main bg-gradient-to-br from-transparent to-brand-main/5 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 md:py-16 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">
        
        {/* Lado Izquierdo: Dr Ebee */}
        <div className="w-full md:w-5/12 flex justify-center md:justify-end relative">
          <div className="relative w-64 h-64 md:w-96 md:h-96 drop-shadow-2xl">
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
        </div>

        {/* Lado Derecho: Globo de diálogo y botones */}
        <div className="w-full md:w-7/12 flex flex-col items-center md:items-start w-full">
          
          {error && (
            <div className="bg-surface backdrop-blur-md rounded-xl p-8 shadow-xl border border-error-main text-center w-full max-w-lg">
              <AlertTriangle size={48} className="mx-auto mb-4 text-error-main" />
              <p className="text-xl font-bold text-content-main mb-2">Error de conexión</p>
              <p className="text-sm text-content-muted mb-8">{error}</p>
              <button onClick={restart} className="bg-brand-main hover:opacity-90 text-white font-bold px-8 py-3 rounded-full inline-flex items-center gap-2 transition-transform active:scale-95">
                <RefreshCw size={18} /> Reintentar
              </button>
            </div>
          )}

          {loading && !error && (
            <div className="bg-surface/90 backdrop-blur-md rounded-sm p-10 shadow-lg border border-outline-subtle flex flex-col items-center w-full max-w-lg">
              <div className="w-12 h-12 border-4 border-outline-subtle border-t-brand-main rounded-full animate-spin mb-4" />
              <p className="text-brand-main font-bold text-lg animate-pulse">Ebee está pensando...</p>
            </div>
          )}

          {!loading && !error && currentSymptom && (
            <div className="w-full max-w-lg flex flex-col items-center md:items-start">
              {/* Globo de pregunta tipo Akinator */}
              <div className="relative flex items-stretch w-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface mb-8 border border-outline-subtle">
                {/* Triángulo apuntando a Dr Ebee (solo visible en desktop) */}
                <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-brand-main border-b-[10px] border-b-transparent z-10"></div>
                
                {/* Bloque oscuro del número */}
                <div className="bg-brand-main text-white flex flex-col justify-center items-center px-4 py-6 rounded-l-sm z-0 relative min-w-[55px]">
                    <div className="w-1.5 h-1.5 bg-white/40 rotate-45 mb-3"></div>
                    <span className="font-extrabold text-xl">{questionsAnswered + 1}</span>
                    <div className="w-1.5 h-1.5 bg-white/40 rotate-45 mt-3"></div>
                </div>
                
                {/* Texto de la pregunta */}
                <div className="flex-1 flex items-center justify-center p-6 text-center">
                  <p className="text-xl font-bold text-content-main leading-snug drop-shadow-sm">
                    ¿La planta presenta <span className="text-brand-main">{formatText(currentSymptom).toLowerCase()}</span>?
                  </p>
                </div>
              </div>

              {/* Contenedor de Botones (transparente blanquecino) */}
              <div className="w-full bg-surface/80 backdrop-blur-md rounded-sm p-4 shadow-sm border border-outline-subtle flex flex-col">
                <button
                  onClick={() => answerQuestion("si")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-content-main font-bold text-[16px] hover:bg-brand-main/10 transition-colors disabled:opacity-50 text-center rounded-sm"
                >
                  Sí
                </button>
                <button
                  onClick={() => answerQuestion("no")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-content-main font-bold text-[16px] hover:bg-brand-main/10 transition-colors disabled:opacity-50 text-center rounded-sm"
                >
                  No
                </button>
                <button
                  onClick={() => answerQuestion("desconocido")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-content-muted font-bold text-[16px] hover:bg-brand-main/10 transition-colors disabled:opacity-50 text-center rounded-sm"
                >
                  No lo sé
                </button>
              </div>
            </div>
          )}

          {!loading && !error && disease && (
            <div className="relative w-full max-w-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface flex items-stretch border border-outline-subtle">
              {/* Triángulo a la izquierda */}
              <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-brand-main border-b-[10px] border-b-transparent z-10"></div>
              
              <div className="bg-brand-main flex items-center justify-center px-4 rounded-l-sm min-w-[55px]">
                <Stethoscope size={24} className="text-white opacity-90" />
              </div>

              <div className="flex-1 p-8 text-center flex flex-col items-center justify-center">
                {disease === "Desconocida" ? (
                  <>
                    <p className="text-xl font-bold text-content-main mb-2">¡Me rindo!</p>
                    <p className="text-base text-content-muted mb-8">
                      No he podido identificar el problema de tu planta con los síntomas indicados.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest text-content-muted mb-2">
                      Diagnóstico de Ebee
                    </p>
                    <p className="text-3xl font-black text-brand-main mb-3 drop-shadow-sm">
                      {formatText(disease)}
                    </p>
                    <p className="text-sm text-content-muted mb-8">
                      Evaluado en base a {questionsAnswered} síntoma{questionsAnswered !== 1 ? "s" : ""}
                    </p>
                  </>
                )}

                <button
                  onClick={restart}
                  className="bg-brand-main hover:opacity-90 text-white font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2 transition-transform active:scale-95 w-full justify-center shadow-md"
                >
                  <RefreshCw size={18} /> Diagnosticar otra planta
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Historial de síntomas en la parte inferior */}
      {questionsAnswered > 0 && (
        <div className="w-full max-w-6xl mx-auto px-4 pb-8 opacity-80 hover:opacity-100 transition-opacity">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-content-muted uppercase tracking-wider mr-2">
              Historial ({questionsAnswered}):
            </span>
            {sintomasSi.map((s, idx) => (
              <span key={`si-${s}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-main font-bold border border-outline-subtle shadow-sm">
                <CheckCircle size={12} className="text-brand-main" /> {formatText(s)}
              </span>
            ))}
            {sintomasNo.map((s, idx) => (
              <span key={`no-${s}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-main font-bold border border-outline-subtle shadow-sm">
                <XCircle size={12} className="text-error-main" /> {formatText(s)}
              </span>
            ))}
            {sintomasDesconocidos.map((s, idx) => (
              <span key={`desc-${s}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-muted font-bold border border-outline-subtle shadow-sm">
                <HelpCircle size={12} className="text-content-muted" /> {formatText(s)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}