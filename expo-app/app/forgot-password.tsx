import React, { useState, useEffect } from "react";
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Logo from "@/components/brand/Logo";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Screen from "@/components/ui/Screen";
import * as api from "@/lib/api";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => router.replace("/login"), 4000);
    return () => clearTimeout(t);
  }, [success, router]);

  const submit = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Ingresa un correo válido");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.forgotPassword(email);
      setSuccess(res.mensaje);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al enviar el correo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center mb-8">
            <Logo width={64} height={67} />
          </View>

          <View className="bg-white rounded-3xl border border-outline-subtle p-6 shadow-sm max-w-md w-full mx-auto">
            <Text className="text-2xl font-bold text-content-main mb-1">
              Recupera tu acceso.
            </Text>
            <Text className="text-content-muted text-sm mb-6">
              No te preocupes, a todos se nos olvida de vez en cuando. Te enviaremos un enlace para restablecer tu contraseña.
            </Text>

            <View className="gap-4">
              {error ? <Alert variant="error" message={error} /> : null}
              {success ? <Alert variant="success" message={success} /> : null}

              {!success ? (
                <>
                  <Input
                    label="Correo electrónico"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="tu@ejemplo.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <Button
                    title="Enviar enlace"
                    onPress={submit}
                    isLoading={loading}
                    loadingText="Enviando..."
                  />
                </>
              ) : null}

              <Pressable onPress={() => router.replace("/login")}>
                <Text className="text-brand-main font-medium text-sm text-center">
                  Volver a iniciar sesión
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}