'use client';

import { useState, useEffect } from 'react';

interface UserData {
  id: number;
  nombre: string;
  apellido_paterno: string;
  apellido_materno: string;
  email: string;
}

export default function UserInfo({ 
  user: initialUser, 
  onUpdate 
}: { 
  user: UserData | null, 
  onUpdate: (updatedUser: UserData) => void 
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState<UserData | null>(initialUser);
  const [formData, setFormData] = useState({
    nombre: '',
    apellido_paterno: '',
    apellido_materno: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    if (initialUser) {
      setUser(initialUser);
      setFormData({
        nombre: initialUser.nombre,
        apellido_paterno: initialUser.apellido_paterno || '',
        apellido_materno: initialUser.apellido_materno || '',
        email: initialUser.email,
        password: '',
      });
    }
  }, [initialUser]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const validateName = (name: string): boolean => {
    // Permite letras (incluyendo acentos y ñ) y espacios. Bloquea números, símbolos y emojis.
    const regex = /^[a-zA-ZÀ-ÿ\s]+$/;
    return regex.test(name);
  };

  const handleSave = async () => {
    // Validaciones
    if (!validateName(formData.nombre)) {
      setMessage({ type: 'error', text: 'El nombre solo puede contener letras y espacios.' });
      return;
    }
    if (formData.apellido_paterno && !validateName(formData.apellido_paterno)) {
      setMessage({ type: 'error', text: 'El apellido paterno solo puede contener letras y espacios.' });
      return;
    }
    if (formData.apellido_materno && !validateName(formData.apellido_materno)) {
      setMessage({ type: 'error', text: 'El apellido materno solo puede contener letras y espacios.' });
      return;
    }

    if (!formData.password) {
      setMessage({ type: 'error', text: 'Debes ingresar tu contraseña actual para guardar los cambios.' });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch('/api/usuarios/perfil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (response.ok && (result.success || result.id)) {
        const updatedData = result.datos || result;
        setUser(updatedData);
        onUpdate(updatedData);
        setIsEditing(false);
        setMessage({ type: 'success', text: 'Perfil actualizado correctamente' });
      } else {
        throw new Error(result.mensaje || result.message || 'Error al actualizar el perfil');
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  };


  const handleCancel = () => {
    if (user) {
      setFormData({
        nombre: user.nombre,
        apellido_paterno: user.apellido_paterno || '',
        apellido_materno: user.apellido_materno || '',
        email: user.email,
        password: '',
      });
    }
    setIsEditing(false);
    setMessage(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-lg font-semibold text-content-main mb-1">Información del Usuario</h2>
          <p className="text-sm text-content-muted">Tus datos personales de cuenta</p>
        </div>
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)}
            className="px-4 py-2 bg-brand-main text-white rounded-md text-sm font-medium hover:bg-brand-dark transition-colors"
          >
            Editar Perfil
          </button>
        ) : (
          <div className="flex gap-2">
            <button 
              onClick={handleCancel}
              className="px-4 py-2 border border-outline-subtle text-content-muted rounded-md text-sm font-medium hover:bg-surface transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-brand-main text-white rounded-md text-sm font-medium hover:bg-brand-dark transition-colors disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-surface border border-outline-subtle rounded-lg p-6 space-y-4">
        {/* Nombre(s) Field */}
        <div>
          <label className="label-form mb-2 block">Nombre(s)</label>
          <input
            name="nombre"
            type="text"
            value={formData.nombre}
            onChange={handleChange}
            className={`input-field w-full ${!isEditing ? 'opacity-70' : ''}`}
            disabled={!isEditing}
          />
        </div>

        {/* Apellidos Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Apellido Paterno Field */}
          <div>
            <label className="label-form mb-2 block">Apellido Paterno</label>
            <input
              name="apellido_paterno"
              type="text"
              value={formData.apellido_paterno}
              onChange={handleChange}
              className={`input-field w-full ${!isEditing ? 'opacity-70' : ''}`}
              disabled={!isEditing}
            />
          </div>

          {/* Apellido Materno Field */}
          <div>
            <label className="label-form mb-2 block">Apellido Materno</label>
            <input
              name="apellido_materno"
              type="text"
              value={formData.apellido_materno}
              onChange={handleChange}
              className={`input-field w-full ${!isEditing ? 'opacity-70' : ''}`}
              disabled={!isEditing}
            />
          </div>
        </div>

        {/* Email Field */}
        <div>
          <label className="label-form mb-2 block">Email</label>
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            className={`input-field w-full ${!isEditing ? 'opacity-70' : ''}`}
            disabled={!isEditing}
          />
        </div>

        {/* Password Confirmation Field (Only shown when editing) */}
        {isEditing && (
          <div className="pt-4 border-t border-outline-subtle mt-4">
            <label className="label-form mb-2 block font-bold text-brand-dark">Confirmar con Contraseña Actual</label>
            <p className="text-xs text-content-muted mb-2 italic">Para proteger tu cuenta, ingresa tu contraseña actual para confirmar los cambios.</p>
            <input
              name="password"
              type="password"
              placeholder="Ingresa tu contraseña"
              value={formData.password}
              onChange={handleChange}
              className="input-field w-full border-brand-main focus:ring-brand-main"
              required
            />
          </div>
        )}
      </div>
    </div>
  );
}