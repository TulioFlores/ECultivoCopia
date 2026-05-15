'use client';

import { useState, useRef } from 'react';
import { Bluetooth, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface Step3Props {
  onNext: (macAddress: string, networks: string[], device?: BluetoothDevice) => void;
  onBack: () => void;
  isConfigMode?: boolean;
}

export default function Step3BluetoothPairing({ onNext, onBack, isConfigMode = false }: Step3Props) {
  const [status, setStatus] = useState<'idle' | 'pairing' | 'connected' | 'error'>('idle');
  const [error, setError] = useState('');

  // Guardamos el device entre intentos para poder desconectarlo limpiamente
  const deviceRef = useRef<BluetoothDevice | null>(null);

  // Desconecta el dispositivo previo de forma limpia.
  // Esto dispara onDisconnect en el ESP32, que reactiva el advertising.
  const desconectarAnterior = async () => {
    const prev = deviceRef.current;
    if (prev?.gatt?.connected) {
      try {
        prev.gatt.disconnect();
        // Pequeña espera para que el ESP32 reciba el evento y reactive el advertising
        await new Promise(r => setTimeout(r, 800));
      } catch (_) { /* ignorar */ }
    }
    deviceRef.current = null;
  };

  // Conecta GATT y obtiene el servicio primario en el mismo "tick" BLE,
  // reintentando si la conexión cae entre connect() y getPrimaryService().
  const conectarYObtenerServicio = async (
    device: BluetoothDevice,
    serviceUUID: string
  ): Promise<BluetoothRemoteGATTService> => {
    let lastError: any;

    for (let i = 1; i <= 5; i++) {
      try {
        console.log(`Intento GATT ${i}/5...`);
        const server = await device.gatt!.connect();

        if (!server?.connected) {
          throw new Error('connect() completó pero server.connected = false');
        }
        console.log('✅ GATT conectado. Estabilizando link BLE...');

        // Espera de estabilización: NimBLE necesita completar la negociación
        // de MTU y parámetros de conexión antes de que Chrome pueda leer
        // servicios GATT. Sin esta espera, Chrome desconecta inmediatamente.
        await new Promise(r => setTimeout(r, 600));

        if (!server.connected) {
          throw new Error('El link BLE se cayó durante la estabilización.');
        }

        console.log('Obteniendo servicio primario...');
        // Sin await ajeno aquí — getPrimaryService va de inmediato
        const service = await server.getPrimaryService(serviceUUID.toLowerCase());
        console.log('✅ Servicio obtenido.');
        return service;

      } catch (e: any) {
        lastError = e;
        console.warn(`Intento ${i} fallido:`, e?.message ?? e);

        // Desconectar explícitamente para que el ESP32 sepa que debe
        // reiniciar advertising antes del próximo intento
        try { device.gatt?.disconnect(); } catch (_) { /* ignorar */ }

        if (i < 5) {
          const espera = i * 1200;
          console.log(`Esperando ${espera}ms antes del intento ${i + 1}...`);
          await new Promise(r => setTimeout(r, espera));
        }
      }
    }

    throw lastError || new Error('No se pudo establecer la sesión GATT.');
  };

  const startPairing = async () => {
    setStatus('pairing');
    setError('');

    // Desconectar el intento previo para que el ESP32 reactive advertising
    await desconectarAnterior();

    try {
      if (!navigator.bluetooth) {
        throw new Error('Tu navegador no soporta Bluetooth Web. Por favor usa Chrome o Edge.');
      }

      const SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c9c331914b';
      const WIFI_LIST_CHAR_UUID = 'beb5483e-36e1-4688-b7f5-ea07361b26a8';
      const MAC_CHAR_UUID = 'c3a1b2d4-1234-5678-abcd-ef0123456789';

      // 1. El usuario elige el dispositivo (siempre abre el picker fresco)
      const device = await navigator.bluetooth.requestDevice({
        filters: [{ namePrefix: 'ECultivo' }],
        optionalServices: [SERVICE_UUID]
      });
      deviceRef.current = device;
      console.log('Dispositivo seleccionado:', device.name);

      // 2. Conectar GATT + getPrimaryService en un solo bloque con reintentos
      const service = await conectarYObtenerServicio(device, SERVICE_UUID);

      // 3. Leer lista de redes WiFi
      console.log('Leyendo redes WiFi...');
      const wifiChar = await service.getCharacteristic(WIFI_LIST_CHAR_UUID.toLowerCase());
      const wifiValue = await wifiChar.readValue();

      const decoder = new TextDecoder('utf-8');
      const rawData = decoder.decode(wifiValue);
      console.log('WiFi raw:', rawData);

      let networks: string[] = [];
      let realMac = '';

      if (rawData.includes('|')) {
        const [mac, wifiList] = rawData.split('|');
        realMac = mac.trim();
        networks = wifiList.split(',').filter(s => s.length > 0);
      } else {
        networks = rawData.split(',').filter(s => s.length > 0 && s !== 'Sin redes');
      }

      // 4. Leer MAC (misma sesión GATT activa)
      console.log('Leyendo MAC address...');
      const macChar = await service.getCharacteristic(MAC_CHAR_UUID.toLowerCase());
      const macValue = await macChar.readValue();
      const rawMac = decoder.decode(macValue).trim();

      if (rawMac && rawMac !== '00:00:00:00:00:00') {
        realMac = rawMac;
        console.log('✅ MAC obtenida:', realMac);
      }

      if (!realMac || realMac === '00:00:00:00:00:00') {
        throw new Error(
          'No se pudo obtener la MAC del dispositivo. Asegúrate de que el ESP32 tenga el firmware correcto.'
        );
      }

      setStatus('connected');
      setTimeout(() => onNext(realMac, networks, device), 1500);

    } catch (err: any) {
      console.error(err);
      setStatus('error');
      if (err.name === 'NotFoundError') {
        setError('Búsqueda cancelada. Haz clic en reintentar cuando estés listo.');
      } else {
        setError(err.message || 'No se pudo vincular el dispositivo.');
      }
    }
  };

  return (
    <div className="space-y-6 py-4">
      <div className="text-center space-y-4">
        {status === 'idle' && (
          <>
            {!isConfigMode ? (
              <>
                <div className="flex justify-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <Bluetooth size={32} className="text-blue-600" />
                  </div>
                </div>
                <h2 className="text-xl font-bold text-content-main">Listo para Vincular</h2>
                <p className="text-sm text-content-muted">Haz clic abajo para buscar tu dispositivo ECultivo.</p>
              </>
            ) : (
              <div className="mb-4">
                <h2 className="text-xl font-bold text-content-main">Ajustes de Bluetooth</h2>
                <p className="text-sm text-content-muted">Busca tu dispositivo para actualizar la red</p>
              </div>
            )}
            <button
              onClick={startPairing}
              className="w-full py-3 bg-brand-main text-white rounded-lg font-semibold shadow-lg hover:opacity-90 transition-all"
            >
              Iniciar Búsqueda
            </button>
          </>
        )}

        {status === 'pairing' && (
          <>
            <div className="flex justify-center">
              <div className="relative">
                <Bluetooth size={48} className="text-blue-500 animate-pulse" />
                <Loader2 size={64} className="text-blue-200 animate-spin absolute -top-2 -left-2" />
              </div>
            </div>
            <h2 className="text-xl font-bold text-content-main">Vinculando...</h2>
            <p className="text-sm text-content-muted">Selecciona tu dispositivo en la ventana que apareció.</p>
          </>
        )}

        {status === 'connected' && (
          <>
            <div className="flex justify-center">
              <CheckCircle2 size={64} className="text-success-main" />
            </div>
            <h2 className="text-xl font-bold text-content-main">¡Conectado!</h2>
            <p className="text-sm text-content-muted">Dispositivo vinculado correctamente vía Bluetooth.</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="flex justify-center">
              <AlertCircle size={64} className="text-error-main" />
            </div>
            <h2 className="text-xl font-bold text-content-main">Error de Conexión</h2>
            <p className="text-sm text-error-main font-medium">{error}</p>
            <div className="pt-4 flex flex-col gap-2">
              <button
                onClick={startPairing}
                className="w-full py-2 bg-brand-main text-white rounded-lg font-semibold"
              >
                Reintentar
              </button>
            </div>
          </>
        )}
      </div>

      {status !== 'pairing' && (
        <button
          onClick={onBack}
          className="w-full py-3 text-content-muted font-medium hover:underline"
        >
          Volver atrás
        </button>
      )}
    </div>
  );
}