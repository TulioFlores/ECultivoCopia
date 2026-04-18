'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import Step1PlantInfo from './Step1PlantInfo';
import Step2WiFiConnection from './Step2WiFiConnection';
import Step3SuccessConfirmation from './Step3SuccessConfirmation';

export default function AddPlantModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    plantName: '',
    plantSpecies: '',
    photo: null as File | null,
    wifiName: '',
    wifiPassword: '',
  });

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleClose = () => {
    setCurrentStep(1);
    setFormData({
      plantName: '',
      plantSpecies: '',
      photo: null,
      wifiName: '',
      wifiPassword: '',
    });
    onClose();
  };

  const handleSuccess = () => {
    handleClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        {/* Modal */}
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
          }}
          className="relative w-full max-w-md rounded-2xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto z-51"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-1 rounded-lg transition-colors hover:opacity-70"
            style={{ color: 'var(--color-content-muted)' }}
          >
            <X size={24} />
          </button>

          {/* Content */}
          {currentStep === 1 && (
            <Step1PlantInfo
              formData={formData}
              setFormData={setFormData}
              onNext={handleNext}
            />
          )}
          {currentStep === 2 && (
            <Step2WiFiConnection
              formData={formData}
              setFormData={setFormData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}
          {currentStep === 3 && (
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
