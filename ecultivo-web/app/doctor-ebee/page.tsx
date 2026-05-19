"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Stethoscope, RefreshCw, CheckCircle, XCircle, HelpCircle, AlertTriangle, Info, Eye, X, Sparkles, Home, ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

// Apunta al endpoint correcto de tu ml_service
const API_URL = "/api/expert/diagnosticar";

// Cloud name de Cloudinary (solo lectura, seguro en el cliente)
const CLOUDINARY_CLOUD_NAME = "dgve05w75";

// Todas las 100 enfermedades/plagas que EBEE Doctor puede diagnosticar
const DISEASE_KEYS = [
  // 1-10: Hongos Comunes
  "oidio", "roya", "mildiu_velloso", "botrytis_moho_gris", "antracnosis",
  "negrilla_fumagina", "alternaria_mancha_purpura", "fusariosis_marchitez",
  "phytophthora_pudricion_raiz", "sarna_del_fruto",
  // 11-20: Plagas e Insectos
  "pulgones", "arana_roja", "mosca_blanca", "cochinilla_algodonosa", "trips",
  "minadores_de_hojas", "escarabajo_de_la_patata", "orugas_defoliadoras",
  "saltamontes", "nematodos_del_nudo",
  // 21-30: Bacterias y Virus
  "fuego_bacteriano", "mancha_bacteriana", "virus_del_mosaico", "virus_del_bronceado",
  "agalla_del_cuello", "pseudomonas_syringae", "virus_del_rizado", "erwinia_pudricion_blanda",
  "xylella_fastidiosa", "virus_de_la_tristeza",
  // 31-40: Deficiencias Nutricionales
  "falta_de_agua", "exceso_de_agua", "clorosis_ferrica", "falta_de_magnesio",
  "deficiencia_de_calcio", "falta_de_nitrogeno", "falta_de_potasio", "falta_de_fosforo",
  "toxicidad_por_sales", "falta_de_zinc",
  // 41-50: Problemas Ambientales
  "quemaduras_solares", "estres_por_frio", "moho_blanco_sclerotinia", "verticilosis",
  "roya_blanca", "phoma_gangrena", "ojo_de_pavo_real", "clorosis_por_ph_alto",
  "lepra_del_melocotonero", "pudricion_de_cuello",
  // 51-60: Frutales y Vid
  "monilia_pudricion_parda", "moteado_del_manzano", "yesca_de_la_vid", "eutipiosis",
  "tuberculosis_del_olivo", "cribado_mal_municion", "cylindrocladium", "pythium_damping_off",
  "rizoctonia", "sclerotinia_podredumbre_blanca",
  // 61-70: Forestales y Ornamentales
  "chancro_del_castano", "grafiosis_del_olmo", "podredumbre_de_cogollo", "picudo_rojo",
  "procesionaria_del_pino", "galeruca_del_olmo", "cochinilla_de_guinea", "piojo_de_san_jose",
  "serpeta_de_los_citricos", "cochinilla_roja_australiana",
  // 71-80: Plagas de Huerto y Fruta
  "mosca_de_la_fruta", "carpocapsa_gusano_manzana", "acaro_de_las_agallas", "erinosis_de_la_vid",
  "filoxera", "avispa_agalla_castano", "oruga_de_la_col", "polilla_de_la_col",
  "gusano_del_alambre", "rosquilla_negra",
  // 81-90: Plagas de Suelo y Tronco
  "gusano_blanco", "chinche_verde", "avispilla_del_almendro", "barrenillo",
  "cochinilla_del_tizon", "pulgon_lanigero", "deficiencia_de_boro", "falta_de_manganeso",
  "toxicidad_por_boro", "falta_de_molibdeno",
  // 91-100: Estrés y Otros
  "exceso_de_nitrogeno", "falta_de_azufre", "fitotoxicidad_herbicida", "estres_por_viento",
  "dano_por_granizo", "asfixia_radicular", "clorosis_variegada", "lepra_citrica",
  "septoria", "helada_tardia",
] as const;

type DiseaseKey = typeof DISEASE_KEYS[number];

