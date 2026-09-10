import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
} from "react-native";
import { Link, useRouter } from "expo-router";
import Logo from "@/components/brand/Logo";
import Input from "@/components/ui/Input";
import PasswordField from "@/components/ui/PasswordField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Screen from "@/components/ui/Screen";
import { useAuth } from "@/lib/auth";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaRequired, setMfaRequired] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!email || !password) {
      setError("Ingresa tu correo y contraseña");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await signIn(email, password, mfaCode || undefined);
      if (res.mfaRequired) {
        setMfaRequired(true);
        return;
      }
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al iniciar sesión");
      setMfaRequired(false);
    } finally {
      setLoading(false);
    }
  };

  const resetMfa = () => {
    setMfaRequired(false);
    setMfaCode("");
    setError(null);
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
            <Logo width={72} height={75} />
          </View>

          <View className="bg-white rounded-3xl border border-outline-subtle p-6 shadow-sm max-w-md w-full mx-auto">
            <Text className="text-2xl font-bold text-content-main mb-1">
              {mfaRequired ? "Verificación en dos pasos" : "Bienvenido de nuevo"}
            </Text>
            <Text className="text-content-muted text-sm mb-6">
              {mfaRequired
                ? "Ingresa el código de 6 dígitos de tu aplicación de autenticación."
                : "Inicia sesión para monitorear tus cultivos."}
            </Text>

            <View className="gap-4">
              {error ? <Alert variant="error" message={error} /> : null}

              {mfaRequired ? (
                <Input
                  label="Código de autenticación"
                  value={mfaCode}
                  onChangeText={(t) => setMfaCode(t.replace(/[^0-9]/g, "").slice(0, 6))}
                  placeholder="000000"
                  keyboardType="number-pad"
                  maxLength={6}
                  autoFocus
                  className="text-center text-2xl tracking-[0.45em]"
                />
              ) : (
                <>
                  <Input
                    label="Correo electrónico"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="tu@ejemplo.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                  <PasswordField
                    label="Contraseña"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                  />
                </>
              )}

              {!mfaRequired ? (
                <Pressable onPress={() => router.push("/forgot-password")}>
                  <Text className="text-brand-main text-sm font-medium text-right">
                    ¿Olvidaste tu contraseña?
                  </Text>
                </Pressable>
              ) : (
                <Pressable onPress={resetMfa}>
                  <Text className="text-brand-main text-sm font-medium text-center">
                    Cambiar correo o contraseña
                  </Text>
                </Pressable>
              )}

              <Button
                title={mfaRequired ? "Verificar código" : "Iniciar sesión"}
                onPress={submit}
                isLoading={loading}
                loadingText="Iniciando sesión..."
                disabled={mfaRequired && mfaCode.length < 6}
              />
            </View>

            <View className="flex-row items-center gap-3 my-6">
              <View className="h-px flex-1 bg-outline-strong" />
              <Text className="text-content-muted text-xs">o</Text>
              <View className="h-px flex-1 bg-outline-strong" />
            </View>

            <View className="flex-row justify-center gap-1">
              <Text className="text-content-muted text-sm">
                ¿No tienes una cuenta?
              </Text>
              <Link href="/signup">
                <Text className="text-brand-main font-semibold text-sm">
                  Crear una cuenta
                </Text>
              </Link>
            </View>

            <View className="flex-row justify-center gap-4 mt-5">
              <Link href="/privacy">
                <Text className="text-content-muted text-xs underline">Privacidad</Text>
              </Link>
              <Link href="/terms">
                <Text className="text-content-muted text-xs underline">Términos</Text>
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}