"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OAuthCompletePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/home");
  }, [router]);

  return (
    <main className="min-h-screen bg-bg-main flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-xl font-semibold text-content-main">Completando inicio de sesion</h1>
        <p className="mt-2 text-sm text-content-subtle">Un momento...</p>
      </div>
    </main>
  );
}
