import React from "react";
import { ScrollView, Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import Screen from "@/components/ui/Screen";

const SECCIONES = [
  {
    titulo: "1. Aceptación de los términos",
    texto:
      "Al crear una cuenta y usar ECultivo aceptas estos términos. Si no estás de acuerdo, no debes utilizar la plataforma.",
  },
  {
    titulo: "2. Servicio",
    texto:
      "ECultivo es una plataforma de monitoreo agrícola que conecta dispositivos (ESP32) con sensores ambientales y del suelo, y ofrece predicciones por inteligencia artificial. El servicio depende de conectividad, energía y funcionamiento correcto de los dispositivos.",
  },
  {
    titulo: "3. Cuentas",
    texto:
      "Eres responsable de mantener la confidencialidad de tu contraseña y de la actividad que ocurra en tu cuenta. Debes proporcionar información veraz al registrarte.",
  },
  {
    titulo: "4. Uso adecuado",
    texto:
      "No está permitido manipular, revender o interferir con la plataforma, vulnerar la seguridad o usarla para fines ilícitos.",
  },
  {
    titulo: "5. Limitación de responsabilidad",
    texto:
      "Las recomendaciones de riego y las predicciones son orientativas y no sustituyen el criterio agronómico profesional. ECultivo no se hace responsable de daños a cultivos derivados del uso de la información proporcionada.",
  },
  {
    titulo: "6. Modificaciones",
    texto:
      "Podemos actualizar estos términos. Los cambios importantes se notificarán por correo o dentro de la aplicación.",
  },
];

export default function TermsScreen() {
  const router = useRouter();
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingVertical: 20 }}>
        <Pressable onPress={() => router.back()} className="flex-row items-center mb-6">
          <Feather name="arrow-left" size={22} color="#374151" />
          <Text className="text-gray-700 ml-2 font-medium">Volver</Text>
        </Pressable>

        <Text className="text-3xl font-bold text-content-main mb-2">Términos de servicio</Text>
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