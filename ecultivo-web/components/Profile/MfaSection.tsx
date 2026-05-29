'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { csrfFetch } from '@/lib/csrf';

interface SetupData {
  secret: string;
  otpauthUrl: string;
}

type Message = { type: 'success' | 'error'; text: string };

const steps = [
  {
    title: 'Abre tu app autenticadora',
    text: 'Usa Microsoft Authenticator, Google Authenticator o una app compatible.'
  },
  {
    title: 'Agrega una cuenta nueva',
    text: 'Elige la opcion de escanear codigo QR o ingresar clave manual.'
  },
  {
    title: 'Confirma el codigo',
    text: 'Escribe el codigo de 6 digitos que aparece en tu app para activar MFA.'
  }
];

export default function MfaSection() {
  const [enabled, setEnabled] = useState(false);
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState<'secret' | 'uri' | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch('/api/usuarios/mfa/status', {
          credentials: 'include'
        });
        const data = await response.json();
        if (response.ok) {
          setEnabled(Boolean(data.enabled));
        }
      } catch {
        setMessage({ type: 'error', text: 'No se pudo consultar el estado de MFA' });
      }
    };

    fetchStatus();
  }, []);

  const normalizeCode = (value: string) => value.replace(/\D/g, '').slice(0, 6);

  const copyValue = async (value: string, type: 'secret' | 'uri') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setMessage({ type: 'error', text: 'No se pudo copiar al portapapeles' });
    }
  };

  const cancelSetup = () => {
    setSetupData(null);
    setCode('');
    setCopied(null);
    setMessage(null);
  };

  const startSetup = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await csrfFetch('/api/usuarios/mfa/setup', {
        method: 'POST',
        credentials: 'include'
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'No se pudo iniciar MFA');
      }

      setSetupData({ secret: data.secret, otpauthUrl: data.otpauthUrl });
      setCode('');
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudo iniciar MFA'
      });
    } finally {
      setLoading(false);
    }
  };

  const verifySetup = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await csrfFetch('/api/usuarios/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'Codigo invalido');
      }

      setEnabled(true);
      setSetupData(null);
      setCode('');
      setMessage({ type: 'success', text: 'Autenticacion en dos pasos activada' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudo activar MFA'
      });
    } finally {
      setLoading(false);
    }
  };

  const disableMfa = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const response = await csrfFetch('/api/usuarios/mfa/disable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password, code: disableCode })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.mensaje || 'No se pudo desactivar MFA');
      }

      setEnabled(false);
      setPassword('');
      setDisableCode('');
      setMessage({ type: 'success', text: 'Autenticacion en dos pasos desactivada' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'No se pudo desactivar MFA'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-4">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex gap-3">
            <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-dark">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-content-main">Autenticacion en dos pasos</h3>
              <p className="text-sm text-content-muted mt-1">
                {enabled
                  ? 'Tu cuenta pedira un codigo temporal al iniciar sesion con correo y contrasena.'
                  : 'Protege tu cuenta con un codigo temporal desde una app autenticadora.'}
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
              enabled ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-600'
            }`}
          >
            {enabled ? 'Activo' : 'Inactivo'}
          </span>
        </div>

        {message && (
          <div
            className={`p-3 rounded-md text-sm ${
              message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {message.text}
          </div>
        )}

        {!enabled && !setupData && (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="rounded-md border border-outline-subtle p-4">
                  <div className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-brand-main text-sm font-bold text-white">
                    {index + 1}
                  </div>
                  <h4 className="text-sm font-semibold text-content-main">{step.title}</h4>
                  <p className="mt-1 text-xs leading-5 text-content-muted">{step.text}</p>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={startSetup}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-brand-main px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
            >
              <ShieldCheck size={16} />
              {loading ? 'Preparando...' : 'Empezar configuracion'}
            </button>
          </div>
        )}

        {!enabled && setupData && (
          <div className="space-y-5">
            <div className="rounded-md border border-brand-main/30 bg-brand-soft/40 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-main text-sm font-bold text-white">
                  1
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-content-main">Registra ECultivo en tu autenticador</h4>
                  <p className="mt-1 text-sm text-content-muted">
                    En tu app, elige agregar cuenta y escanea este codigo QR. Si estas en el telefono, usa el boton para abrirlo directo.
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-[220px,1fr]">
                    <div className="flex flex-col items-center rounded-md bg-white p-4 shadow-sm ring-1 ring-outline-subtle">
                      <QRCodeSVG
                        value={setupData.otpauthUrl}
                        size={176}
                        level="M"
                        includeMargin
                        aria-label="Codigo QR para configurar MFA"
                      />
                      <p className="mt-3 text-center text-xs text-content-muted">
                        Escanea con tu app autenticadora
                      </p>
                    </div>
                    <div className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={setupData.otpauthUrl}
                          className="inline-flex items-center gap-2 rounded-md bg-brand-main px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
                        >
                          <ExternalLink size={16} />
                          Abrir en autenticador
                        </a>
                        <button
                          type="button"
                          onClick={() => copyValue(setupData.secret, 'secret')}
                          className="inline-flex items-center gap-2 rounded-md border border-outline-strong px-3 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-hover"
                        >
                          <Copy size={16} />
                          {copied === 'secret' ? 'Clave copiada' : 'Copiar clave'}
                        </button>
                      </div>
                      <div className="rounded-md bg-white/70 p-3">
                        <p className="mb-2 text-xs font-semibold uppercase text-content-muted">Clave manual</p>
                        <code className="block break-all text-sm font-semibold tracking-wide text-content-main">
                          {setupData.secret}
                        </code>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-md border border-outline-subtle p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-main text-sm font-bold text-white">
                  2
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-content-main">Escribe el codigo que aparece en la app</h4>
                  <p className="mt-1 text-sm text-content-muted">
                    El codigo cambia cada pocos segundos. Usa el codigo actual para confirmar que la configuracion quedo correcta.
                  </p>
                  <div className="mt-4 max-w-xs">
                    <label className="label-form mb-2 block">Codigo de 6 digitos</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={code}
                      onChange={(event) => setCode(normalizeCode(event.target.value))}
                      className="input-field w-full text-center text-lg font-semibold tracking-[0.35em]"
                      placeholder="000000"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={verifySetup}
                      disabled={loading || code.length !== 6}
                      className="inline-flex items-center gap-2 rounded-md bg-brand-main px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
                    >
                      <CheckCircle2 size={16} />
                      {loading ? 'Verificando...' : 'Activar MFA'}
                    </button>
                    <button
                      type="button"
                      onClick={cancelSetup}
                      disabled={loading}
                      className="inline-flex items-center gap-2 rounded-md border border-outline-strong px-4 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-hover disabled:opacity-50"
                    >
                      <X size={16} />
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <details className="rounded-md border border-outline-subtle p-4">
              <summary className="cursor-pointer text-sm font-semibold text-content-main">
                Opciones avanzadas
              </summary>
              <div className="mt-3 space-y-3">
                <p className="text-sm text-content-muted">
                  Algunas apps permiten pegar una URI completa en lugar de la clave manual.
                </p>
                <code className="block break-all rounded-md bg-zinc-100 p-3 text-xs text-zinc-800">
                  {setupData.otpauthUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyValue(setupData.otpauthUrl, 'uri')}
                  className="inline-flex items-center gap-2 rounded-md border border-outline-strong px-3 py-2 text-sm font-medium text-content-main transition-colors hover:bg-surface-hover"
                >
                  <Copy size={16} />
                  {copied === 'uri' ? 'URI copiada' : 'Copiar URI'}
                </button>
              </div>
            </details>
          </div>
        )}

        {enabled && (
          <div className="space-y-4 rounded-md border border-outline-subtle p-4">
            <div className="flex items-start gap-3 text-green-700">
              <CheckCircle2 className="mt-0.5 shrink-0" size={18} />
              <p className="text-sm">
                MFA esta activo. Para desactivarlo, confirma tu contrasena actual y un codigo vigente del autenticador.
              </p>
            </div>
            <div>
              <label className="label-form mb-2 block">Contrasena actual</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="input-field w-full"
              />
            </div>
            <div>
              <label className="label-form mb-2 block">Codigo del autenticador</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={disableCode}
                onChange={(event) => setDisableCode(normalizeCode(event.target.value))}
                className="input-field w-full"
                placeholder="000000"
              />
            </div>
            <button
              type="button"
              onClick={disableMfa}
              disabled={loading || !password || disableCode.length !== 6}
              className="inline-flex items-center gap-2 rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              <X size={16} />
              Desactivar MFA
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
