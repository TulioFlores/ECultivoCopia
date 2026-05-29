'use client';

import { useEffect, useState } from 'react';
import { csrfFetch } from '@/lib/csrf';

interface SetupData {
  secret: string;
  otpauthUrl: string;
}

export default function MfaSection() {
  const [enabled, setEnabled] = useState(false);
  const [setupData, setSetupData] = useState<SetupData | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [disableCode, setDisableCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-content-main">Autenticador</h3>
            <p className="text-sm text-content-muted mt-1">
              {enabled
                ? 'Tu cuenta solicita un codigo temporal al iniciar sesion con correo y contrasena.'
                : 'Agrega un segundo factor compatible con Microsoft Authenticator o Google Authenticator.'}
            </p>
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
          <button
            type="button"
            onClick={startSetup}
            disabled={loading}
            className="self-start px-4 py-2 bg-brand-main text-white rounded-md text-sm font-medium hover:bg-brand-dark transition-colors disabled:opacity-50"
          >
            {loading ? 'Preparando...' : 'Configurar autenticador'}
          </button>
        )}

        {!enabled && setupData && (
          <div className="space-y-4 rounded-md border border-outline-subtle p-4">
            <div>
              <label className="label-form mb-2 block">Clave manual</label>
              <code className="block break-all rounded-md bg-zinc-100 p-3 text-sm text-zinc-800">
                {setupData.secret}
              </code>
            </div>
            <div>
              <label className="label-form mb-2 block">URI para autenticador</label>
              <code className="block break-all rounded-md bg-zinc-100 p-3 text-xs text-zinc-800">
                {setupData.otpauthUrl}
              </code>
            </div>
            <div>
              <label className="label-form mb-2 block">Codigo de 6 digitos</label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(normalizeCode(event.target.value))}
                className="input-field w-full"
                placeholder="000000"
              />
            </div>
            <button
              type="button"
              onClick={verifySetup}
              disabled={loading || code.length !== 6}
              className="px-4 py-2 bg-brand-main text-white rounded-md text-sm font-medium hover:bg-brand-dark transition-colors disabled:opacity-50"
            >
              Activar MFA
            </button>
          </div>
        )}

        {enabled && (
          <div className="space-y-4 rounded-md border border-outline-subtle p-4">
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
              className="px-4 py-2 border border-red-300 text-red-700 rounded-md text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
            >
              Desactivar MFA
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
