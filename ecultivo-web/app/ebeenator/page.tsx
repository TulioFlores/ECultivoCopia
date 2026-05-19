"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/Navbar";
import { Sparkles, RefreshCw, CheckCircle, XCircle, HelpCircle, AlertTriangle, Eye, X, Home, ChevronLeft, ChevronRight } from "lucide-react";

// Apunta al endpoint correcto de tu ml_service
const API_URL = "/api/expert/adivinar";

// Cloud name de Cloudinary (solo lectura, seguro en el cliente)
const CLOUDINARY_CLOUD_NAME = "dgve05w75";

// Todas las plantas que Ebee puede adivinar (100 en total)
const PLANT_KEYS = [
  // Frutas (33)
  "manzano", "peral", "durazno", "chabacano", "cerezo", "ciruelo",
  "higuero", "granado", "membrillo", "aguacate", "mango", "papayo",
  "naranjo", "limonero", "lima", "mandarino", "toronjo", "platano",
  "pina", "pitahaya", "nopal", "fresa", "arandano", "frambuesa",
  "zarzamora", "kiwi", "sandia", "melon", "cocotero", "guayabo",
  "maracuya", "tamarindo", "datil",
  // Hortalizas (16)
  "lechuga", "espinaca", "acelga", "col_o_repollo", "col_morada",
  "brocoli", "coliflor", "apio", "esparrago", "alcachofa", "kale",
  "coles_de_bruselas", "cilantro", "perejil", "albahaca", "menta",
  // Raíces y bulbos (15)
  "zanahoria", "papa", "camote", "cebolla", "cebolla_morada", "ajo",
  "rabano", "betabel", "jengibre", "yuca", "nabo", "poro_o_puerro",
  "cebollin", "curcuma", "ginseng",
  // Semillas y legumbres (15)
  "frijol", "garbanzo", "lenteja", "chicharo", "maiz", "soya",
  "cacahuate", "almendro", "nogal", "pistacho", "trigo", "arroz",
  "avena", "cebada", "cacao",
  // Verduras de fruto (11)
  "calabaza", "calabacita", "pepino", "berenjena", "pimiento_morron",
  "chile_jalapeno", "chiles_habaneros", "jitomate", "tomate_verde",
  "chayote", "elote",
  // Jardín y otros (10)
  "romero", "tomillo", "oregano", "lavanda", "vainilla",
  "canelo", "pimienta", "rosa", "girasol", "olivo",
] as const;

type PlantKey = typeof PLANT_KEYS[number];

/**
 * Genera la URL de la imagen desde Cloudinary.
 * El public_id es el nombre de la planta tal como se subió.
 * Parámetros de transformación: 400×400, recorte automático centrado, calidad 80.
 */
const getPlantPhotoUrl = (plant: string): string =>
  `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/w_400,h_400,c_fill,q_80/${plant}`;




type BeeState = "normal" | "thinking" | "celebrating" | "unknown_result";

