'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  onShowPasswordChange?: (show: boolean) => void;
}

export function PasswordField({ label, id, error, onShowPasswordChange, className = '', ...props }: PasswordFieldProps) {
  const [showPassword, setShowPassword] = useState(false);

  const togglePassword = () => {
    const nextVal = !showPassword;
    setShowPassword(nextVal);
    if (onShowPasswordChange) {
      onShowPasswordChange(nextVal);
    }
  };

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="label-form">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={showPassword ? 'text' : 'password'}
          className={`input-field pr-12 ${error ? 'border-red-500' : ''} ${className}`}
          {...props}
        />
        <button
          type="button"
          onMouseDown={(event) => event.preventDefault()}
          onClick={togglePassword}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-content-muted transition-colors hover:text-content-main"
          aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
