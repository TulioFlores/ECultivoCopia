import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  TextInput,
  Modal as RNModal,
  Alert as RNAIert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import StatusBanner from "./StatusBanner";
import Button from "@/components/ui/Button";
import type { PlantData } from "@/lib/types";
import { enmascararMac, esDispositivoEnLinea, formatoFechaEs } from "@/lib/utils";
import * as api from "@/lib/api";

interface PlantCardProps {
  plant: PlantData;
  onDelete?: (id: string, password: string) => Promise<void>;
  showActions?: boolean;
}

export default function PlantCard({ plant, onDelete, showActions = true }: PlantCardProps) {
  const router = useRouter();
  const [updatingImage, setUpdatingImage] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  const online = esDispositivoEnLinea(plant.ultima_conexion);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      RNAIert.alert("Permiso requerido", "Se necesita acceso a tus fotos para cambiar la imagen de la planta.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (result.canceled || !result.assets?.length) return;
    const asset = result.assets[0];
    setUpdatingImage(true);
    try {
      const formData = new FormData();
      formData.append("photo", {
        uri: asset.uri,
        name: `planta_${plant.id}.jpg`,
        type: "image/jpeg",
      } as any);
      await api.actualizarImagen(plant.id, formData);
      RNAIert.alert("Listo", "Imagen actualizada correctamente.");
    } catch (e) {
      RNAIert.alert("Error", e instanceof Error ? e.message : "No se pudo actualizar la imagen.");
    } finally {
      setUpdatingImage(false);
    }
  };

  const confirmDelete = async () => {
    if (!deletePassword) return;
    setDeleting(true);
    try {
      await onDelete?.(plant.id, deletePassword);
      setDeleteOpen(false);
      setDeletePassword("");
    } catch (e) {
      RNAIert.alert("Error", e instanceof Error ? e.message : "No se pudo eliminar la planta.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View className="bg-white rounded-3xl p-5 border border-outline-subtle shadow-sm">
      {/* Imagen */}
      <Pressable onPress={pickImage} className="h-44 rounded-2xl bg-surface-hover overflow-hidden relative">
        {plant.image_url ? (
          <Image source={{ uri: plant.image_url }} className="w-full h-full" resizeMode="contain" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Feather name="image" size={40} color="#9CA3AF" />
            <Text className="text-content-muted text-xs mt-2 font-medium">Agregar imagen</Text>
          </View>
        )}
        {updatingImage ? (
          <View className="absolute inset-0 bg-black/30 items-center justify-center">
            <Text className="text-white font-semibold">Actualizando...</Text>
          </View>
        ) : null}
      </Pressable>

      {/* Alias + conexión */}
      <View className="flex-row items-center justify-between mt-3">
        <Text className="text-lg font-bold text-content-main">{plant.alias}</Text>
        <View className="flex-row items-center gap-1.5 rounded-full bg-bg-main border border-outline-subtle px-2.5 py-1">
          <View className={`w-2 h-2 rounded-full ${online ? "bg-green-500" : "bg-neutral-300"}`} />
          <Text className="text-[10px] font-bold uppercase text-content-muted">
            {online ? "En Línea" : "Desconectado"}
          </Text>
        </View>
      </View>

      {/* Especie */}
      <View className="flex-row items-center gap-1.5 mt-1">
        <Feather name="feather" size={14} color="#228B22" />
        <Text className="text-content-muted text-sm italic">
          {plant.nombre_comun || plant.nombre_cientifico}
        </Text>
      </View>

      {/* Info técnica */}
      <View className="flex-row gap-3 mt-3">
        <View className="flex-1 flex-row items-center gap-2 bg-blue-50 rounded-lg px-3 py-2">
          <Feather name="wifi" size={16} color="#3B82F6" />
          <Text className="text-content-muted text-xs font-medium">{enmascararMac(plant.mac_address)}</Text>
        </View>
        <View className="flex-1 flex-row items-center gap-2 bg-purple-50 rounded-lg px-3 py-2">
          <Feather name="calendar" size={16} color="#9333EA" />
          <Text className="text-content-muted text-xs font-medium">{formatoFechaEs(plant.fecha_vinculacion)}</Text>
        </View>
      </View>

      {/* Estado IA */}
      <StatusBanner
        prediccion={plant.ultima_prediccion}
        confianza={plant.confianza}
        horasParaEstres={plant.horas_para_estres}
        clusterId={plant.cluster_id}
      />

      {/* Acciones */}
      {showActions ? (
        <View className="flex-row items-center justify-between mt-4">
          <Pressable
            onPress={() => router.push(`/planta/${plant.id}`)}
            className="flex-row items-center gap-1"
          >
            <Text className="text-success-main font-semibold">Ver Detalles</Text>
            <Feather name="chevron-right" size={18} color="#44A944" />
          </Pressable>
          <Pressable onPress={() => setDeleteOpen(true)} className="p-2">
            <Feather name="trash-2" size={18} color="#D32F2F" />
          </Pressable>
        </View>
      ) : null}

      {/* Modal de eliminación */}
      <RNModal visible={deleteOpen} transparent animationType="fade" onRequestClose={() => setDeleteOpen(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center px-6">
          <View className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <Text className="text-lg font-bold text-content-main mb-2">Eliminar planta</Text>
            <Text className="text-content-muted text-sm mb-4">
              Para confirmar, ingresa tu contraseña. Esta acción desvincula el dispositivo.
            </Text>
            <TextInput
              secureTextEntry
              value={deletePassword}
              onChangeText={setDeletePassword}
              placeholder="Contraseña"
              placeholderTextColor="#9CA3AF"
              className="border border-outline-strong rounded-lg px-4 py-3 mb-4"
            />
            <View className="flex-row gap-3">
              <View className="flex-1">
                <Button title="Cancelar" variant="outline" onPress={() => setDeleteOpen(false)} />
              </View>
              <View className="flex-1">
                <Button
                  title="Eliminar"
                  variant="danger"
                  onPress={confirmDelete}
                  isLoading={deleting}
                  disabled={!deletePassword}
                />
              </View>
            </View>
          </View>
        </View>
      </RNModal>
    </View>
  );
}