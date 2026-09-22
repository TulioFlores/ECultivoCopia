import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  StatusBar,
  Alert,
  Linking,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { Feather } from "@expo/vector-icons";
import Bee from "@/components/brand/Bee";
import * as api from "@/lib/api";

interface Mensaje {
  role: "user" | "assistant";
  content: string;
  images?: string[];
}

interface ImagenChat {
  uri: string;
  type: string;
  data: string;
}

// Renderiza texto con **negritas**, *itálicas* y saltos de línea
function RichText({ text, mine }: { text: string; mine?: boolean }) {
  const base = mine ? "text-bee-dark" : "text-gray-800";
  const parts: React.ReactNode[] = [];
  const lines = text.split("\n");
  lines.forEach((line, li) => {
    const regex = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let key = 0;
    while ((m = regex.exec(line)) !== null) {
      if (m.index > last) {
        parts.push(<Text key={`${li}-${key++}`} className={base}>{line.slice(last, m.index)}</Text>);
      }
      const bold = m[1];
      const italic = m[2];
      parts.push(
        <Text key={`${li}-${key++}`} className={`${base} ${bold ? "font-bold" : "italic"}`}>
          {bold ?? italic}
        </Text>
      );
      last = m.index + m[0].length;
    }
    if (last < line.length) {
      parts.push(<Text key={`${li}-${key++}`} className={base}>{line.slice(last)}</Text>);
    }
    if (li < lines.length - 1) parts.push(<Text key={`${li}-nl`}>{"\n"}</Text>);
  });
  return <Text>{parts}</Text>;
}

interface ChatbotLauncherProps {
  defaultOpen?: boolean;
}

