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
import {
  checkPassword,
  PASSWORD_REQUISITOS,
  passwordOk,
  validarNombre,
} from "@/lib/utils";

export default function SignupScreen() {
  const { signUp } = useAuth();
  const router = useRouter();

  const [nombre, setNombre] = useState("");
  const [apellidoPaterno, setApellidoPaterno] = useState("");
  const [apellidoMaterno, setApellidoMaterno] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reqs = checkPassword(password);

  const validate = (): string | null => {
    if (!nombre.trim()) return "El nombre es obligatorio";
    if (!validarNombre(nombre) || nombre.trim().length < 2) return "El nombre solo puede contener letras";
    if (apellidoPaterno && !validarNombre(apellidoPaterno)) return "Los apellidos solo pueden contener letras";
    if (apellidoMaterno && !validarNombre(apellidoMaterno)) return "Los apellidos solo pueden contener letras";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Ingresa un correo válido";
    if (!passwordOk(password)) return "La contraseña no cumple los requisitos";
    if (password !== confirmPassword) return "Las contraseñas no coinciden";
    if (!agreed) return "Debes aceptar los términos y la política de privacidad";
    return null;
  };

  const submit = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const msg = await signUp({
        nombre: nombre.trim(),
        apellido_paterno: apellidoPaterno.trim(),
        apellido_materno: apellidoMaterno.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setSuccess(msg ?? "Registro procesado");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error al registrarse");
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
            ¡Registro procesado!
          </Text>
          <Text className="text-content-muted text-center mb-8 leading-5">{success}</Text>
          <Button title="Ir al Login" onPress={() => router.replace("/login")} />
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
          contentContainerStyle={{ paddingVertical: 24 }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="items-center mb-6">
            <Logo width={60} height={63} />
          </View>

          <View className="bg-white rounded-3xl border border-outline-subtle p-6 shadow-sm max-w-md w-full mx-auto">
            <Text className="text-2xl font-bold text-content-main mb-1">Crear cuenta</Text>
            <Text className="text-content-muted text-sm mb-6">
              Empieza a monitorear tus cultivos.
            </Text>

            <View className="gap-4">
              {error ? <Alert variant="error" message={error} /> : null}

              <Input
                label="Nombre(s)"
                value={nombre}
                onChangeText={setNombre}
                placeholder="Juan"
              />
              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Input
                    label="Apellido paterno"
                    value={apellidoPaterno}
                    onChangeText={setApellidoPaterno}
                    placeholder="Pérez"
                  />
                </View>
                <View className="flex-1">
                  <Input
                    label="Apellido materno"
                    value={apellidoMaterno}
                    onChangeText={setApellidoMaterno}
                    placeholder="López"
                  />
                </View>
              </View>
              <Input
                label="Correo electrónico"
                value={email}
                onChangeText={setEmail}
                placeholder="tu@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <PasswordField
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
              />
              <PasswordField
                label="Confirmar contraseña"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
              />

              {/* Checklist en vivo de requisitos */}
              <View className="bg-bg-main rounded-xl p-4 gap-2">
                {PASSWORD_REQUISITOS.map((r) => {
                  const ok = reqs[r.key];
                  return (
                    <View key={r.key} className="flex-row items-center gap-2">
                      <View
                        className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-green-500" : "bg-outline-strong"}`}
                      />
                      <Text className={`text-xs ${ok ? "text-green-700" : "text-content-muted"}`}>
                        {r.label}
                      </Text>
                    </View>
                  );
                })}
                <Text className={`text-xs ${password && password === confirmPassword ? "text-green-700" : password || confirmPassword ? "text-content-muted" : ""}`}>
                  {password && password === confirmPassword ? "✓ Las contraseñas coinciden" : "Las contraseñas deben coincidir"}
                </Text>
              </View>

              <Pressable onPress={() => setAgreed(!agreed)} className="flex-row items-start gap-2">
                <View
                  className={`w-5 h-5 rounded border items-center justify-center mt-0.5 ${
                    agreed ? "bg-brand-main border-brand-main" : "border-outline-strong bg-white"
                  }`}
                >
                  {agreed ? <Text className="text-white text-xs font-bold">✓</Text> : null}
                </View>
                <Text className="text-content-muted text-xs flex-1 leading-4">
                  Acepto los{" "}
                  <Link href="/terms" className="text-brand-main underline">términos</Link> y la{" "}
                  <Link href="/privacy" className="text-brand-main underline">política de privacidad</Link>
                </Text>
              </Pressable>

              <Button
                title="Crear cuenta"
                onPress={submit}
                isLoading={loading}
                loadingText="Creando cuenta..."
              />

              <View className="flex-row justify-center gap-1 mt-1">
                <Text className="text-content-muted text-sm">¿Ya tienes cuenta?</Text>
                <Link href="/login">
                  <Text className="text-brand-main font-semibold text-sm">Inicia sesión</Text>
                </Link>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}