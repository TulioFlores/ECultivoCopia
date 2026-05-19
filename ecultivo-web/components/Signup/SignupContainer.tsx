'use client';

import SignupHeader from './SignupHeader';
import SignupForm from './SignupForm';
import SignupFooter from './SignupFooter';

export default function SignupContainer() {
  return (
    <div className="min-h-screen flex items-center justify-center p-0 md:p-4 relative bg-bg-main">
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
      <div className="w-full md:max-w-md relative z-20 min-h-screen md:min-h-0 flex flex-col">
        <div
          className="w-full min-h-screen md:min-h-0 bg-bg-main md:bg-surface rounded-none md:rounded-3xl shadow-none md:shadow-2xl p-8 border-0 md:border border-outline-subtle flex-1 flex flex-col justify-center overflow-y-auto"
        >
          <SignupHeader />
          <SignupForm />
          <SignupFooter />
        </div>
      </div>
    </div>
  );
}

