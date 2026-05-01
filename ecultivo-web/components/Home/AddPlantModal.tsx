'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import Step1PlantInfo from './Step1PlantInfo';
import Step2BluetoothDiscovery from './Step2BluetoothDiscovery';
import Step3BluetoothPairing from './Step3BluetoothPairing';
import Step2WiFiConnection from './Step2WiFiConnection'; // Usaremos este como base para Step 4
import Step3SuccessConfirmation from './Step3SuccessConfirmation';

export default function AddPlantModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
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

  const onBluetoothPaired = (mac: string, networks: string[]) => {
    setFormData(prev => ({ ...prev, macAddress: mac, availableNetworks: networks }));
    handleNext(); // Ir al paso 4 (WiFi)
  };

  const handleSubmit = async () => {
    try {
      const data = new FormData();
      data.append('alias', formData.plantName);
      data.append('especie_nombre', formData.plantSpecies);
      data.append('nombre_cientifico', formData.scientificName);
      
      // Generar MAC aleatoria para pruebas si se omitió el Bluetooth
      const finalMac = formData.macAddress || 
        `00:1A:2B:${Math.floor(Math.random()*0xffffff).toString(16).padStart(6, '0').toUpperCase().match(/.{2}/g)?.join(':')}`;
      
      data.append('mac_address', finalMac);

      if (formData.photo) {
        data.append('photo', formData.photo);
      }

      // Llamada directa al API (el rewrite en next.config maneja el proxy)
      const response = await fetch('/api/dispositivos', {
        method: 'POST',
        body: data,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al registrar la planta');
      }

      const result = await response.json();
      console.log('Planta registrada con éxito:', result);
      handleNext(); // Ir al paso 5 (Éxito)
    } catch (error: any) {
      console.error('Error en el registro:', error);
      alert(`Hubo un error: ${error.message}`);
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
        onClick={handleClose}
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
