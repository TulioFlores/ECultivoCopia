'use client';

import React from 'react';

interface AlertProps {
  children?: React.ReactNode;
  message?: string;
  variant?: 'error' | 'success' | 'warning' | 'info';
  className?: string;
}

export function Alert({ children, message, variant = 'error', className = '' }: AlertProps) {
  if (!children && !message) return null;

  const styles = {
    error: "bg-red-50 text-red-700 border-red-200",
    success: "bg-green-50 text-green-700 border-green-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    info: "bg-blue-50 text-blue-700 border-blue-200"
  };

  return (
    <div className={`p-4 border rounded-xl flex items-center gap-3 ${styles[variant]} ${className}`}>
      {children || message}
    </div>
  );
}