export default function AdivinaPlantaPage() {
  const [juegoIniciado, setJuegoIniciado] = useState<boolean>(false);
  const [showPlantsModal, setShowPlantsModal] = useState<boolean>(false);
  const [caracteristicasSi, setCaracteristicasSi] = useState<string[]>([]);
  const [caracteristicasNo, setCaracteristicasNo] = useState<string[]>([]);
  const [caracteristicasDesconocidas, setCaracteristicasDesconocidas] = useState<string[]>([]);
  const [currentTrait, setCurrentTrait] = useState<string | null>(null);
  const [guessedPlant, setGuessedPlant] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [beeState, setBeeState] = useState<BeeState>("normal");
  const [visualBeeState, setVisualBeeState] = useState<BeeState>("normal");
  const [isFading, setIsFading] = useState(false);

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const askAdivinanza = useCallback(async (si: string[], no: string[], desconocidas: string[]) => {
    setLoading(true);
    setBeeState("thinking");
    setError(null);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caracteristicas_si: si,
          caracteristicas_no: no,
          caracteristicas_desconocidas: desconocidas,
        }),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => "(sin cuerpo)");
        console.error(`API error ${response.status} ${response.statusText}:`, body);
        throw new Error(`Error ${response.status}: ${body}`);
      }

      const data = await response.json();

      if (data.tipo === "resultado") {
        setGuessedPlant(data.valor);
        setCurrentTrait(null);
        setBeeState(data.valor === "Desconocida" ? "unknown_result" : "celebrating");
      } else if (data.tipo === "pregunta") {
        setCurrentTrait(data.valor);
        setGuessedPlant(null);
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

  // Ejecuta la consulta cada vez que cambien las respuestas del usuario
  useEffect(() => {
    if (!juegoIniciado) return;
    askAdivinanza(caracteristicasSi, caracteristicasNo, caracteristicasDesconocidas);
  }, [caracteristicasSi, caracteristicasNo, caracteristicasDesconocidas, askAdivinanza, juegoIniciado]);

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
    if (!currentTrait || beeState === "thinking") return;
    setBeeState("thinking");
    timeoutRef.current = setTimeout(() => {
      if (type === "si") setCaracteristicasSi((prev) => prev.includes(currentTrait!) ? prev : [...prev, currentTrait!]);
      else if (type === "no") setCaracteristicasNo((prev) => prev.includes(currentTrait!) ? prev : [...prev, currentTrait!]);
      else setCaracteristicasDesconocidas((prev) => prev.includes(currentTrait!) ? prev : [...prev, currentTrait!]);
    }, 800);
  };

  const restart = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCaracteristicasSi([]);
    setCaracteristicasNo([]);
    setCaracteristicasDesconocidas([]);
    setGuessedPlant(null);
    setCurrentTrait(null);
    setError(null);
    setBeeState("thinking");
    setJuegoIniciado(true);
  };

  const goToStart = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setCaracteristicasSi([]);
    setCaracteristicasNo([]);
    setCaracteristicasDesconocidas([]);
    setGuessedPlant(null);
    setCurrentTrait(null);
    setError(null);
    setBeeState("normal");
    setJuegoIniciado(false);
  };

  const formatQuestion = (trait: string) => {
    switch (trait) {
      case "es_arbol": return "¿Es un árbol?";
      case "es_arbusto": return "¿Es un arbusto?";
      case "es_hierba": return "¿Es una hierba o planta de tallo blando?";
      case "es_enredadera": return "¿Es una planta enredadera o trepadora?";
      case "es_cactus_o_suculenta": return "¿Es un cactus o una planta suculenta?";
      case "da_fruto_comestible": return "¿Produce frutos comestibles?";
      case "da_hoja_comestible": return "¿Se comen sus hojas (como en ensaladas)?";
      case "da_flor_comestible": return "¿Se comen sus flores (como el brócoli)?";
      case "da_tallo_comestible": return "¿Se come su tallo (como el apio)?";
      case "da_raiz_o_tuberculo_comestible": return "¿Se come su raíz o tubérculo que crece bajo tierra?";
      case "da_semilla_o_legumbre_comestible": return "¿Produce granos, semillas o legumbres comestibles?";
      case "da_corteza_comestible": return "¿Se consume o utiliza su corteza?";
      case "fruto_color_rojo": return "¿Su fruto o parte comestible es de color rojo?";
      case "fruto_color_verde": return "¿Su fruto o parte comestible es de color verde?";
      case "fruto_color_amarillo": return "¿Su fruto o parte comestible es de color amarillo?";
      case "fruto_color_naranja": return "¿Su fruto o parte comestible es de color naranja?";
      case "fruto_color_morado": return "¿Su fruto o parte comestible es de color morado, púrpura o violeta?";
      case "fruto_color_blanco": return "¿Su fruto o parte comestible es de color blanco?";
      case "fruto_color_marron": return "¿Su fruto o parte comestible es de color marrón o café?";
      case "fruto_color_negro": return "¿Su fruto o parte comestible es de color negro?";
      case "sabor_dulce": return "¿Tiene un sabor predominantemente dulce?";
      case "sabor_acido": return "¿Tiene un sabor predominantemente ácido o cítrico?";
      case "sabor_amargo": return "¿Tiene un sabor predominantemente amargo?";
      case "sabor_picante": return "¿Tiene un sabor predominantemente picante?";
      case "sabor_muy_picante": return "¿Tiene un sabor extremadamente picante?";
      case "sabor_salado_o_neutro": return "¿Tiene un sabor salado o neutro?";
      case "clima_templado_o_frio": return "¿Es un cultivo de clima templado o frío?";
      case "clima_tropical": return "¿Es de origen cálido o tropical?";
      case "tiene_espinas": return "¿Tiene espinas o púas?";
      case "tiene_hojas_espinosas": return "¿Tiene hojas con bordes espinosos o puntiagudos?";
      case "tiene_semilla_grande_y_dura": return "¿Tiene una única semilla grande y dura en su interior (como un hueso)?";
      case "tiene_fruto_pequeno": return "¿Produce frutos de tamaño pequeño (como cerezas o bayas)?";
      case "tiene_muchas_semillas_pequenas": return "¿Tiene muchas semillas muy pequeñas en su interior?";
      case "tiene_semillas_externas": return "¿Tiene sus semillas expuestas en el exterior?";
      case "tiene_piel_con_pelos": return "¿Tiene la piel cubierta de vellosidades o pelitos?";
      case "tiene_vainas": return "¿Crece dentro de vainas?";
      case "tiene_cascara_muy_dura": return "¿Tiene una cáscara exterior extremadamente dura?";
      case "crece_en_el_desierto": return "¿Crece de forma natural en el desierto o zonas áridas?";
      case "crece_bajo_tierra": return "¿Su parte comestible se desarrolla principalmente bajo tierra?";
      case "se_come_cruda": return "¿Se consume habitualmente cruda?";
      case "hojas_sueltas": return "¿Tiene hojas sueltas que no forman una cabeza compacta?";
      case "hojas_pequenas": return "¿Tiene hojas de tamaño pequeño?";
      case "rica_en_hierro": return "¿Es muy conocida popularmente por ser rica en hierro?";
      case "tallo_ancho_y_blanco": return "¿Tiene un tallo ancho y blanco (penca)?";
      case "hojas_apretadas_en_bola": return "¿Tiene hojas apretadas formando una bola compacta (repollo)?";
      case "parece_un_arbolito": return "¿Su parte comestible parece un pequeño árbol?";
      case "tallo_largo_y_crujiente": return "¿Tiene tallos largos, jugosos y crujientes?";
      case "tallo_en_forma_de_lanza": return "¿Tiene tallos rectos con forma de lanza?";
      case "tiene_hojas_duras_como_escamas": return "¿Tiene hojas duras dispuestas como escamas?";
      case "hojas_muy_rizadas": return "¿Tiene hojas sumamente rizadas (como el kale)?";
      case "repollitos_muy_pequenos": return "¿Produce repollos miniatura a lo largo de su tallo?";
      case "muy_aromatico": return "¿Es una planta muy aromática o fragante?";
      case "hojas_dentadas": return "¿Tiene hojas con bordes dentados?";
      case "hojas_puntiagudas": return "¿Tiene hojas con puntas marcadas?";
      case "hojas_lisas_y_suaves": return "¿Tiene hojas lisas, suaves y delicadas?";
      case "sabor_refrescante": return "¿Tiene un sabor refrescante o sensación de frescura en la boca?";
      case "rica_en_almidon": return "¿Es un alimento rico en almidón (carbohidratos)?";
      case "sabor_fuerte_hace_llorar": return "¿Tiene un olor o compuesto que suele hacer llorar al cortarla?";
      case "sabor_fuerte_tiene_dientes": return "¿Su bulbo se divide en gajos o 'dientes'?";
      case "sabor_picante_medicinal": return "¿Tiene sabor picante y es muy usada en remedios caseros?";
      case "raiz_larga_y_dura": return "¿Es una raíz larga, dura y de cáscara marrón?";
      case "parece_cebolla_larga": return "¿Parece una cebolla muy larga y gruesa sin bulbo?";
      case "tallos_delgados_huecos": return "¿Tiene tallos verdes, delgados y huecos?";
      case "polvo_colorante": return "¿Produce un polvo de color amarillo intenso que tiñe los alimentos (cúrcuma)?";
      case "medicinal_tonico": return "¿Es una raíz famosísima como tónico energizante?";
      case "forma_redonda_con_pico": return "¿Su grano tiene forma redondeada con un pequeño pico (garbanzo)?";
      case "forma_disco_pequeno": return "¿Tiene semillas en forma de disco plano y pequeño?";
      case "forma_esfera_pequena": return "¿Sus granos son pequeñas esferas de color verde brillante?";
      case "crece_en_mazorca": return "¿Sus granos crecen agrupados en una mazorca?";
      case "es_cereal": return "¿Es un cereal?";
      case "produce_leche_y_tofu": return "¿Es muy usada para hacer bebidas vegetales, tofu y aceites?";
      case "cascara_blanda": return "¿Su cáscara exterior es delgada, quebradiza y suele tener dos semillas adentro?";
      case "fruto_seco": return "¿Se clasifica comercialmente como un fruto seco?";
      case "parece_un_cerebro": return "¿Su semilla comestible arrugada parece un cerebro?";
      case "cascara_entreabierta": return "¿Su cáscara se abre de forma natural mostrando una semilla verde?";
      case "produce_harina_para_pan": return "¿Es el cereal clásico usado para hacer harina de pan?";
      case "crece_en_campos_inundados": return "¿Se cultiva tradicionalmente en campos inundados?";
      case "copos_para_desayuno": return "¿Se consume habitualmente en copos durante el desayuno?";
      case "produce_cerveza": return "¿Es indispensable para fabricar cerveza?";
      case "produce_chocolate": return "¿Sus semillas son la base indispensable del chocolate?";
      case "se_pela_facil": return "¿Es un cítrico que se pela muy fácilmente con las manos?";
      case "se_come_tierno_con_mayonesa": return "¿Se acostumbra comer cocido con mayonesa, queso y chile?";
      case "liso_y_redondo": return "¿Su fruto es liso, redondo y rojo?";
      case "base_de_salsas": return "¿Es un ingrediente base indispensable para salsas?";
      case "tiene_una_cascara_de_papel": return "¿Su fruto viene envuelto en una cáscara parecida al papel?";
      case "tiene_una_sola_semilla_plana": return "¿Tiene una única semilla grande y aplanada en el centro?";
      case "hojas_como_agujas": return "¿Tiene hojas finas que parecen agujas?";
      case "hojas_diminutas": return "¿Tiene hojas diminutas y muy tupidas?";
      case "hojas_secas_para_pizza": return "¿Es el condimento clásico y seco de las pizzas?";
      case "flores_color_morado": return "¿Tiene flores de color morado o violeta?";
      case "flor_gigante_sigue_al_sol": return "¿Tiene una flor gigante amarilla que sigue el movimiento del sol?";
      case "produce_aceite": return "¿Se cultiva para extraer aceite de alta calidad?";
      case "flores_aromaticas": return "¿Tiene flores muy aromáticas o fragantes (azahar)?";
      default: return `¿La planta tiene la característica: ${trait.replace(/_/g, " ")}?`;
    }
  };

  const formatPlantName = (plant: string) => {
    switch (plant) {
      // 1. Frutas (33)
      case "manzano": return "Manzano (Manzana)";
      case "peral": return "Peral (Pera)";
      case "durazno": return "Durazno / Melocotonero";
      case "chabacano": return "Chabacano / Albaricoquero";
      case "cerezo": return "Cerezo (Cereza)";
      case "ciruelo": return "Ciruelo (Ciruela)";
      case "higuera": return "Higuera (Higo)";
      case "granado": return "Granado (Granada)";
      case "membrillo": return "Membrillero (Membrillo)";
      case "aguacate": return "Aguacatero (Aguacate)";
      case "mango": return "Mango";
      case "papayo": return "Papayo (Papaya)";
      case "naranjo": return "Naranjo (Naranja)";
      case "limonero": return "Limonero (Limón)";
      case "lima": return "Lima";
      case "mandarino": return "Mandarino (Mandarina)";
      case "toronjo": return "Toronjo (Toronja / Pomelo)";
      case "platano": return "Plátano / Banano";
      case "pina": return "Piña / Ananá";
      case "pitahaya": return "Pitahaya (Fruta del Dragón)";
      case "nopal": return "Nopal (Tuna)";
      case "fresa": return "Fresa / Frutilla";
      case "arandano": return "Arándano";
      case "frambuesa": return "Frambuesa";
      case "zarzamora": return "Zarzamora / Mora";
      case "kiwi": return "Kiwi";
      case "sandia": return "Sandía";
      case "melon": return "Melón";
      case "cocotero": return "Cocotero (Coco)";
      case "guayabo": return "Guayabo (Guayaba)";
      case "maracuya": return "Maracuyá (Fruta de la Pasión)";
      case "tamarindo": return "Tamarindo";
      case "datilero": return "Datilera (Dátil)";

      // 2. Hortalizas de hoja/tallo/flor (16)
      case "lechuga": return "Lechuga";
      case "espinaca": return "Espinaca";
      case "acelga": return "Acelga";
      case "col_o_repollo": return "Col / Repollo";
      case "col_morada": return "Col Morada / Repollo Colorado";
      case "brocoli": return "Brócoli";
      case "coliflor": return "Coliflor";
      case "apio": return "Apio";
      case "esparrago": return "Espárrago";
      case "alcachofa": return "Alcachofa";
      case "kale": return "Kale / Col rizada";
      case "coles_de_bruselas": return "Coles de Bruselas";
      case "cilantro": return "Cilantro";
      case "perejil": return "Perejil";
      case "albahaca": return "Albahaca";
      case "menta": return "Menta / Hierbabuena";

      // 3. Raíces y bulbos (15)
      case "zanahoria": return "Zanahoria";
      case "papa": return "Papa / Patata";
      case "camote": return "Camote / Batata / Boniato";
      case "cebolla": return "Cebolla Blanca";
      case "cebolla_morada": return "Cebolla Morada";
      case "ajo": return "Ajo";
      case "rabano": return "Rábano";
      case "betabel": return "Betabel / Remolacha";
      case "jengibre": return "Jengibre";
      case "yuca": return "Yuca / Mandioca";
      case "nabo": return "Nabo";
      case "poro_o_puerro": return "Poro / Puerro";
      case "cebollin": return "Cebollín / Cebolleta";
      case "curcuma": return "Cúrcuma";
      case "ginseng": return "Ginseng";

      // 4. Semillas, cereales y legumbres (15)
      case "frijol": return "Frijol / Alubia / Poroto";
      case "garbanzo": return "Garbanzo";
      case "lenteja": return "Lenteja";
      case "chicharo": return "Chícharo / Guisante";
      case "maiz": return "Maíz (Mazorca)";
      case "soya": return "Soya / Soja";
      case "cacahuate": return "Cacahuate / Maní";
      case "almendro": return "Almendro (Almendra)";
      case "nogal": return "Nogal (Nuez)";
      case "pistacho": return "Pistachero (Pistacho)";
      case "trigo": return "Trigo";
      case "arroz": return "Arroz";
      case "avena": return "Avena";
      case "cebada": return "Cebada";
      case "cacao": return "Cacaotero (Cacao / Chocolate)";

      // 5. Verduras de fruto (11)
      case "calabaza": return "Calabaza / Zapallo";
      case "calabacita": return "Calabacita / Calabacín";
      case "pepino": return "Pepino";
      case "berenjena": return "Berenjena";
      case "pimiento_morron": return "Pimiento Morrón";
      case "chile_jalapeno": return "Chile Jalapeño";
      case "chile_habanero": return "Chile Habanero";
      case "jitomate": return "Jitomate / Tomate Rojo";
      case "tomate_verde": return "Tomate Verde / Tomatillo";
      case "chayote": return "Chayote";
      case "elote": return "Elote / Mazorca Tierna";

      // 6. Jardín y otros (10)
      case "romero": return "Romero";
      case "tomillo": return "Tomillo";
      case "oregano": return "Orégano";
      case "lavanda": return "Lavanda";
      case "vainilla": return "Orquídea de la Vainilla";
      case "canelo": return "Canelo (Canela)";
      case "pimienta": return "Pimentero (Pimienta)";
      case "rosa": return "Rosal (Rosa)";
      case "girasol": return "Girasol";
      case "olivo": return "Olivo (Aceituna / Aceite)";

      default: return plant.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
    }
  };

  const getBeeImage = (state: BeeState) => {
    switch (state) {
      case "thinking": return "/ebeenator/ebeenatorpensando.png";
      case "celebrating": return "/ebeenator/ebeenatoradivino.png";
      case "unknown_result": return "/ebeenator/ebeenatornormal.png";
      default: return "/ebeenator/ebeenatornormal.png";
    }
  };



  const questionsAnswered = caracteristicasSi.length + caracteristicasNo.length + caracteristicasDesconocidas.length;

  return (
    <div className="min-h-screen bg-bg-main bg-gradient-to-br from-transparent to-[#B7E3B7]/12 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 md:py-16 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16">

        {/* Lado Izquierdo: Ebee Adivina — más grande */}
        <div className="w-full md:w-5/12 flex justify-center md:justify-end relative">
          <div className="relative w-80 h-80 md:w-[480px] md:h-[480px] drop-shadow-2xl">
            <img
              src={getBeeImage(visualBeeState)}
              alt="Ebee Adivina"
              className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${isFading ? "opacity-0" : "opacity-100"}`}
              style={{ mixBlendMode: "multiply" }}
            />
            <img
              src={getBeeImage(beeState)}
              alt="Ebee Adivina"
              className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${isFading ? "opacity-100" : "opacity-0"}`}
              style={{ mixBlendMode: "multiply" }}
            />
          </div>
        </div>

        {/* Lado Derecho: Globo de diálogo y botones — más ancho */}
        <div className="w-full md:w-7/12 flex flex-col items-center md:items-start">

          {!juegoIniciado && (
            <div className="relative w-full max-w-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface flex items-stretch border border-[#B7E3B7]/50">
              <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-[#B7E3B7] border-b-[10px] border-b-transparent z-10"></div>

              <div className="bg-[#B7E3B7] flex items-center justify-center px-4 rounded-l-sm min-w-[55px]">
                <Sparkles size={24} className="text-[#145314] opacity-90 animate-pulse" />
              </div>

              <div className="flex-1 p-8 text-center flex flex-col items-center justify-center">
                <h1 className="text-3xl font-black text-[#1B6F1B] mb-3 drop-shadow-sm leading-tight">
                  Ebeenator
                </h1>
                <p className="text-base text-content-main mb-8 leading-relaxed">
                  ¡Hola! Soy <strong>Ebee</strong>. Piensa en cualquier planta común que encuentres en la verdulería, huerto o jardín. Yo intentaré leer tu mente y adivinar de cuál se trata haciéndote unas cuantas preguntas.
                </p>
                <button
                  onClick={() => setJuegoIniciado(true)}
                  className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-bold text-lg px-12 py-4 rounded-full inline-flex items-center gap-2 transition-all duration-300 transform active:scale-95 w-full justify-center shadow-md cursor-pointer"
                >
                  ¡Jugar!
                </button>
                <button
                  onClick={() => setShowPlantsModal(true)}
                  className="mt-4 text-[#1B6F1B] hover:text-[#145314] font-extrabold text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 w-full text-center"
                >
                  <Eye size={16} /> Ver las 100 plantas que puedo adivinar
                </button>
              </div>
            </div>
          )}

          {juegoIniciado && error && (
            <div className="bg-surface backdrop-blur-md rounded-xl p-8 shadow-xl border border-error-main text-center w-full max-w-lg">
              <AlertTriangle size={48} className="mx-auto mb-4 text-error-main" />
              <p className="text-xl font-bold text-content-main mb-2">Error de conexión</p>
              <p className="text-sm text-content-muted mb-8">{error}</p>
              <button onClick={restart} className="bg-brand-main hover:opacity-90 text-white font-bold px-8 py-3 rounded-full inline-flex items-center gap-2 transition-transform active:scale-95">
                <RefreshCw size={18} /> Reintentar
              </button>
            </div>
          )}

          {juegoIniciado && loading && !error && (
            <div className="bg-surface/90 backdrop-blur-md rounded-sm p-10 shadow-lg border border-outline-subtle flex flex-col items-center w-full max-w-lg">
              <div className="w-12 h-12 border-4 border-outline-subtle border-t-[#89CF89] rounded-full animate-spin mb-4" />
              <p className="text-[#1B6F1B] font-bold text-lg animate-pulse">Ebee está leyendo tu mente...</p>
            </div>
          )}

          {juegoIniciado && !loading && !error && currentTrait && (
            <div className="w-full max-w-xl flex flex-col items-center md:items-start">
              {/* Globo de pregunta — más alto */}
              <div className="relative flex items-stretch w-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface mb-8 border border-[#B7E3B7]/50">
                <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-[#B7E3B7] border-b-[10px] border-b-transparent z-10"></div>

                {/* Bloque del número */}
                <div className="bg-[#B7E3B7] text-[#145314] flex flex-col justify-center items-center px-5 py-8 rounded-l-sm z-0 relative min-w-[64px]">
                  <div className="w-1.5 h-1.5 bg-[#145314]/20 rotate-45 mb-3"></div>
                  <span className="font-extrabold text-2xl">{questionsAnswered + 1}</span>
                  <div className="w-1.5 h-1.5 bg-[#145314]/20 rotate-45 mt-3"></div>
                </div>

                {/* Texto de la pregunta */}
                <div className="flex-1 flex items-center justify-center p-8 text-center">
                  <p className="text-2xl font-bold text-content-main leading-snug drop-shadow-sm">
                    {formatQuestion(currentTrait)}
                  </p>
                </div>
              </div>

              {/* Botones de respuesta — más grandes */}
              <div className="w-full bg-surface/80 backdrop-blur-md rounded-sm shadow-sm border border-outline-subtle flex flex-col">
                <button
                  onClick={() => answerQuestion("si")}
                  disabled={beeState === "thinking"}
                  className="w-full py-5 text-[#145314] font-bold text-lg hover:bg-[#B7E3B7]/25 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  Sí
                </button>
                <button
                  onClick={() => answerQuestion("no")}
                  disabled={beeState === "thinking"}
                  className="w-full py-5 text-[#145314] font-bold text-lg hover:bg-[#B7E3B7]/25 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  No
                </button>
                <button
                  onClick={() => answerQuestion("desconocido")}
                  disabled={beeState === "thinking"}
                  className="w-full py-5 text-content-muted font-bold text-lg hover:bg-[#B7E3B7]/20 transition-colors disabled:opacity-50 text-center rounded-sm cursor-pointer"
                >
                  No lo sé
                </button>
              </div>
            </div>
          )}

          {juegoIniciado && !loading && !error && guessedPlant && (
            <div className="relative w-full max-w-lg shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-sm bg-surface flex items-stretch border border-[#B7E3B7]/50">
              <div className="hidden md:block absolute top-1/2 -left-[12px] transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-r-[12px] border-r-[#B7E3B7] border-b-[10px] border-b-transparent z-10"></div>

              <div className="bg-[#B7E3B7] flex items-center justify-center px-4 rounded-l-sm min-w-[55px]">
                <Sparkles size={24} className="text-[#145314] opacity-90" />
              </div>

              <div className="flex-1 p-8 text-center flex flex-col items-center justify-center">
                {guessedPlant === "Desconocida" ? (
                  <>
                    <p className="text-xl font-bold text-content-main mb-2">¡Me rindo!</p>
                    <p className="text-base text-content-muted mb-8">
                      No he podido descifrar la planta de verdulería en la que estás pensando. ¡Me has ganado esta vez!
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-bold uppercase tracking-widest text-content-muted mb-4">
                      ¡Lo tengo! Estás pensando en...
                    </p>
                    {/* Foto o Carrusel */}
                    <div className="w-full rounded-sm overflow-hidden mb-5 shadow-sm relative group">
                      {guessedPlant.split(",").length > 1 ? (
                        <>
                          <div id="ebeenator-carousel" className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth" style={{ scrollbarWidth: 'none' }}>
                            {guessedPlant.split(",").map(p => p.trim()).map(p => (
                              <div key={p} className="flex-none w-full h-52 snap-center relative">
                                <img
                                  src={getPlantPhotoUrl(p)}
                                  alt={formatPlantName(p)}
                                  className="w-full h-full object-cover"
                                />
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-sm font-bold p-2 text-center backdrop-blur-sm">
                                  {formatPlantName(p)}
                                </div>
                              </div>
                            ))}
                          </div>
                          <button 
                            onClick={() => document.getElementById('ebeenator-carousel')?.scrollBy({ left: -300, behavior: 'smooth' })}
                            className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1B6F1B] p-1.5 rounded-full shadow-lg z-10 transition-transform active:scale-95 border border-[#89CF89]"
                            title="Ver anterior"
                          >
                            <ChevronLeft size={24} />
                          </button>
                          <button 
                            onClick={() => document.getElementById('ebeenator-carousel')?.scrollBy({ left: 300, behavior: 'smooth' })}
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-[#1B6F1B] p-1.5 rounded-full shadow-lg z-10 transition-transform active:scale-95 border border-[#89CF89]"
                            title="Ver siguiente"
                          >
                            <ChevronRight size={24} />
                          </button>
                        </>
                      ) : (
                        <img
                          src={getPlantPhotoUrl(guessedPlant.trim())}
                          alt={formatPlantName(guessedPlant.trim())}
                          className="w-full h-52 object-cover"
                        />
                      )}
                    </div>
                    <p className="text-3xl font-black text-[#1B6F1B] mb-3 drop-shadow-sm leading-tight">
                      {guessedPlant.split(",").length > 1 
                        ? "¡Estoy entre estas opciones!" 
                        : formatPlantName(guessedPlant.trim())}
                    </p>
                    <p className="text-sm text-content-muted mb-8">
                      Adivinado en base a {questionsAnswered} preguntas
                    </p>
                  </>
                )}

                <div className="w-full flex flex-col gap-3">
                  <button
                    onClick={restart}
                    className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-bold px-8 py-3.5 rounded-full inline-flex items-center gap-2 transition-all duration-300 transform active:scale-95 w-full justify-center shadow-md cursor-pointer"
                  >
                    <RefreshCw size={18} /> Jugar de nuevo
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

      {/* Historial de características */}
      {juegoIniciado && questionsAnswered > 0 && (
        <div className="w-full max-w-6xl mx-auto px-4 pb-8 opacity-80 hover:opacity-100 transition-opacity">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-content-muted uppercase tracking-wider mr-2">
              Tus respuestas ({questionsAnswered}):
            </span>
            {caracteristicasSi.map((c, idx) => (
              <span key={`si-${c}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-main font-bold border border-outline-subtle shadow-sm">
                <CheckCircle size={12} className="text-[#1B6F1B]" /> {c.replace(/_/g, " ")}
              </span>
            ))}
            {caracteristicasNo.map((c, idx) => (
              <span key={`no-${c}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-main font-bold border border-outline-subtle shadow-sm">
                <XCircle size={12} className="text-error-main" /> {c.replace(/_/g, " ")}
              </span>
            ))}
            {caracteristicasDesconocidas.map((c, idx) => (
              <span key={`desc-${c}-${idx}`} className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-sm bg-surface text-content-muted font-bold border border-outline-subtle shadow-sm">
                <HelpCircle size={12} className="text-content-muted" /> {c.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      )}

      {showPlantsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-surface border border-outline-subtle w-full max-w-4xl rounded-sm shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-[#B7E3B7] text-[#145314] px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles size={20} className="animate-pulse" />
                <h3 className="font-extrabold text-lg">Las 100 plantas que puedo adivinar</h3>
              </div>
              <button
                onClick={() => setShowPlantsModal(false)}
                className="hover:bg-[#145314]/10 p-1.5 rounded-full transition-colors cursor-pointer text-[#145314]"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-8">
              <p className="text-sm text-content-muted">
                ¡Piensa en cualquiera de estas 100 plantas que el Dr. Ebee puede adivinar!
              </p>

              {/* Renderizador de categoría con tarjetas de foto */}
              {([
                { label: "Frutas (33)", keys: PLANT_KEYS.slice(0, 33) },
                { label: "Hortalizas de hoja/tallo/flor (16)", keys: PLANT_KEYS.slice(33, 49) },
                { label: "Raíces y Bulbos (15)", keys: PLANT_KEYS.slice(49, 64) },
                { label: "Semillas, cereales y legumbres (15)", keys: PLANT_KEYS.slice(64, 79) },
                { label: "Verduras de fruto (11)", keys: PLANT_KEYS.slice(79, 90) },
                { label: "Jardín y otros (10)", keys: PLANT_KEYS.slice(90, 100) },
              ] as { label: string; keys: readonly string[] }[]).map(({ label, keys }) => (
                <div key={label} className="space-y-3">
                  <h4 className="font-black text-[#1B6F1B] border-b border-[#B7E3B7]/50 pb-1 text-sm uppercase tracking-wider">
                    {label}
                  </h4>
                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                    {keys.map((p) => (
                      <a
                        key={p}
                        href={getPlantPhotoUrl(p)}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Ver foto: ${formatPlantName(p)}`}
                        className="group flex flex-col items-center gap-1.5 rounded-sm overflow-hidden border border-outline-subtle bg-bg-main hover:border-[#89CF89] hover:shadow-md transition-all duration-200 cursor-pointer"
                      >
                        <div className="w-full aspect-square overflow-hidden bg-[#B7E3B7]/20">
                          <img
                            src={getPlantPhotoUrl(p)}
                            alt={formatPlantName(p)}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-[10px] font-bold text-content-main text-center px-1 pb-1.5 leading-tight">
                          {formatPlantName(p)}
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
                onClick={() => setShowPlantsModal(false)}
                className="bg-[#89CF89] hover:bg-[#78BD78] text-[#0D370D] font-bold text-sm px-6 py-2 rounded-sm cursor-pointer shadow-sm transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
