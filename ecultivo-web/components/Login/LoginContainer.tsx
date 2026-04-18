'use client';

import LoginHeader from './LoginHeader';
import LoginForm from './LoginForm';
import LoginFooter from './LoginFooter';

export default function LoginContainer() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative bg-bg-main">
      {/* Fondo con blur - solo en escritorio */}
      <div
        style={{
          backgroundImage: 'url(/fondologin.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(8px)',
        }}
        className="absolute inset-0 z-0 hidden md:block"
      />

      {/* Overlay oscuro */}
      <div className="absolute inset-0 z-10 hidden md:block bg-overlay" />

      {/* Card Container */}
      <div className="w-full max-w-md relative z-20">
        <div className="rounded-3xl shadow-2xl p-8 border bg-surface border-outline-subtle">
          <LoginHeader />
          <LoginForm />
          <LoginFooter />
        </div>
      </div>
    </div>
  );
}
