"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Alert } from "@/components/UI/Alert";
import { Button } from "@/components/UI/Button";
import { csrfFetch } from "@/lib/csrf";

export default function OAuthMfaPage() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const normalizeCode = (value: string) => value.replace(/\D/g, "").slice(0, 6);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await csrfFetch("/api/auth/google/mfa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || "No pudimos verificar el codigo");
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      router.replace("/home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hubo un error de conexion");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-bg-main flex items-center justify-center px-6 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-md space-y-5">
        <Alert message={error} variant="error" />

        <div className="rounded-lg border border-outline-subtle bg-surface p-6 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-dark">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-content-main">Verifica tu identidad</h1>
              <p className="mt-1 text-sm leading-5 text-content-muted">
                Tu cuenta tiene MFA activo. Ingresa el codigo de 6 digitos de tu app autenticadora para completar el acceso con Google.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="oauthMfaCode" className="label-form mb-2 block">
              Codigo de autenticacion
            </label>
            <input
              id="oauthMfaCode"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              placeholder="000000"
              value={code}
              onChange={(event) => setCode(normalizeCode(event.target.value))}
              className="input-field w-full text-center text-2xl font-semibold tracking-[0.45em]"
              required
            />
            <p className="mt-2 text-xs text-content-muted">
              Si el codigo expiro, usa el nuevo codigo que muestra tu app.
            </p>
          </div>
        </div>

        <Button
          type="submit"
          isLoading={isLoading}
          loadingText="Verificando..."
          disabled={code.length !== 6}
        >
          Verificar codigo
        </Button>

        <Link
          href="/login"
          className="mx-auto flex w-fit items-center gap-2 text-sm font-medium text-content-muted transition-colors hover:text-content-main"
        >
          <ArrowLeft size={16} />
          Volver al inicio de sesion
        </Link>
      </form>
    </main>
  );
}
