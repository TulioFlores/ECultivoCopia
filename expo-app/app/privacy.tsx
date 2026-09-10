import React from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Screen from "@/components/ui/Screen";

const SECCIONES = [
  {
    titulo: "1. Datos que recopilamos",
    texto:
      "ECultivo recopila la información necesaria para operar la plataforma: tu nombre, correo electrónico, credenciales de acceso (cifradas), la lista de dispositivos de monitoreo vinculados y las lecturas de los sensores (temperatura, humedad, pH, etc.) que generan tus dispositivos ECultivo.",
  },
  {
    titulo: "2. Uso de la información",
    texto:
      "Usamos tus datos para mostrarte el estado de tus cultivos, generar predicciones y recomendaciones de riego, enviarte notificaciones relevantes y mejorar nuestros modelos de inteligencia artificial. No vendemos información personal a terceros.",
  },
  {
    titulo: "3. Almacenamiento y seguridad",
    texto:
      "Los datos de tus sensores se almacenan en servidores seguros. Las contraseñas se guardan con cifrado robusto (bcrypt) y las comunicaciones con la plataforma utilizan protección por tokens y protocolos seguros.",
  },
  {
    titulo: "4. Compartir información",
    texto:
      "Únicamente compartimos datos agregados y anonimizados con fines de investigación y mejora del producto. Nunca compartimos tu identidad ni tus datos personales con fines comerciales sin tu consentimiento.",
  },
  {
    titulo: "5. Tus derechos",
    texto:
      "Puedes solicitar acceso, corrección o eliminación de tus datos personales en cualquier momento escribiendo a soporte@ecultivo.mx o desde la sección de perfil de la aplicación.",
  },
];

export default function PrivacyScreen() {
  const router = useRouter();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>
        <Pressable onPress={() => router.back()} className="flex-row items-center mb-6">
          <Feather name="arrow-left" size={22} color="#374151" />
          <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
        </Pressable>

        <Text className="text-3xl font-bold text-content-main mb-2">Privacidad</Text>
        <Text className="text-content-muted text-sm mb-6">Última actualización: septiembre 2026.</Text>

        <View className="bg-white rounded-3xl border border-outline-subtle p-6 gap-5">
          {SECCIONES.map((s) => (
            <View key={s.titulo}>
              <View className="flex-row items-center gap-2 mb-1.5">
                <View className="w-1.5 h-6 bg-brand-main rounded-full" />
                <Text className="text-content-main font-bold">{s.titulo}</Text>
              </View>
              <Text className="text-content-muted text-sm leading-5">{s.texto}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}