export default function ChatbotLauncher({ defaultOpen }: ChatbotLauncherProps) {
  const topInset = Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 44;
  const [open, setOpen] = useState(!!defaultOpen);
  const [messages, setMessages] = useState<Mensaje[]>([
    {
      role: "assistant",
      content: "¡Hola! Soy **EBee**, tu asistente agrónomo. ¿Cómo va tu planta hoy?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [pendingImages, setPendingImages] = useState<ImagenChat[]>([]);
  const [preparingImage, setPreparingImage] = useState(false);
  const imagePickerBusy = useRef(false);
  const scrollRef = useRef<ScrollView>(null);

  const send = async () => {
    const text = input.trim();
    if ((!text && pendingImages.length === 0) || typing || imagePickerBusy.current) return;
    setInput("");
    const images = pendingImages;
    setPendingImages([]);
    const history = messages
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: text || "Analiza esta imagen.", images: images.map((image) => image.uri) }]);
    setTyping(true);
    try {
      const res = await api.chatAI(text, history, "/home", images.map(({ type, data }) => ({ type, data })));
      setMessages((prev) => [...prev, { role: "assistant", content: res.response }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Lo sentimos, no pude responder en este momento. Intenta de nuevo." },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const addImage = async (source: "camera" | "library") => {
    if (pendingImages.length >= 5 || typing || imagePickerBusy.current) return;
    imagePickerBusy.current = true;
    setPreparingImage(true);
    try {
    const permission = source === "camera"
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        source === "camera" ? "Permiso de cámara" : "Permiso de fotos",
        "Permite el acceso para adjuntar una foto de tu planta al chat.",
        permission.canAskAgain
          ? [{ text: "Entendido" }]
          : [{ text: "Cancelar", style: "cancel" }, { text: "Abrir ajustes", onPress: () => { void Linking.openSettings(); } }]
      );
      return;
    }
    const result = source === "camera" ? await ImagePicker.launchCameraAsync({
      mediaTypes: "images",
      cameraType: ImagePicker.CameraType.back,
      quality: 0.7,
    }) : await ImagePicker.launchImageLibraryAsync({
      mediaTypes: "images",
      allowsMultipleSelection: true,
      selectionLimit: 5 - pendingImages.length,
      quality: 0.7,
    });
    if (result.canceled) return;

    const selected = await Promise.all(result.assets.slice(0, 5 - pendingImages.length).map(async (asset) => {
      // El backend acepta hasta 4 MB por imagen. Redimensionamos a 1280 px
      // y comprimimos a JPEG para que el payload multimodal sea manejable.
      const optimized = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: Math.min(asset.width || 1280, 1280) } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG, base64: true }
      );
      return {
        uri: optimized.uri,
        type: "image/jpeg",
        data: optimized.base64 ?? "",
      };
    }));
    setPendingImages((current) => [...current, ...selected].slice(0, 5));
    } catch {
      Alert.alert("No se pudo adjuntar la foto", "Intenta de nuevo o selecciona una imagen de tu galería.");
    } finally {
      imagePickerBusy.current = false;
      setPreparingImage(false);
    }
  };

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages, typing]);

  if (!open) {
    return (
      <Pressable
        onPress={() => setOpen(true)}
        className="absolute bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-[#FBBF10] items-center justify-center shadow-lg active:scale-95"
        style={{ elevation: 6 }}
      >
        <Bee width={38} height={42} />
      </Pressable>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="absolute inset-0 z-50"
      style={{ backgroundColor: "#FFFFFF" }}
      keyboardVerticalOffset={0}
    >
      <View className="flex-1 bg-white">
        {/* Header de pantalla completa, igual que el panel principal de la web */}
        <View
          className="flex-row items-center justify-between px-5 pb-4 border-b border-outline-subtle bg-bee-light"
          style={{ paddingTop: topInset + 12 }}
        >
          <View className="flex-row items-center gap-2">
            <Bee width={30} height={33} />
            <View>
              <Text className="font-bold text-bee-dark">EBee · Asistente Agrónomo</Text>
              <View className="flex-row items-center gap-1">
                <View className="w-1.5 h-1.5 rounded-full bg-green-500" />
                <Text className="text-bee-dark/70 text-[10px]">En línea</Text>
              </View>
            </View>
          </View>
          <Pressable
            onPress={() => setOpen(false)}
            hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
            className="w-11 h-11 items-center justify-center"
          >
            <Feather name="x" size={24} color="#854D0E" />
          </Pressable>
        </View>

        {/* Mensajes: flex-1 permite que el teclado reduzca esta zona */}
        <ScrollView
          ref={scrollRef}
          className="flex-1 px-4 py-4"
          contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          {messages.map((m, i) => (
            <View
              key={i}
              className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl ${
                m.role === "user" ? "self-end bg-bee-light" : "self-start bg-gray-100"
              }`}
            >
              {m.images?.map((uri) => <Image key={uri} source={{ uri }} className="w-40 h-32 rounded-xl mb-2" />)}
              <RichText text={m.content} mine={m.role === "user"} />
            </View>
          ))}
          {typing ? (
            <View className="self-start bg-gray-100 px-4 py-3 rounded-2xl flex-row gap-1.5">
              {[0, 1, 2].map((i) => (
                <View key={i} className="w-2 h-2 rounded-full bg-gray-400" />
              ))}
            </View>
          ) : null}
        </ScrollView>

        {/* Input permanece pegado al teclado gracias a KeyboardAvoidingView */}
        {pendingImages.length > 0 ? (
          <ScrollView horizontal className="border-t border-outline-subtle px-4 pt-2" contentContainerStyle={{ gap: 8 }}>
            {pendingImages.map((image, index) => (
              <View key={`${image.uri}-${index}`} className="relative">
                <Image source={{ uri: image.uri }} className="w-16 h-16 rounded-lg" />
                <Pressable onPress={() => setPendingImages((current) => current.filter((_, i) => i !== index))} className="absolute -right-1 -top-1 w-5 h-5 rounded-full bg-gray-800 items-center justify-center">
                  <Feather name="x" size={12} color="white" />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        ) : null}
        <View className="flex-row items-center gap-2 border-t border-outline-subtle px-4 py-3">
          <Pressable accessibilityRole="button" accessibilityLabel="Tomar foto" onPress={() => addImage("camera")} disabled={typing || preparingImage || pendingImages.length >= 5} className="w-10 h-10 rounded-full bg-bee-light items-center justify-center disabled:opacity-40">
            <Feather name="camera" size={18} color="#854D0E" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Adjuntar imagen de galería" onPress={() => addImage("library")} disabled={typing || preparingImage || pendingImages.length >= 5} className="w-10 h-10 rounded-full bg-bee-light items-center justify-center disabled:opacity-40">
            <Feather name="image" size={18} color="#854D0E" />
          </Pressable>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Pregúntame sobre tu planta..."
            placeholderTextColor="#9CA3AF"
            className="flex-1 bg-gray-100 rounded-full px-4 py-3 text-gray-800 text-sm"
            onSubmitEditing={send}
            multiline
          />
          <Pressable
            onPress={send}
            disabled={typing || preparingImage || (!input.trim() && pendingImages.length === 0)}
            className="w-10 h-10 rounded-full bg-[#FBBF10] items-center justify-center active:opacity-80 disabled:opacity-40"
          >
            {typing || preparingImage ? (
              <ActivityIndicator size="small" color="#854D0E" />
            ) : (
              <Feather name="send" size={16} color="#854D0E" />
            )}
          </Pressable>
        </View>

        {/* Sugerencias */}
        <View className="px-4 pb-4 pt-1 flex-row flex-wrap gap-2">
          {["¿Cómo va mi planta?", "Consejos de riego"].map((s) => (
            <Pressable
              key={s}
              onPress={() => setInput(s)}
              className="bg-bee-light px-3 py-1.5 rounded-full border border-bee/30"
            >
              <Text className="text-bee-dark text-xs">{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
