import React, { useState } from "react";
import { View, Text } from "react-native";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import * as api from "@/lib/api";
import { checkPassword, passwordOk, PASSWORD_REQUISITOS } from "@/lib/utils";

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function ChangePasswordModal({ visible, onClose }: ChangePasswordModalProps) {
  const [passwordActual, setPasswordActual] = useState("");
  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const reqs = checkPassword(passwordNueva);

  const handleClose = () => {
    setPasswordActual("");
    setPasswordNueva("");
    setConfirmar("");
    setError(null);
    setSuccess(false);
    onClose();
  };

  const submit = async () => {
    setError(null);
    if (!passwordActual) {
      setError("Ingresa tu contraseña actual");
      return;
    }
    if (!passwordOk(passwordNueva)) {
      setError("La nueva contraseña no cumple los requisitos");
      return;
    }
    if (passwordNueva !== confirmar) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setLoading(true);
    try {
      await api.changePassword(passwordActual, passwordNueva);
      setSuccess(true);
      setTimeout(handleClose, 1800);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo cambiar la contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} onClose={handleClose} title="Cambiar contraseña">
      <View className="gap-4">
        {error ? <Alert variant="error" message={error} /> : null}
        {success ? <Alert variant="success" title="✓" message="Contraseña actualizada. Cierra sesión y vuelve a entrar." /> : null}

        {!success ? (
          <>
            <Input
              label="Contraseña actual"
              value={passwordActual}
              onChangeText={setPasswordActual}
              placeholder="••••••••"
              secureTextEntry
            />
            <Input
              label="Nueva contraseña"
              value={passwordNueva}
              onChangeText={setPasswordNueva}
              placeholder="••••••••"
              secureTextEntry
            />
            <Input
              label="Confirmar nueva contraseña"
              value={confirmar}
              onChangeText={setConfirmar}
              placeholder="••••••••"
              secureTextEntry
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
            <Button title="Actualizar contraseña" onPress={submit} isLoading={loading} />
          </>
        ) : null}
      </View>
    </Modal>
  );
}