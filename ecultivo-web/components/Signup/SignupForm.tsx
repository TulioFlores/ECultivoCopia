'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '../UI/Input';
import { PasswordField } from '../UI/PasswordField';
import { Button } from '../UI/Button';
import { Alert } from '../UI/Alert';
import { Modal } from '../UI/Modal';
import { GoogleAuthButton } from '../UI/GoogleAuthButton';
import { csrfFetch } from '@/lib/csrf';

export default function SignupForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreedToTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    // Validación de fortaleza de contraseña (igual que en el backend)
    const isPasswordValid = 
      formData.password.length >= 10 &&
      /[A-Z]/.test(formData.password) &&
      /[a-z]/.test(formData.password) &&
      /[0-9]/.test(formData.password) &&
      /[^A-Za-z0-9]/.test(formData.password) &&
      !/(.)\1{3,}/.test(formData.password);

    if (!isPasswordValid) {
      setError('La contraseña no cumple con todos los requisitos de seguridad');
      return;
    }

    if (!formData.agreedToTerms) {
      setError('Debes aceptar los Términos de Servicio y Privacidad');
      return;
    }

    setIsLoading(true);

    try {
      const response = await csrfFetch(`/api/usuarios/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nombre: formData.nombre,
          apellido_paterno: formData.apellidoPaterno,
          apellido_materno: formData.apellidoMaterno,
          email: formData.email,
          password_hash: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        if (response.status === 500) {
          throw new Error('Hubo un problema en el servidor. Inténtalo más tarde.');
        }
        throw new Error(data.mensaje || 'Error al crear la cuenta');
      }

      setModalMessage(data.mensaje || 'Hemos procesado tu solicitud. Por favor revisa tu correo electrónico.');
      setShowModal(true);
    } catch (err: any) {
      setError(err.message || 'Hubo un error de conexión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-4">
      <GoogleAuthButton label="Registrarse con Google" />

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-outline-strong" />
        <span className="text-xs text-content-muted">o</span>
        <div className="h-px flex-1 bg-outline-strong" />
      </div>

      <Input
        label="Nombre(s)"
        id="nombre"
        name="nombre"
        placeholder="Juan"
        value={formData.nombre}
        onChange={handleChange}
        required
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Apellido Paterno"
          id="apellidoPaterno"
          name="apellidoPaterno"
          placeholder="Pérez"
          value={formData.apellidoPaterno}
          onChange={handleChange}
        />
        <Input
          label="Apellido Materno"
          id="apellidoMaterno"
          name="apellidoMaterno"
          placeholder="López"
          value={formData.apellidoMaterno}
          onChange={handleChange}
        />
      </div>

      <Input
        label="Correo electrónico"
        id="email"
        type="email"
        name="email"
        placeholder="tu@ejemplo.com"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <PasswordField
        label="Contraseña"
        id="password"
        name="password"
        placeholder="Ingresa una contraseña segura"
        value={formData.password}
        onChange={handleChange}
        required
      />

      <PasswordField
        label="Confirmar contraseña"
        id="confirmPassword"
        name="confirmPassword"
        placeholder="Confirma tu contraseña"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
      />

      {/* Requisitos de Contraseña */}
      <div className="space-y-1 pb-2">
        {[
          { label: 'Mínimo 10 caracteres', met: formData.password.length >= 10 },
          { label: 'Al menos una mayúscula', met: /[A-Z]/.test(formData.password) },
          { label: 'Al menos una minúscula', met: /[a-z]/.test(formData.password) },
          { label: 'Al menos un número', met: /[0-9]/.test(formData.password) },
          { label: 'Al menos un carácter especial', met: /[^A-Za-z0-9]/.test(formData.password) },
          { label: 'No repetir más de 3 veces seguidas', met: formData.password.length > 0 && !/(.)\1{3,}/.test(formData.password) },
        ].map((req, i) => (
          <div key={i} className="flex items-center gap-2 transition-all duration-200">
            <div className={`w-1.5 h-1.5 rounded-full ${req.met ? 'bg-green-500' : 'bg-outline-strong'}`} />
            <span className={`text-xs ${req.met ? 'text-green-500 font-medium' : 'text-content-muted'}`}>
              {req.label}
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 pt-2">
        <input
          id="terms"
          type="checkbox"
          name="agreedToTerms"
          checked={formData.agreedToTerms}
          onChange={handleChange}
          className="w-4 h-4 rounded cursor-pointer mt-1 border-outline-strong"
          style={{ accentColor: 'var(--theme-primary)' }}
          required
        />
        <label htmlFor="terms" className="text-sm text-content-main cursor-pointer">
          Acepto los{' '}
          <a href="/terms" className="link-brand">Términos de Servicio</a> y la{' '}
          <a href="/privacy" className="link-brand">Política de Privacidad</a>
        </label>
      </div>

      <Alert message={error} variant="error" />

      <Button type="submit" isLoading={isLoading} loadingText="Creando cuenta..." className="mt-6">
        Crear cuenta
      </Button>

      <div className="text-center pt-2">
        <p className="text-sm text-content-main">
          ¿Ya tienes una cuenta?{' '}
          <a href="/login" className="link-brand">Inicia sesión</a>
        </p>
      </div>
      <Modal 
        isOpen={showModal} 
        onClose={() => router.push('/login')} 
        title="¡Registro Procesado!" 
        message={modalMessage}
        buttonText="Ir al Login"
      />
    </form>
  );
}
