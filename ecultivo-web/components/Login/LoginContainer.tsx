'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MascotWings from './MascotWings';
import MascotAntennas from './MascotAntennas';
import AnimatedBee from './AnimatedBee';
import ScaredBee from './ScaredBee';
import SeriousBee from './SeriousBee';
import LoginHeader from './LoginHeader';
import LoginForm from './LoginForm';
import LoginFooter from './LoginFooter';

export default function LoginContainer() {
  const [isScared, setIsScared] = useState(false);
  const [isEmailFocused, setIsEmailFocused] = useState(false);
  const [clickKey, setClickKey] = useState(0);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate offset based on cursor position relative to screen center
      const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      
      setEyeOffset({
        x: x * 24,
        y: y * 14
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleMascotClick = () => {
    // Reset and restart
    setIsScared(true);
    setClickKey(prev => prev + 1);
    
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    timeoutRef.current = setTimeout(() => {
      setIsScared(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 md:p-8 relative bg-bg-main overflow-hidden">
      {/* Background Image with Blur */}
      <div
        style={{
          backgroundImage: 'url(/fondologin.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(10px)',
        }}
        className="absolute inset-0 z-0"
      />

      {/* Overlay */}
      <div className="absolute inset-0 z-10 bg-overlay/40" />

      {/* Main Split Card */}
      <div className="w-full max-w-5xl h-full max-h-[700px] bg-surface rounded-[2.5rem] shadow-2xl relative z-20 flex flex-col md:flex-row overflow-hidden border border-outline-subtle">
        
        {/* Left Section: Login Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-surface">
          <div className="w-full max-w-sm mx-auto">
            <LoginHeader />
            <LoginForm 
              onEmailFocus={() => setIsEmailFocused(true)}
              onEmailBlur={() => setIsEmailFocused(false)}
            />
            <LoginFooter />
          </div>
        </div>

        {/* Right Section: Mascot Animation */}
        <div className="hidden md:flex md:w-1/2 relative bg-surface-hover items-center justify-center p-12 border-l border-outline-subtle overflow-hidden">
          {/* Subtle Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: `radial-gradient(var(--content-main) 1px, transparent 1px)`,
              backgroundSize: '20px 20px'
            }}
          />

          {/* Info Text */}
          <div className="relative z-10 text-left w-full mb-32">
            <h2 className="text-4xl lg:text-5xl font-bold text-content-main leading-tight mb-4">
              Aquí, las plantas encuentran su voz.
            </h2>
            <p className="text-lg text-content-muted">
              Descubre el poder de la agricultura inteligente con ECultivo.
            </p>
          </div>

          {/* Mascot Container: Layering wings, body, and antennas */}
          <motion.div 
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/3 w-[100%] max-w-[500px] aspect-square cursor-pointer"
            onClick={handleMascotClick}
            animate={{ 
              x: eyeOffset.x * 0.4, 
              y: eyeOffset.y * 0.2,
              rotate: eyeOffset.x * 0.1 // Slight tilt
            }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
          >
            {/* 1. Wings Layer (Behind everything) - Subtle counter-movement for parallax */}
            <motion.div 
              className="absolute inset-0 pointer-events-none"
              animate={{ x: -eyeOffset.x * 0.15, y: -eyeOffset.y * 0.05 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              <MascotWings className="w-full h-full" isSerious={isEmailFocused} />
            </motion.div>

            {/* 2. Body Layer (State dependent) */}
            <div className="absolute inset-0">
              <AnimatePresence mode="wait">
                {isScared ? (
                  <motion.div
                    key="scared"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full h-full"
                  >
                    <ScaredBee 
                      key={`scared-${clickKey}`} 
                      className="w-full h-full" 
                      eyeOffset={eyeOffset} 
                    />
                  </motion.div>
                ) : isEmailFocused ? (
                  <motion.div
                    key="serious"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full"
                  >
                    <SeriousBee className="w-full h-full" eyeOffset={eyeOffset} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full"
                  >
                    <AnimatedBee className="w-full h-full" eyeOffset={eyeOffset} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 3. Antennas Layer (On top of head) - Extra forward movement for parallax */}
            <motion.div 
              className="absolute inset-0 pointer-events-none"
              animate={{ x: eyeOffset.x * 0.15, y: eyeOffset.y * 0.05 }}
              transition={{ type: "spring", stiffness: 100, damping: 20 }}
            >
              <MascotAntennas className="w-full h-full" isSerious={isEmailFocused} />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
