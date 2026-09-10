import React, { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import Input from "@/components/ui/Input";
import PasswordField from "@/components/ui/PasswordField";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import * as api from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { PerfilUsuario } from "@/lib/types";
import { validarNombre } from "@/lib/utils";

export default function UserInfo() {
  const { user, refreshUser } = useAuth();
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);
  const [editing, setEditing] = useState(false);
  const [nombre, setNombre] = useState("");
  const [apellidoPaterno, setApellidoPaterno] = useState("");
  const [apellidoMaterno, setApellidoMaterno] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const startEditing = (p: PerfilUsuario) => {
    setNombre(p.nombre);
    setApellidoPaterno(p.apellido_paterno);
    setApellidoMaterno(p.apellido_materno);
    setEmail(p.email);
  };

  useEffect(() => {
    api
      .getPerfil()
      .then((res) => {
        setPerfil(res.datos);
        startEditing(res.datos);
      })
      .catch(() => {});
  }, []);

  const save = async () => {
    setError(null);
    setSuccess(null);
    if (!validarNombre(nombre) || nombre.length < 2) {
      setError("El nombre solo puede contener letras");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Ingresa un correo válido");
      return;
    }
    if (!password) {
      setError("Ingresa tu contraseña actual para confirmar los cambios");
      return;
    }
    setLoading(true);
    try {
      await api.updatePerfil({
        nombre: nombre.trim(),
        apellido_paterno: apellidoPaterno.trim(),
        apellido_materno: apellidoMaterno.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      setSuccess("Información actualizada correctamente.");
      setEditing(false);
      setPassword("");
      if (user) await refreshUser({ ...user, nombre: nombre.trim(), email: email.trim().toLowerCase() });
      const upd = await api.getPerfil();
      setPerfil(upd.datos);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo actualizar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white rounded-3xl border border-outline-subtle p-5">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-bold text-content-main">Información del Usuario</Text>
        {!editing ? (
          <Pressable onPress={() => { setEditing(true); startEditing(perfil!); }}>
            <Text className="text-brand-main font-semibold">Editar</Text>
          </Pressable>
        ) : null}
      </View>

      {success ? <View className="mb-4"><Alert variant="success" message={success} /></View> : null}
      {error ? <View className="mb-4"><Alert variant="error" message={error} /></View> : null}

      {editing ? (
        <View className="gap-3">
          <Input label="Nombre(s)" value={nombre} onChangeText={setNombre} placeholder="Juan" />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Input label="Apellido paterno" value={apellidoPaterno} onChangeText={setApellidoPaterno} />
            </View>
            <View className="flex-1">
              <Input label="Apellido materno" value={apellidoMaterno} onChangeText={setApellidoMaterno} />
            </View>
          </View>
          <Input label="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          <PasswordField
            label="Contraseña actual"
            value={password}
            onChangeText={setPassword}
            placeholder="Necesaria para confirmar los cambios"
          />
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Button title="Cancelar" variant="outline" onPress={() => { setEditing(false); setError(null); setSuccess(null); }} />
            </View>
            <View className="flex-1">
              <Button title="Guardar" onPress={save} isLoading={loading} />
            </View>
          </View>
        </View>
      ) : (
        <View className="gap-2">
          <InfoRow label="Nombre" value={`${perfil?.nombre ?? ""} ${perfil?.apellido_paterno ?? ""} ${perfil?.apellido_materno ?? ""}`.trim()} />
          <InfoRow label="Correo" value={perfil?.email ?? ""} />
        </View>
      )}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row py-2 border-b border-outline-subtle">
      <Text className="w-24 text-content-muted">{label}</Text>
      <Text className="flex-1 text-content-main font-medium">{value}</Text>
    </View>
  );
}