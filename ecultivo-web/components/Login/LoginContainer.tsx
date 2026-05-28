'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import LottieBee from './LottieBee';
import LoginHeader from './LoginHeader';
import LoginForm from './LoginForm';
import LoginFooter from './LoginFooter';

type ActiveField = 'email' | 'password' | null;
type BeeMode = 'normal' | 'serious' | 'sleeping' | 'peeking' | 'sleepingThenPeeking';

export default function LoginContainer() {
  // High-performance motion values (outside React state loop)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth spring physics for eyes
  const springX = useSpring(mouseX, { stiffness: 150, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 150, damping: 30 });

  // Decouple body movement from eye movement for more subtlety
  // The body will only move 10% of what the pupils move
  const bodyX = useTransform(springX, (v) => v * 0.1);
  const bodyY = useTransform(springY, (v) => v * 0.1);

  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const blurTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const activeFieldRef = useRef<ActiveField>(null);
  const isPeekingRef = useRef(false);

  const setBeeMode = (mode: BeeMode) => {
    window.dispatchEvent(new CustomEvent('bee-mode-change', { detail: { mode } }));
  };

  const focusField = (field: ActiveField) => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    activeFieldRef.current = field;

    if (field === 'email') {
      setBeeMode('serious');
      return;
    }

    if (field === 'password') {
      setBeeMode(isPeekingRef.current ? 'sleepingThenPeeking' : 'sleeping');
      return;
    }

    setBeeMode('normal');
  };

  const blurField = () => {
    if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    blurTimeoutRef.current = setTimeout(() => {
      const focusedId = document.activeElement?.id;
      if (focusedId === 'email' || focusedId === 'password') {
        focusField(focusedId);
        return;
      }

      activeFieldRef.current = null;
      setBeeMode('normal');
    }, 0);
  };

  const handleShowPasswordChange = (show: boolean) => {
    isPeekingRef.current = show;
    if (activeFieldRef.current === 'password') {
      setBeeMode(show ? 'peeking' : 'sleeping');
    }
  };

  const handleTyping = () => {
    setIsTyping(true);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 150);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Calculate normalized position (-1 to 1)
      const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);

      // Significantly increased range for a more expressive look
      mouseX.set(x * 120);
      mouseY.set(y * 80);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (blurTimeoutRef.current) clearTimeout(blurTimeoutRef.current);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="min-h-dvh flex items-center justify-center p-0 md:p-8 relative bg-bg-main overflow-y-auto md:overflow-hidden">
      {/* Background Image with Blur */}
      {/* <div
        style={{
          backgroundImage: 'url(/fondologin.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)',
        }}
        className="absolute inset-0 z-0"
      /> */}

      {/* Overlay */}
      <div className="absolute inset-0 z-10 bg-overlay/40" />

      {/* Main Split Card */}
      <div className="w-full max-w-5xl min-h-dvh md:min-h-0 md:h-[calc(100dvh-2rem)] lg:h-[calc(100dvh-4rem)] md:max-h-[44rem] bg-bg-main md:bg-surface rounded-none md:rounded-[2.5rem] shadow-none md:shadow-2xl relative z-20 flex flex-col md:flex-row overflow-visible md:overflow-hidden border-0 md:border border-outline-subtle">

        {/* Left Section: Login Form */}
        <div className="w-full md:w-1/2 min-h-0 p-8 md:p-8 lg:p-12 xl:p-16 flex flex-col justify-center bg-bg-main md:bg-surface flex-1 overflow-y-auto md:overflow-hidden">
          <div className="w-full max-w-sm mx-auto">
            <LoginHeader />
            <LoginForm
              onEmailFocus={() => focusField('email')}
              onEmailBlur={blurField}
              onPasswordFocus={() => focusField('password')}
              onPasswordBlur={blurField}
              onShowPasswordChange={handleShowPasswordChange}
              onType={handleTyping}
            />
            <LoginFooter />
          </div>
        </div>

        {/* Right Section: Lottie Mascot Animation */}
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
          <div className="absolute top-8 left-8 z-10 text-left w-full md:w-4/5">
            <h2 className="text-4xl lg:text-5xl font-bold text-content-main leading-tight mb-4">
              Aquí, las plantas encuentran su voz.
            </h2>
            <p className="text-lg text-content-muted">
              Descubre el poder de la agricultura inteligente con ECultivo.
            </p>
          </div>

          {/* Mascot Container: Subtle body movement */}
          <motion.div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/4 w-[120%] max-w-150 aspect-square"
            style={{
              x: bodyX,
              y: bodyY
            }}
          >
            <motion.div
              className="w-full h-full"
              animate={isTyping ? { y: [-15, 15] } : { y: 0 }}
              transition={
                isTyping
                  ? { repeat: Infinity, repeatType: "reverse", duration: 0.1 }
                  : { type: "spring", stiffness: 300, damping: 20 }
              }
            >
              <LottieBee
                className="w-full h-full"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