/**
 * Genera la URL de la imagen desde Cloudinary.
 * Las imágenes están en la carpeta "enfermedades"
 */
const getDiseasePhotoUrl = (disease: string): string =>
  `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/w_400,h_400,c_fill,q_80/${disease}`;

type BeeState = "normal" | "thinking" | "celebrating" | "unknown_result";

export default function DoctorEbeePage() {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);

  const [sintomasSi, setSintomasSi] = useState<string[]>([]);
  const [sintomasNo, setSintomasNo] = useState<string[]>([]);
  const [sintomasDesconocidos, setSintomasDesconocidos] = useState<string[]>([]);
  const [currentSymptom, setCurrentSymptom] = useState<string | null>(null);
  const [disease, setDisease] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [beeState, setBeeState] = useState<BeeState>("normal");
  const [visualBeeState, setVisualBeeState] = useState<BeeState>("normal");
  const [isFading, setIsFading] = useState(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [showDiseasesModal, setShowDiseasesModal] = useState<boolean>(false);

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
          await fetch("/api/auth/logout", {
            method: "POST",
            credentials: "include",
          });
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

  // Ejecuta la consulta cada vez que cambien los síntomas (solo si ha iniciado)
  useEffect(() => {
    if (authLoading || !hasStarted) return;
    askDiagnosis(sintomasSi, sintomasNo, sintomasDesconocidos);
  }, [sintomasSi, sintomasNo, sintomasDesconocidos, askDiagnosis, authLoading, hasStarted]);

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

  const goToStart = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setSintomasSi([]);
    setSintomasNo([]);
    setSintomasDesconocidos([]);
    setDisease(null);
    setCurrentSymptom(null);
    setError(null);
    setBeeState("normal");
    setHasStarted(false);
  };

  const formatText = (text: string) => {
    if (!text) return "";
    return text.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  };

  const formatDiseaseName = (disease: string) => {
    const diseaseNames: { [key: string]: string } = {
      "oidio": "Oidio",
      "roya": "Roya",
      "mildiu_velloso": "Mildiu Velloso",
      "botrytis_moho_gris": "Botrytis (Moho Gris)",
      "antracnosis": "Antracnosis",
      "negrilla_fumagina": "Negrilla / Fumagina",
      "alternaria_mancha_purpura": "Alternaria (Mancha Púrpura)",
      "fusariosis_marchitez": "Fusariosis / Marchitez",
      "phytophthora_pudricion_raiz": "Phytophthora (Pudrición de Raíz)",
      "sarna_del_fruto": "Sarna del Fruto",
      "pulgones": "Pulgones",
      "arana_roja": "Araña Roja",
      "mosca_blanca": "Mosca Blanca",
      "cochinilla_algodonosa": "Cochinilla Algodonosa",
      "trips": "Trips",
      "minadores_de_hojas": "Minadores de Hojas",
      "escarabajo_de_la_patata": "Escarabajo de la Patata",
      "orugas_defoliadoras": "Orugas Defoliadoras",
      "saltamontes": "Saltamontes",
      "nematodos_del_nudo": "Nematodos del Nudo",
      "fuego_bacteriano": "Fuego Bacteriano",
      "mancha_bacteriana": "Mancha Bacteriana",
      "virus_del_mosaico": "Virus del Mosaico",
      "virus_del_bronceado": "Virus del Bronceado",
      "agalla_del_cuello": "Agalla del Cuello",
      "pseudomonas_syringae": "Pseudomonas Syringae",
      "virus_del_rizado": "Virus del Rizado",
      "erwinia_pudricion_blanda": "Erwinia (Pudrición Blanda)",
      "xylella_fastidiosa": "Xylella Fastidiosa",
      "virus_de_la_tristeza": "Virus de la Tristeza",
      "falta_de_agua": "Falta de Agua",
      "exceso_de_agua": "Exceso de Agua",
      "clorosis_ferrica": "Clorosis Férrica",
      "falta_de_magnesio": "Falta de Magnesio",
      "deficiencia_de_calcio": "Deficiencia de Calcio",
      "falta_de_nitrogeno": "Falta de Nitrógeno",
      "falta_de_potasio": "Falta de Potasio",
      "falta_de_fosforo": "Falta de Fósforo",
      "toxicidad_por_sales": "Toxicidad por Sales",
      "falta_de_zinc": "Falta de Zinc",
      "quemaduras_solares": "Quemaduras Solares",
      "estres_por_frio": "Estrés por Frío",
      "moho_blanco_sclerotinia": "Moho Blanco (Sclerotinia)",
      "verticilosis": "Verticilosis",
      "roya_blanca": "Roya Blanca",
      "phoma_gangrena": "Phoma / Gangrena",
      "ojo_de_pavo_real": "Ojo de Pavo Real",
      "clorosis_por_ph_alto": "Clorosis por pH Alto",
      "lepra_del_melocotonero": "Lepra del Melocotonero",
      "pudricion_de_cuello": "Pudrición de Cuello",
      "monilia_pudricion_parda": "Monilia (Pudrición Parda)",
      "moteado_del_manzano": "Moteado del Manzano",
      "yesca_de_la_vid": "Yesca de la Vid",
      "eutipiosis": "Eutipiosis",
      "tuberculosis_del_olivo": "Tuberculosis del Olivo",
      "cribado_mal_municion": "Cribado / Mal de Munición",
      "cylindrocladium": "Cylindrocladium",
      "pythium_damping_off": "Pythium (Damping Off)",
      "rizoctonia": "Rizoctonia",
      "sclerotinia_podredumbre_blanca": "Sclerotinia (Podredumbre Blanca)",
      "chancro_del_castano": "Chancro del Castaño",
      "grafiosis_del_olmo": "Grafiosis del Olmo",
      "podredumbre_de_cogollo": "Podredumbre de Cogollo",
      "picudo_rojo": "Picudo Rojo",
      "procesionaria_del_pino": "Procesionaria del Pino",
      "galeruca_del_olmo": "Galeruca del Olmo",
      "cochinilla_de_guinea": "Cochinilla de Guinea",
      "piojo_de_san_jose": "Piojo de San José",
      "serpeta_de_los_citricos": "Serpeta de los Cítricos",
      "cochinilla_roja_australiana": "Cochinilla Roja Australiana",
      "mosca_de_la_fruta": "Mosca de la Fruta",
      "carpocapsa_gusano_manzana": "Carpocapsa (Gusano de la Manzana)",
      "acaro_de_las_agallas": "Ácaro de las Agallas",
      "erinosis_de_la_vid": "Erinosis de la Vid",
      "filoxera": "Filoxera",
      "avispa_agalla_castano": "Avispa Agalla del Castaño",
      "oruga_de_la_col": "Oruga de la Col",
      "polilla_de_la_col": "Polilla de la Col",
      "gusano_del_alambre": "Gusano del Alambre",
      "rosquilla_negra": "Rosquilla Negra",
      "gusano_blanco": "Gusano Blanco",
      "chinche_verde": "Chinche Verde",
      "avispilla_del_almendro": "Avispilla del Almendro",
      "barrenillo": "Barrenillo",
      "cochinilla_del_tizon": "Cochinilla del Tizón",
      "pulgon_lanigero": "Pulgón Lanígero",
      "deficiencia_de_boro": "Deficiencia de Boro",
      "falta_de_manganeso": "Falta de Manganeso",
      "toxicidad_por_boro": "Toxicidad por Boro",
      "falta_de_molibdeno": "Falta de Molibdeno",
      "exceso_de_nitrogeno": "Exceso de Nitrógeno",
      "falta_de_azufre": "Falta de Azufre",
      "fitotoxicidad_herbicida": "Fitotoxicidad (Herbicida)",
      "estres_por_viento": "Estrés por Viento",
      "dano_por_granizo": "Daño por Granizo",
      "asfixia_radicular": "Asfixia Radicular",
      "clorosis_variegada": "Clorosis Variegada",
      "lepra_citrica": "Lepra Cítrica",
      "septoria": "Septoria",
      "helada_tardia": "Helada Tardía",
    };
    return diseaseNames[disease] || formatText(disease);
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
    <div className="min-h-screen bg-bg-main bg-gradient-to-br from-transparent to-[#B7E3B7]/12 flex flex-col font-sans">
      <Navbar activeRoute="doctor-ebee" />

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

          {!hasStarted && (
            <div className="relative w-full max-w-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface border border-[#B7E3B7]/50 flex flex-col overflow-hidden">
              {/* Header decorativo en color brand pastel */}
              <div className="bg-[#B7E3B7] text-[#145314] px-6 py-4 flex items-center gap-3">
                <Stethoscope size={24} />
                <span className="font-extrabold text-lg tracking-wide">Consultorio del Dr. Ebee</span>
              </div>

              <div className="p-6 md:p-8 flex flex-col items-center md:items-start text-center md:text-left">
                <h2 className="text-2xl font-black text-content-main mb-4 leading-tight">
                  ¡Hola! ¿Qué le ocurre a tu planta hoy?
                </h2>

                <p className="text-sm text-content-muted leading-relaxed mb-6">
                  Soy el <strong>Dr. Ebee</strong>, tu experto botánico digital. A través de un sencillo juego interactivo de preguntas sobre los síntomas visuales de tu cultivo (como manchas, color de hojas o estado del tallo), te ayudaré a diagnosticar enfermedades o plagas de forma precisa.
                </p>

                <div className="w-full bg-[#E3F5E3] border border-[#B7E3B7]/40 rounded-sm p-4 mb-8 text-xs text-[#145314] leading-relaxed flex items-start gap-2.5">
                  <Info size={18} className="text-[#1B6F1B] flex-shrink-0 mt-0.5" />
                  <span>
                    El diagnóstico se basa en un <strong>Sistema Experto</strong> alimentado por reglas agronómicas avanzadas. Solo responde con sinceridad si has observado el síntoma en tu planta.
                  </span>
                </div>

                <button
                  onClick={() => {
                    setHasStarted(true);
                  }}
                  className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-extrabold text-[15px] px-10 py-4 rounded-full inline-flex items-center justify-center gap-3 transition-all duration-300 transform active:scale-95 w-full md:w-auto shadow-md cursor-pointer"
                >
                  Iniciar Diagnóstico
                </button>
                <button
                  onClick={() => setShowDiseasesModal(true)}
                  className="mt-4 text-[#1B6F1B] hover:text-[#145314] font-extrabold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 w-full md:w-auto text-center"
                >
                  <Eye size={16} /> Ver las 100 enfermedades que puedo diagnosticar
                </button>
              </div>
            </div>
          )}

          {hasStarted && error && (
            <div className="bg-surface backdrop-blur-md rounded-xl p-8 shadow-xl border border-error-main text-center w-full max-w-lg">
              <AlertTriangle size={48} className="mx-auto mb-4 text-error-main" />
              <p className="text-xl font-bold text-content-main mb-2">Error de conexión</p>
              <p className="text-sm text-content-muted mb-8">{error}</p>
              <button onClick={restart} className="bg-brand-main hover:opacity-90 text-white font-bold px-8 py-3 rounded-full inline-flex items-center gap-2 transition-transform active:scale-95">
                <RefreshCw size={18} /> Reintentar
              </button>
            </div>
          )}

          {hasStarted && loading && !error && (
            <div className="bg-surface/90 backdrop-blur-md rounded-sm p-10 shadow-lg border border-outline-subtle flex flex-col items-center w-full max-w-lg">
              <div className="w-12 h-12 border-4 border-outline-subtle border-t-brand-main rounded-full animate-spin mb-4" />
              <p className="text-brand-main font-bold text-lg animate-pulse">Ebee está pensando...</p>
            </div>
          )}

          {hasStarted && !loading && !error && currentSymptom && (
            <div className="w-full max-w-lg flex flex-col items-center md:items-start">
              {/* Globo de pregunta tipo Akinator */}
              <div className="relative flex items-stretch w-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface mb-8 border border-[#B7E3B7]/50">
                {/* Triángulo apuntando a Dr Ebee (solo visible en desktop) */}
                <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-[#B7E3B7] border-b-[10px] border-b-transparent z-10"></div>

                {/* Bloque oscuro del número */}
                <div className="bg-[#B7E3B7] text-[#145314] flex flex-col justify-center items-center px-4 py-6 rounded-l-sm z-0 relative min-w-[55px]">
                  <div className="w-1.5 h-1.5 bg-[#145314]/20 rotate-45 mb-3"></div>
                  <span className="font-extrabold text-xl">{questionsAnswered + 1}</span>
                  <div className="w-1.5 h-1.5 bg-[#145314]/20 rotate-45 mt-3"></div>
                </div>

                {/* Texto de la pregunta */}
                <div className="flex-1 flex items-center justify-center p-6 text-center">
                  <p className="text-xl font-bold text-content-main leading-snug drop-shadow-sm">
                    ¿La planta presenta <span className="text-[#1B6F1B]">{formatText(currentSymptom).toLowerCase()}</span>?
                  </p>
                </div>
              </div>

              {/* Contenedor de Botones (transparente blanquecino) */}
              <div className="w-full bg-surface/80 backdrop-blur-md rounded-sm p-4 shadow-sm border border-outline-subtle flex flex-col">
                <button
                  onClick={() => answerQuestion("si")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-[#145314] font-bold text-[16px] hover:bg-[#B7E3B7]/25 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  Sí
                </button>
                <button
                  onClick={() => answerQuestion("no")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-[#145314] font-bold text-[16px] hover:bg-[#B7E3B7]/25 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  No
                </button>
                <button
                  onClick={() => answerQuestion("desconocido")}
                  disabled={beeState === "thinking"}
                  className="w-full py-4 text-content-muted font-bold text-[16px] hover:bg-[#B7E3B7]/20 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  No lo sé
                </button>
              </div>
            </div>
          )}

          {hasStarted && !loading && !error && disease && (
            <div className="relative w-full max-w-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface flex items-stretch border border-[#B7E3B7]/50">
              {/* Triángulo a la izquierda */}
              <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-[#B7E3B7] border-b-[10px] border-b-transparent z-10"></div>

              <div className="bg-[#B7E3B7] flex items-center justify-center px-4 rounded-l-sm min-w-[55px]">
                <Stethoscope size={24} className="text-[#145314] opacity-90" />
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
                    <p className="text-xs font-bold uppercase tracking-widest text-content-muted mb-4">
                      Diagnóstico de Ebee
                    </p>
                    {/* Foto grande o Carrusel */}
                    <div className="w-full rounded-sm overflow-hidden mb-5 shadow-sm relative group">
                      {disease.split(",").length > 1 ? (
                        <>
                          <div id="ebee-carousel" className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none' }}>
                            {disease.split(",").map(d => d.trim()).map(d => (
                              <div key={d} className="flex-none w-full h-52 snap-center relative">
                                <img
                                  src={getDiseasePhotoUrl(d)}
                                  alt={formatDiseaseName(d)}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-sm font-bold p-2 text-center backdrop-blur-sm">
                                  {formatDiseaseName(d)}
                                </div>
                              </div>
                            ))}
                          </div>
                          <button 
                            onClick={() => document.getElementById('ebee-carousel')?.scrollBy({ left: -300, behavior: 'smooth' })}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1B6F1B] p-1.5 rounded-full shadow-lg z-10 transition-transform active:scale-95 border border-[#89CF89]"
                            title="Ver anterior"
                          >
                            <ChevronLeft size={24} />
                          </button>
                          <button 
                            onClick={() => document.getElementById('ebee-carousel')?.scrollBy({ left: 300, behavior: 'smooth' })}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1B6F1B] p-1.5 rounded-full shadow-lg z-10 transition-transform active:scale-95 border border-[#89CF89]"
                            title="Ver siguiente"
                          >
                            <ChevronRight size={24} />
                          </button>
                        </>
                      ) : (
                        <img
                          src={getDiseasePhotoUrl(disease.trim())}
                          alt={formatDiseaseName(disease.trim())}
                          className="w-full h-52 object-cover"
                        />
                      )}
                    </div>
                    <p className="text-3xl font-black text-[#1B6F1B] mb-3 drop-shadow-sm leading-tight">
                      {disease.split(",").length > 1 
                        ? "Múltiples causas probables" 
                        : formatDiseaseName(disease.trim())}
                    </p>
                    <p className="text-sm text-content-muted mb-8">
                      Evaluado en base a {questionsAnswered} síntoma{questionsAnswered !== 1 ? "s" : ""}
                    </p>
                  </>
                )}

                <div className="w-full flex flex-col gap-3">
                  <button
                    onClick={restart}
                    className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2 transition-all duration-300 transform active:scale-95 w-full justify-center shadow-md cursor-pointer"
                  >
                    <RefreshCw size={18} /> Diagnosticar otra planta
                  </button>
                  <button
                    onClick={goToStart}
                    className="bg-surface hover:bg-[#B7E3B7]/20 text-[#145314] border border-[#89CF89] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2 transition-all duration-300 transform active:scale-95 w-full justify-center shadow-sm cursor-pointer"
                  >
                    <Home size={18} /> Volver al inicio
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Modal de 100 enfermedades */}
      {showDiseasesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-outline-subtle w-full max-w-4xl rounded-sm shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#B7E3B7] text-[#145314] px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="animate-pulse" />
                <h3 className="font-extrabold text-lg">Las 100 enfermedades que puedo diagnosticar</h3>
              </div>
              <button
                onClick={() => setShowDiseasesModal(false)}
                className="hover:bg-[#145314]/10 p-1.5 rounded-full transition-colors cursor-pointer text-[#145314]"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-8">
              <p className="text-sm text-content-muted">
                Estas son las 100 enfermedades y plagas que el Dr. Ebee puede diagnosticar en tus cultivos.
              </p>

              {/* Renderizador de categoría con tarjetas de foto */}
              {([
                { label: "Hongos Comunes (10)", keys: DISEASE_KEYS.slice(0, 10) },
                { label: "Plagas e Insectos (10)", keys: DISEASE_KEYS.slice(10, 20) },
                { label: "Bacterias y Virus (10)", keys: DISEASE_KEYS.slice(20, 30) },
                { label: "Deficiencias Nutricionales (10)", keys: DISEASE_KEYS.slice(30, 40) },
                { label: "Problemas Ambientales (10)", keys: DISEASE_KEYS.slice(40, 50) },
                { label: "Frutales y Vid (10)", keys: DISEASE_KEYS.slice(50, 60) },
                { label: "Forestales y Ornamentales (10)", keys: DISEASE_KEYS.slice(60, 70) },
                { label: "Plagas de Huerto y Fruta (10)", keys: DISEASE_KEYS.slice(70, 80) },
                { label: "Plagas de Suelo y Tronco (10)", keys: DISEASE_KEYS.slice(80, 90) },
                { label: "Estrés y Otros (10)", keys: DISEASE_KEYS.slice(90, 100) },
              ] as { label: string; keys: readonly string[] }[]).map(({ label, keys }) => (
                <div key={label} className="space-y-3">
                  <h4 className="font-black text-[#1B6F1B] border-b border-[#B7E3B7]/50 pb-1 text-sm uppercase tracking-wider">
                    {label}
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                    {keys.map((d) => (
                      <a
                        key={d}
                        href={getDiseasePhotoUrl(d)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Ver foto: ${formatDiseaseName(d)}`}
                        className="group flex flex-col items-center gap-1.5 rounded-sm overflow-hidden border border-outline-subtle bg-bg-main hover:border-[#89CF89] hover:shadow-md transition-all duration-200 cursor-pointer"
                      >
                        <div className="w-full aspect-square overflow-hidden bg-[#B7E3B7]/20">
                          <img
                            src={getDiseasePhotoUrl(d)}
                            alt={formatDiseaseName(d)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-content-main text-center px-1 pb-1.5 leading-tight">
                          {formatDiseaseName(d)}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="border-t border-outline-subtle p-4 bg-bg-main flex justify-end">
              <button
                onClick={() => setShowDiseasesModal(false)}
                className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-bold text-sm px-6 py-2 rounded-sm cursor-pointer shadow-sm transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Historial de síntomas en la parte inferior */}
      {hasStarted && questionsAnswered > 0 && (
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