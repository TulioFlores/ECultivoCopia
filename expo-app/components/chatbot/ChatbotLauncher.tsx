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
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Bee from "@/components/brand/Bee";
import * as api from "@/lib/api";

interface Mensaje {
  role: "user" | "assistant";
  content: string;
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
  const [open, setOpen] = useState(!!defaultOpen);
  const [messages, setMessages] = useState<Mensaje[]>([
    {
      role: "assistant",
      content: "¡Hola! Soy **EBee**, tu asistente agrónomo. ¿Cómo va tu planta hoy?",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || typing) return;
    setInput("");
    const history = messages
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setTyping(true);
    try {
      const res = await api.chatAI(text, history, "/home");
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
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="absolute bottom-0 right-0 left-0 top-0 z-50"
      pointerEvents="box-none"
    >
      <View className="flex-1 relative">
        {/* Overlay para cerrar */}
        <Pressable onPress={() => setOpen(false)} className="flex-1 bg-black/20" />

        <View className="absolute bottom-0 right-4 left-4 sm:left-auto sm:w-96 bg-white/95 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl">
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-outline-subtle bg-bee-light">
            <View className="flex-row items-center gap-2">
              <Bee width={26} height={29} />
              <View>
                <Text className="font-bold text-bee-dark">EBee · Asistente Agrónomo</Text>
                <View className="flex-row items-center gap-1">
                  <View className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  <Text className="text-bee-dark/70 text-[10px]">En línea</Text>
                </View>
              </View>
            </View>
            <Pressable onPress={() => setOpen(false)} hitSlop={10}>
              <Feather name="x" size={20} color="#854D0E" />
            </Pressable>
          </View>

          {/* Mensajes */}
          <ScrollView
            ref={scrollRef}
            className="p-3"
            style={{ maxHeight: 340 }}
            contentContainerStyle={{ gap: 8 }}
          >
            {messages.map((m, i) => (
              <View
                key={i}
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl ${
                  m.role === "user" ? "self-end bg-bee-light" : "self-start bg-gray-100"
                }`}
              >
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

          {/* Input */}
          <View className="flex-row items-center gap-2 border-t border-outline-subtle px-3 py-2.5">
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Pregúntame sobre tu planta..."
              placeholderTextColor="#9CA3AF"
              className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-gray-800 text-sm"
              onSubmitEditing={send}
              multiline
            />
            <Pressable
              onPress={send}
              disabled={typing || !input.trim()}
              className="w-9 h-9 rounded-full bg-[#FBBF10] items-center justify-center active:opacity-80 disabled:opacity-40"
            >
              {typing ? (
                <ActivityIndicator size="small" color="#854D0E" />
              ) : (
                <Feather name="send" size={15} color="#854D0E" />
              )}
            </Pressable>
          </View>

          {/* Sugerencias */}
          <View className="px-3 pb-3 flex-row flex-wrap gap-2">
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
      </View>
    </KeyboardAvoidingView>
  );
}