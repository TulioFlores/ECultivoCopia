import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import Navbar from "@/components/Navbar";
// 1. IMPORTANTE: Aquí se cargan los estilos de NativeWind/Tailwind
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <Navbar/>
      {/* Configura la barra de estado (batería, hora) para que se vea bien */}
      <StatusBar style="dark" />

      {/* Stack es el navegador principal (tipo pila de cartas) */}
      <Stack
        screenOptions={{
          // Estilo por defecto para todas las pantallas
          headerStyle: {
            backgroundColor: "#F9FAFB", // Un gris muy suave
          },
          headerShown:false,
          headerShadowVisible: false, // Quita la línea de sombra fea del header nativo
          headerTintColor: "#10B981", // Color de los botones de "Atrás" (Tu verde Brand)
          headerTitleStyle: {
            fontWeight: "bold",
          },
          
        }}
      >
        {/* 1. Pantalla de Login (index) - Sin Header */}
        <Stack.Screen 
          name="index" 
          options={{ 
            headerShown: false, // Ocultamos la barra de arriba en el login
            title: "Bienvenido"
          }} 
        />

        {/* 2. Grupo de Pestañas (Dashboard, Plantas, etc) - Sin Header del Stack */}
        {/* El propio layout de (tabs) se encargará de su header */}
        <Stack.Screen 
          name="tabs" 
          options={{ 
            headerShown: false 
          }} 
        />

        {/* 3. Detalle de Planta - Sin Header nativo */}
        {/* Ponemos headerShown: false porque en el archivo plant-detail.tsx 
            ya creamos un header personalizado bonito con el botón "Volver" */}
        <Stack.Screen 
          name="Planta" 
          options={{ 
            headerShown: false,
            presentation: 'modal' // Opcional: hace que suba desde abajo en iOS
          }} 
        />

      </Stack>
    </>
  );
}