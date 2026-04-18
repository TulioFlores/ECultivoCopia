/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Tu marca "PlantEar" basada en las capturas
        brand: {
          DEFAULT: '#10B981', // El verde del logo y botón "Add Plant"
          dark: '#059669',    // Un tono más oscuro para :hover
          light: '#D1FAE5',   // El verde menta muy suave del fondo en Profile
          muted: '#6EE7B7',   // Para iconos secundarios o bordes suaves
        },
        // Colores semánticos para las tarjetas de las plantas
        status: {
          healthy: {
            bg: '#DCFCE7',   // Fondo pastilla "Healthy"
            text: '#166534'  // Texto pastilla "Healthy"
          },
          attention: {
            bg: '#FEF3C7',   // Fondo pastilla "Needs Attention"
            text: '#B45309'  // Texto pastilla "Needs Attention"
          },
          critical: {
            bg: '#FEE2E2',   // Fondo pastilla "Critical"
            text: '#991B1B'  // Texto pastilla "Critical"
          }
        },
        // Grises neutros para textos y bordes
        neutral: {
          50: '#F9FAFB',     // Fondo de las tarjetas (casi blanco)
          100: '#F3F4F6',    // Fondo general grisaceo
          200: '#E5E7EB',    // Bordes de los inputs
          500: '#6B7280',    // Texto secundario (nombres científicos)
          800: '#1F2937',    // Texto principal (títulos)
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'], // La tipografía se ve limpia como Inter
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)', // Sombra suave de las cards
      }
    },
  },
  plugins: [],
}