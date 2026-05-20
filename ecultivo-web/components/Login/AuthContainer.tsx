'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import LottieBee from './LottieBee';

interface AuthContainerProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showMascot?: boolean;
}

export default function AuthContainer({ children, title, subtitle, showMascot = true }: AuthContainerProps) {
  const [isSerious, setIsSerious] = useState(false);
  const [isSleeping, setIsSleeping] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(mouseX, { stiffness: 150, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 30 });

  const bodyX = useTransform(springX, (v) => v * 0.1);
  const bodyY = useTransform(springY, (v) => v * 0.1);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      mouseX.set(x * 120);
      mouseY.set(y * 80);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="min-h-screen flex items-center justify-center p-0 md:p-8 relative bg-bg-main overflow-hidden">
      <div
        style={{
          backgroundImage: 'url(/fondologin.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(10px)',
        }}
        className="absolute inset-0 z-0"
      />
      <div className="absolute inset-0 z-10 bg-overlay/40" />

      <div className="w-full max-w-5xl min-h-screen md:min-h-0 md:h-full md:max-h-175 bg-bg-main md:bg-surface rounded-none md:rounded-[2.5rem] shadow-none md:shadow-2xl relative z-20 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden border-0 md:border border-outline-subtle">
        
        <div className="w-full md:w-1/2 p-8 md:p-12 lg:p-16 flex flex-col justify-center bg-bg-main md:bg-surface flex-1">
          <div className="w-full max-w-sm mx-auto">
            {children}
          </div>
        </div>

        <div className="hidden md:flex md:w-1/2 relative bg-surface-hover items-center justify-center p-12 border-l border-outline-subtle overflow-hidden">
          <div 
            className="absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage: `radial-gradient(var(--content-main) 1px, transparent 1px)`,
              backgroundSize: '20px 20px'
            }}
          />

          <div className="relative z-10 text-left w-full mb-32">
            <h2 className="text-4xl lg:text-5xl font-bold text-content-main leading-tight mb-4">
              {title || "Aquí, las plantas encuentran su voz."}
            </h2>
            <p className="text-lg text-content-muted">
              {subtitle || "Descubre el poder de la agricultura inteligente con ECultivo."}
            </p>
          </div>

          {showMascot ? (
            <motion.div 
              className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/4 w-[120%] max-w-150 aspect-square"
              style={{ x: bodyX, y: bodyY }}
            >
              <LottieBee 
                className="w-full h-full" 
                isSerious={isSerious}
                isSleeping={isSleeping}
              />
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
