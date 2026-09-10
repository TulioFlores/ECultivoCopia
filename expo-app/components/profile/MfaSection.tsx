import React, { useEffect, useState } from "react";
import { View, Text } from "react-native";
import QRCode from "react-native-qrcode-svg";
import Modal from "@/components/ui/Modal";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import * as api from "@/lib/api";

export default function MfaSection() {
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [setup, setSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [disableCode, setDisableCode] = useState("");
  const [showDisable, setShowDisable] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    api.mfaStatus().then((res) => setEnabled(res.enabled)).catch(() => setEnabled(false));
  }, []);

  const startSetup = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const res = await api.mfaSetup();
      setSetup(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo iniciar la configuración");
    } finally {
      setLoading(false);
    }
  };

  const verify = async () => {
    if (code.length < 6) return;
    setError(null);
    setLoading(true);
    try {
      await api.mfaVerify(code);
      setSuccess("Autenticación en dos pasos activada.");
      setSetup(null);
      setCode("");
      setEnabled(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Código inválido");
    } finally {
      setLoading(false);
    }
  };

  const disable = async () => {
    if (!password || disableCode.length < 6) return;
    setError(null);
    setLoading(true);
    try {
      await api.mfaDisable(password, disableCode);
      setSuccess("Autenticación en dos pasos desactivada.");
      setShowDisable(false);
      setPassword("");
      setDisableCode("");
      setEnabled(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo desactivar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-white rounded-3xl border border-outline-subtle p-5">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-lg font-bold text-content-main">Autenticación en dos pasos</Text>
        <View className={`rounded-full px-3 py-1 ${enabled ? "bg-success-subtle" : "bg-bg-main"}`}>
          <Text className={`text-xs font-bold ${enabled ? "text-success-main" : "text-content-muted"}`}>
            {enabled ? "Activo" : "Inactivo"}
          </Text>
        </View>
      </View>
      <Text className="text-content-muted text-sm">
        Añade una capa extra de seguridad usando una app de autenticador (Google Authenticator, etc.).
      </Text>

      {error ? <View className="mt-3"><Alert variant="error" message={error} /></View> : null}
      {success ? <View className="mt-3"><Alert variant="success" message={success} /></View> : null}

      {/* Configuración */}
      {setup ? (
        <View className="mt-4 items-center bg-bg-main rounded-2xl p-4">
          <Text className="font-bold text-content-main mb-3">Escanea el código QR</Text>
          <QRCode value={setup.otpauthUrl} size={176} />
          <View className="mt-3 w-full">
            <Text className="text-xs text-content-muted mb-1">Clave manual (secret)</Text>
            <Text selectable className="font-mono text-brand-strong bg-white rounded-lg p-2 text-center text-sm">
              {setup.secret}
            </Text>
          </View>
          <View className="mt-4 w-full gap-3">
            <Input
              label="Código de verificación (6 dígitos)"
              value={code}
              onChangeText={(t) => setCode(t.replace(/[^0-9]/g, "").slice(0, 6))}
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              className="text-center tracking-[0.4em]"
            />
            <Button title="Verificar y activar" onPress={verify} isLoading={loading} disabled={code.length < 6} />
            <Button title="Cancelar" variant="outline" onPress={() => { setSetup(null); setCode(""); }} />
          </View>
        </View>
      ) : enabled ? (
        <Button title="Desactivar MFA" variant="outline" className="mt-4 w-auto px-4 py-2" onPress={() => setShowDisable(true)} />
      ) : (
        <Button title="Activar MFA" className="mt-4 w-auto px-4 py-2" onPress={startSetup} isLoading={loading} />
      )}

      {/* Modal de desactivación */}
      <Modal visible={showDisable} onClose={() => setShowDisable(false)} title="Desactivar MFA">
        <View className="gap-4">
          {error ? <Alert variant="error" message={error} /> : null}
          <Input
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />
          <Input
            label="Código de autenticación"
            value={disableCode}
            onChangeText={(t) => setDisableCode(t.replace(/[^0-9]/g, "").slice(0, 6))}
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
          />
          <Button
            title="Confirmar desactivación"
            variant="danger"
            onPress={disable}
            isLoading={loading}
            disabled={!password || disableCode.length < 6}
          />
        </View>
      </Modal>
    </View>
  );
}