import React from "react";
import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  ScrollView,
} from "react-native";
import { Feather } from "@expo/vector-icons";

interface ModalProps {
  visible: boolean;
  onClose?: () => void;
  title?: string;
  children: React.ReactNode;
  hideClose?: boolean;
}

export default function Modal({
  visible,
  onClose,
  title,
  children,
  hideClose,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end sm:justify-center">
        <View className="bg-white rounded-t-3xl sm:rounded-3xl max-h-[92%]">
          <View className="flex-row items-center justify-between px-5 pt-4 pb-2 border-b border-outline-subtle">
            {title ? (
              <Text className="text-lg font-bold text-content-main">{title}</Text>
            ) : (
              <View />
            )}
            {!hideClose && onClose ? (
              <Pressable onPress={onClose} hitSlop={10}>
                <Feather name="x" size={22} color="#4B5563" />
              </Pressable>
            ) : null}
          </View>
          <ScrollView contentContainerStyle={{ padding: 20 }}>{children}</ScrollView>
        </View>
      </View>
    </RNModal>
  );
}