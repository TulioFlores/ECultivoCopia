'use client';

import SignupHeader from './SignupHeader';
import SignupForm from './SignupForm';
import SignupFooter from './SignupFooter';

export default function SignupContainer() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      {/* Fondo con blur - solo en escritorio */}
      <div
        style={{
          backgroundImage: 'url(/fondologin.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundColor: 'var(--color-bg-main)',
          filter: 'blur(8px)',
        }}
        className="absolute inset-0 z-0 hidden md:block"
      />

      {/* Overlay oscuro */}
      <div
        style={{
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
        }}
        className="absolute inset-0 z-10 hidden md:block"
      />

      {/* Card Container */}
      <div className="w-full max-w-md relative z-20">
        <div
          style={{
            backgroundColor: 'var(--color-surface)',
            borderColor: 'var(--color-outline-subtle)',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
          }}
          className="rounded-3xl shadow-2xl p-8 border"
        >
          <SignupHeader />
          <SignupForm />
          <SignupFooter />
        </div>
      </div>
    </div>
  );
}

