import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ECultivo",
  description: "Control de cultivos",
};

import { Chatbot } from "@/components/Home/Chatbot";
import PageTitle from "@/components/PageTitle";
import SelfXssWarning from "@/components/Security/SelfXssWarning";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <PageTitle />
        <SelfXssWarning />
        {children}
        <Chatbot />
        <Script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
