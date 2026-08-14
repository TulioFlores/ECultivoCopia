"use client";

import dynamic from "next/dynamic";

const Chatbot = dynamic(
  () => import("@/components/Home/Chatbot").then((mod) => mod.Chatbot),
  { ssr: false, loading: () => null }
);

export const ChatbotLauncher = () => {
  return <Chatbot />;
};
