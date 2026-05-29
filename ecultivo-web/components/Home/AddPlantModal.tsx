'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import Step1PlantInfo from './Step1PlantInfo';
import Step2BluetoothDiscovery from './Step2BluetoothDiscovery';
import Step3BluetoothPairing from './Step3BluetoothPairing';
import Step2WiFiConnection from './Step2WiFiConnection'; // Usaremos este como base para Step 4
import Step3SuccessConfirmation from './Step3SuccessConfirmation';
import { csrfFetch } from '@/lib/csrf';

export default function AddPlantModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess?: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bleDevice, setBleDevice] = useState<BluetoothDevice | null>(null);
  const [formData, setFormData] = useState({
    plantName: '',
    plantSpecies: '',
    scientificName: '',
    photo: null as File | null,
    wifiName: '',
    wifiPassword: '',
    macAddress: '',
    availableNetworks: [] as string[],
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleNext = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleClose = () => {
    setCurrentStep(1);
    setFormData({
      plantName: '',
      plantSpecies: '',
      scientificName: '',
      photo: null,
      wifiName: '',
      wifiPassword: '',
      macAddress: '',
      availableNetworks: [],
    });
    onClose();
  };

  const onBluetoothPaired = (mac: string, networks: string[], device?: BluetoothDevice) => {
    setBleDevice(device || null);
    setFormData(prev => ({ ...prev, macAddress: mac, availableNetworks: networks }));
    handleNext(); // Ir al paso 4 (WiFi)
  };

  const handleRefreshNetworks = async () => {
    if (!bleDevice) return;
    
    setIsRefreshing(true);
    try {
      console.log('🔄 Refrescando lista de redes (AddPlant)...');
      const server = bleDevice.gatt?.connected 
        ? bleDevice.gatt 
        : await bleDevice.gatt?.connect();
      
      if (!server) throw new Error("No se pudo conectar al dispositivo");

      const SERVICE_UUID = "4fafc201-1fb5-459e-8fcc-c5c9c331914b";
      const WIFI_LIST_CHAR_UUID = "beb5483e-36e1-4688-b7f5-ea07361b26a8";

      const service = await server.getPrimaryService(SERVICE_UUID.toLowerCase());
      const wifiCharacteristic = await service.getCharacteristic(WIFI_LIST_CHAR_UUID.toLowerCase());
      
      const wifiValue = await wifiCharacteristic.readValue();
      const decoder = new TextDecoder('utf-8');
      const rawData = decoder.decode(wifiValue);
      
      let networks: string[] = [];
      if (rawData.includes('|')) {
        const [_, wifiList] = rawData.split('|');
        networks = wifiList.split(',').filter(s => s.length > 0);
      } else {
        networks = rawData.split(',').filter(s => s.length > 0 && s !== 'Sin redes');
      }

      setFormData(prev => ({ 
        ...prev, 
        availableNetworks: networks,
        wifiName: networks.length > 0 ? networks[0] : prev.wifiName
      }));
      
      console.log('✅ Redes actualizadas');
    } catch (error) {
      console.error('❌ Error al refrescar redes:', error);
      alert("No se pudieron refrescar las redes.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // --- NUEVO: Enviar credenciales al ESP32 vía Bluetooth ---
      if (bleDevice) {
        console.log('--- Iniciando envío BLE ---');
        try {
          // Asegurar que estamos conectados
          const server = bleDevice.gatt?.connected 
            ? bleDevice.gatt 
            : await bleDevice.gatt?.connect();
          
          if (!server || !server.connected) throw new Error("No se pudo establecer servidor GATT");

          console.log('Buscando Servicio...');
          const service = await server.getPrimaryService("4fafc201-1fb5-459e-8fcc-c5c9c331914b");
          
          console.log('Buscando Característica de Credenciales...');
          const characteristic = await service.getCharacteristic("a14b6279-d6eb-460e-927f-5a81e3a9fa0b");

          // Preparar datos: "SSID,PASS"
          const encoder = new TextEncoder();
          const credentialString = `${formData.wifiName},${formData.wifiPassword}`;
          const data = encoder.encode(credentialString);

          console.log(`Enviando a ESP32: ${formData.wifiName}, ****`);
          
          // Usamos writeValueWithResponse para esperar confirmación del ESP32
          await characteristic.writeValueWithResponse(data);
          console.log('✅ Bluetooth: Credenciales aceptadas por el ESP32');
          
        } catch (bleError) {
          console.error('❌ Error Bluetooth:', bleError);
          // Opcional: Podrías decidir si detener el proceso o continuar
        }
      }

      const data = new FormData();
      data.append('alias', formData.plantName);
      data.append('especie_nombre', formData.plantSpecies);
      data.append('nombre_cientifico', formData.scientificName);
      
      // Usar la MAC real obtenida del dispositivo vía Bluetooth
      const finalMac = formData.macAddress;
      
      if (!finalMac) {
        throw new Error('No se ha detectado la dirección MAC del dispositivo. Por favor, realiza la vinculación Bluetooth.');
      }
      
      data.append('mac_address', finalMac);

      if (formData.photo) {
        data.append('photo', formData.photo);
      }

      // Llamada directa al API (el rewrite en next.config maneja el proxy)
      const response = await csrfFetch('/api/dispositivos', {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.mensaje || 'Error al registrar la planta');
      }

      const result = await response.json();
      console.log('Planta registrada con éxito:', result);
      
      // --- NUEVO: Refrescar la lista de plantas en el Dashboard ---
      if (onSuccess) {
        onSuccess();
      }
      
      handleNext(); // Ir al paso 5 (Éxito)
    } catch (error: any) {
      console.error('Error en el registro:', error);
      alert(`Hubo un error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccess = () => {
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <div
          style={{ backgroundColor: 'var(--color-surface)' }}
          className="relative w-full max-w-md rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto z-51"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-1 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--color-content-muted)' }}
          >
            <X size={24} />
          </button>

          {/* PASO 1: Información de la Planta */}
          {currentStep === 1 && (
            <Step1PlantInfo
              formData={formData}
              setFormData={setFormData}
              onNext={handleNext}
            />
          )}

          {/* PASO 2: Descubrimiento / Preparación */}
          {currentStep === 2 && (
            <Step2BluetoothDiscovery
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {/* PASO 3: Vinculación Bluetooth */}
          {currentStep === 3 && (
            <Step3BluetoothPairing
              onNext={onBluetoothPaired}
              onBack={handleBack}
            />
          )}

          {/* PASO 4: Configuración Wi-Fi (Reutilizamos Step2WiFiConnection) */}
          {currentStep === 4 && (
            <Step2WiFiConnection
              formData={formData}
              setFormData={setFormData}
              availableNetworks={formData.availableNetworks}
              onNext={handleSubmit}
              onBack={handleBack}
              onRefresh={handleRefreshNetworks}
              isRefreshing={isRefreshing}
              isLoading={isSubmitting}
            />
          )}

          {/* PASO 5: Éxito */}
          {currentStep === 5 && (
            <Step3SuccessConfirmation
              formData={formData}
              onBack={handleBack}
              onSuccess={handleSuccess}
            />
          )}
        </div>
      </div>
    </>
  );
}
