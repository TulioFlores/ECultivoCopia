'use client';

import { useState } from 'react';
import Step3BluetoothPairing from '../Home/Step3BluetoothPairing';
import Step2WiFiConnection from '../Home/Step2WiFiConnection';

interface ChangeWifiModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'registration' | 'change';
}

export default function ChangeWifiModal({ isOpen, onClose, mode = 'change' }: ChangeWifiModalProps) {
  const [step, setStep] = useState(1); // 1: Bluetooth Pairing & Scanning, 2: Selection Form
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bleDevice, setBleDevice] = useState<BluetoothDevice | null>(null);
  
  const isRegistration = mode === 'registration';

  const [formData, setFormData] = useState({
    wifiName: '',
    wifiPassword: '',
    availableNetworks: [] as string[],
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!isOpen) return null;

  const onBluetoothPaired = (mac: string, networks: string[], device?: BluetoothDevice) => {
    setBleDevice(device || null);
    setFormData(prev => ({ 
      ...prev, 
      availableNetworks: networks,
      wifiName: networks.length > 0 ? networks[0] : '' 
    }));
    setStep(2);
  };

  const handleRefreshNetworks = async () => {
    if (!bleDevice) return;
    
    setIsRefreshing(true);
    try {
      console.log('🔄 Refrescando lista de redes...');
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
      alert("No se pudieron refrescar las redes. Asegúrate de que el dispositivo esté cerca.");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSendCredentials = async () => {
    if (!formData.wifiName || !formData.wifiPassword) {
      alert("Por favor selecciona una red e ingresa la contraseña");
      return;
    }

    setIsSubmitting(true);
    try {
      if (bleDevice) {
        console.log('--- Iniciando actualización de Wi-Fi ---');
        
        const server = bleDevice.gatt?.connected 
          ? bleDevice.gatt 
          : await bleDevice.gatt?.connect();
        
        if (!server || !server.connected) throw new Error("Conexión perdida con el dispositivo");

        const service = await server.getPrimaryService("4fafc201-1fb5-459e-8fcc-c5c9c331914b");
        const characteristic = await service.getCharacteristic("a14b6279-d6eb-460e-927f-5a81e3a9fa0b");

        const encoder = new TextEncoder();
        const data = encoder.encode(`${formData.wifiName},${formData.wifiPassword}`);

        console.log(`Enviando credenciales: ${formData.wifiName}, ****`);
        await characteristic.writeValueWithResponse(data);
        console.log('✅ Credenciales enviadas con éxito');
        
        alert(isRegistration ? "¡Dispositivo configurado con éxito!" : "¡Configuración Wi-Fi actualizada con éxito!");
        onClose();
        handleReset();
      }
    } catch (error: any) {
      console.error('❌ Error al actualizar Wi-Fi:', error);
      alert("Error al actualizar: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setFormData({
      wifiName: '',
      wifiPassword: '',
      availableNetworks: [],
    });
    setBleDevice(null);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl relative">
        <button 
          onClick={handleClose} 
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
        >
          ✕
        </button>

        {step === 1 ? (
          <Step3BluetoothPairing 
            onNext={onBluetoothPaired} 
            onBack={handleClose} 
            isConfigMode={true}
          />
        ) : (
          <div className="pt-2">
            <Step2WiFiConnection
              formData={formData}
              setFormData={setFormData}
              availableNetworks={formData.availableNetworks}
              onNext={handleSendCredentials}
              onBack={() => setStep(1)}
              onRefresh={handleRefreshNetworks}
              isRefreshing={isRefreshing}
              isLoading={isSubmitting}
              isConfigMode={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}
