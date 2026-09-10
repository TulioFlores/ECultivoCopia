import React, { useState, useEffect } from "react";
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Logo from "@/components/brand/Logo";
import Input from "@/components/ui/Input";
import PasswordField from "@/components/ui/PasswordField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Screen from "@/components/ui/Screen";
import * as api from "@/lib/api";
import { checkPassword, passwordOk, PASSWORD_REQUISITOS, extraerTokenRestablecimiento } from "@/lib/utils";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [tokenInput, setTokenInput] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const reqs = checkPassword(password);

  useEffect(() => {
    if (!success) return;
    const t = setTimeout(() => router.replace("/login"), 3000);
    return () => clearTimeout(t);
  }, [success, router]);

  const useToken = () => {
    const t = extraerTokenRestablecimiento(tokenInput);
    if (!t) {
      setError("Pega el enlace completo o el token recibido por correo");
      return;
    }
    setError(null);
    setToken(t);
  };

  const submit = async () => {
    if (!token) return;
    if (!passwordOk(password)) {
      setError("La contraseña no cumple los requisitos");
      return;
    }
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.resetPassword(token, password);
      if (!res.success) throw new Error(res.mensaje);
      setSuccess(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo restablecer la contraseña");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <Screen>
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-20 h-20 rounded-full bg-success-subtle items-center justify-center mb-5">
            <Text className="text-success-main text-4xl">✓</Text>
          </View>
          <Text className="text-2xl font-bold text-content-main mb-2">
            ¡Contraseña actualizada!
          </Text>
          <Text className="text-content-muted text-center">Redirigiendo al inicio de sesión...</Text>
        </View>
      </Screen>
    );
  }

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
            {!token ? (
              <>
                <Text className="text-2xl font-bold text-content-main mb-1">
                  Restablecer contraseña
                </Text>
                <Text className="text-content-muted text-sm mb-6">
                  Abre el correo que te enviamos y pega aquí el enlace o el token de recuperación.
                </Text>
                <View className="gap-4">
                  {error ? <Alert variant="error" message={error} /> : null}
                  <Input
                    label="Enlace o token de recuperación"
                    value={tokenInput}
                    onChangeText={setTokenInput}
                    placeholder="https://tu-red.../?token=..."
                    autoCapitalize="none"
                    autoCorrect={false}
                    multiline
                  />
                  <Button title="Continuar" onPress={useToken} />
                </View>
              </>
            ) : (
              <>
                <Text className="text-2xl font-bold text-content-main mb-1">
                  Crea una contraseña más fuerte.
                </Text>
                <Text className="text-content-muted text-sm mb-6">
                  La seguridad de tus cultivos es nuestra prioridad. Define tu nueva contraseña.
                </Text>
                <View className="gap-4">
                  {error ? <Alert variant="error" message={error} /> : null}
                  <PasswordField
                    label="Nueva contraseña"
                    value={password}
                    onChangeText={setPassword}
                    placeholder="••••••••"
                  />
                  <PasswordField
                    label="Confirmar contraseña"
                    value={confirm}
                    onChangeText={setConfirm}
                    placeholder="••••••••"
                  />
                  <View className="bg-bg-main rounded-xl p-4 gap-2">
                    {PASSWORD_REQUISITOS.map((r) => {
                      const ok = reqs[r.key];
                      return (
                        <View key={r.key} className="flex-row items-center gap-2">
                          <View className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-green-500" : "bg-outline-strong"}`} />
                          <Text className={`text-xs ${ok ? "text-green-700" : "text-content-muted"}`}>{r.label}</Text>
                        </View>
                      );
                    })}
                  </View>
                  <Button
                    title="Actualizar contraseña"
                    onPress={submit}
                    isLoading={loading}
                    loadingText="Actualizando..."
                    disabled={!passwordOk(password) || password !== confirm}
                  />
                  <Pressable onPress={() => setToken(null)}>
                    <Text className="text-brand-main font-medium text-sm text-center">
                      Pegar otro enlace o token
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}