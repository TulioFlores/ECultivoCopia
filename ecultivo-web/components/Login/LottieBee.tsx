'use client';

import { memo, useEffect, useRef } from 'react';

interface LottieBeeProps {
  className?: string;
}

type BeeMode = 'normal' | 'serious' | 'sleeping' | 'peeking' | 'sleepingThenPeeking';
type LottieAnimation = {
  frameRate?: number;
  loop: boolean;
  renderer?: {
    elements?: Array<{
      data?: { nm?: string };
      layerElement?: SVGGElement;
    }>;
  };
  destroy: () => void;
  goToAndStop: (frame: number, isFrame?: boolean) => void;
  pause: () => void;
  playSegments: (segments: [number, number], forceFlag?: boolean) => void;
  resetSegments: (forceFlag?: boolean) => void;
  stop: () => void;
  addEventListener: (eventName: string, callback: () => void) => void;
  removeEventListener: (eventName: string, callback: () => void) => void;
};

type LottieApi = {
  loadAnimation: (options: {
    container: HTMLElement;
    renderer: 'svg';
    loop: boolean;
    autoplay: boolean;
    path: string;
  }) => LottieAnimation;
};

const SEGMENTS = {
  NORMAL_LOOP: [0, 40],
  NORMAL_TO_SERIOUS: [41, 45],
  SERIOUS_TO_SLEEPING: [71, 80],
  SLEEPING_LOOP: [81, 129],
  SLEEPING_TO_PEEKING: [129, 135],
  SLEEPING_TO_NORMAL: [151, 160],
  SLEEPING_TO_SERIOUS: [171, 180],
} as const;

function LottieBee({ className }: LottieBeeProps) {
  const lottieRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<LottieAnimation | null>(null);
  const modeRef = useRef<BeeMode>('normal');
  const requestedModeRef = useRef<BeeMode>('normal');
  const frameRequestRef = useRef<number | null>(null);
  const pupilFrameRequestRef = useRef<number | null>(null);
  const pupilsLayerRef = useRef<SVGGElement | null>(null);
  const pupilsBaseTransformRef = useRef('');
  const pupilOffsetRef = useRef({ x: 0, y: 0 });
  const targetPupilOffsetRef = useRef({ x: 0, y: 0 });
  const transitionTokenRef = useRef(0);
  const isLoadedRef = useRef(false);

  const cancelFrameAnimation = () => {
    if (frameRequestRef.current !== null) {
      window.cancelAnimationFrame(frameRequestRef.current);
      frameRequestRef.current = null;
    }
  };

  const cancelPupilAnimation = () => {
    if (pupilFrameRequestRef.current !== null) {
      window.cancelAnimationFrame(pupilFrameRequestRef.current);
      pupilFrameRequestRef.current = null;
    }
  };

  const applyPupilTransform = () => {
    const pupilsLayer = pupilsLayerRef.current;
    if (!pupilsLayer) return;

    const { x, y } = pupilOffsetRef.current;
    const baseTransform = pupilsBaseTransformRef.current;
    pupilsLayer.setAttribute('transform', `${baseTransform} translate(${x.toFixed(2)} ${y.toFixed(2)})`.trim());
  };

  const animatePupils = () => {
    const current = pupilOffsetRef.current;
    const target = targetPupilOffsetRef.current;

    current.x += (target.x - current.x) * 0.18;
    current.y += (target.y - current.y) * 0.18;
    applyPupilTransform();

    if (Math.abs(target.x - current.x) > 0.05 || Math.abs(target.y - current.y) > 0.05) {
      pupilFrameRequestRef.current = window.requestAnimationFrame(animatePupils);
      return;
    }

    current.x = target.x;
    current.y = target.y;
    applyPupilTransform();
    pupilFrameRequestRef.current = null;
  };

  const setPupilTarget = (x: number, y: number) => {
    targetPupilOffsetRef.current = { x, y };
    if (pupilFrameRequestRef.current === null) {
      pupilFrameRequestRef.current = window.requestAnimationFrame(animatePupils);
    }
  };

  const setupPupilTracking = () => {
    const pupilsLayer = animRef.current?.renderer?.elements?.find((element) => element.data?.nm === 'pupilas')?.layerElement;
    if (!pupilsLayer || !lottieRef.current) return;

    pupilsLayerRef.current = pupilsLayer;
    pupilsBaseTransformRef.current = pupilsLayer.getAttribute('transform') || '';

    const handleMouseMove = (event: MouseEvent) => {
      const rect = lottieRef.current?.getBoundingClientRect();
      if (!rect) return;

      const normalizedX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const normalizedY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      const clampedX = Math.max(-1, Math.min(1, normalizedX));
      const clampedY = Math.max(-1, Math.min(1, normalizedY));

      setPupilTarget(clampedX * 16, clampedY * 13);
    };

    const handleMouseLeave = () => setPupilTarget(0, 0);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  };

  const stopAt = (frame: number) => {
    const anim = animRef.current;
    if (!anim) return;

    transitionTokenRef.current += 1;
    cancelFrameAnimation();
    anim.stop();
    anim.resetSegments(true);
    anim.pause();
    anim.loop = false;
    anim.goToAndStop(frame, true);
  };

  const playLoop = (segment: readonly [number, number]) => {
    const anim = animRef.current;
    if (!anim) return;

    cancelFrameAnimation();
    anim.loop = true;
    anim.playSegments([...segment] as [number, number], true);
  };

  const animateFrames = (from: number, to: number, onComplete: () => void) => {
    const anim = animRef.current;
    if (!anim || typeof window === 'undefined') return;

    const token = ++transitionTokenRef.current;
    const frameRate = anim.frameRate || 30;
    const duration = Math.max(120, (Math.abs(to - from) / frameRate) * 1000);
    const startedAt = window.performance.now();

    cancelFrameAnimation();
    anim.stop();
    anim.resetSegments(true);
    anim.pause();
    anim.loop = false;
    anim.goToAndStop(from, true);

    const tick = (now: number) => {
      if (token !== transitionTokenRef.current || !animRef.current) return;

      const progress = Math.min((now - startedAt) / duration, 1);
      const frame = from + (to - from) * progress;
      anim.goToAndStop(frame, true);

      if (progress < 1) {
        frameRequestRef.current = window.requestAnimationFrame(tick);
        return;
      }

      frameRequestRef.current = null;
      onComplete();
    };

    frameRequestRef.current = window.requestAnimationFrame(tick);
  };

  const applyMode = (targetMode: BeeMode) => {
    const currentMode = modeRef.current;
    const anim = animRef.current;
    requestedModeRef.current = targetMode;

    if (!anim || !isLoadedRef.current) return;

    if (targetMode === 'serious' && currentMode === 'serious') {
      stopAt(SEGMENTS.NORMAL_TO_SERIOUS[1]);
      return;
    }

    if (currentMode === targetMode && targetMode !== 'sleepingThenPeeking') return;

    if (targetMode === 'normal') {
      modeRef.current = 'normal';

      if (currentMode === 'serious') {
        animateFrames(SEGMENTS.NORMAL_TO_SERIOUS[1], SEGMENTS.NORMAL_TO_SERIOUS[0], () => {
          if (requestedModeRef.current === 'normal') playLoop(SEGMENTS.NORMAL_LOOP);
        });
        return;
      }

      if (currentMode === 'sleeping' || currentMode === 'peeking') {
        animateFrames(SEGMENTS.SLEEPING_TO_NORMAL[0], SEGMENTS.SLEEPING_TO_NORMAL[1], () => {
          if (requestedModeRef.current === 'normal') playLoop(SEGMENTS.NORMAL_LOOP);
        });
        return;
      }

      playLoop(SEGMENTS.NORMAL_LOOP);
      return;
    }

    if (targetMode === 'serious') {
      modeRef.current = 'serious';

      if (currentMode === 'normal') {
        animateFrames(SEGMENTS.NORMAL_TO_SERIOUS[0], SEGMENTS.NORMAL_TO_SERIOUS[1], () => {
          if (requestedModeRef.current === 'serious') stopAt(SEGMENTS.NORMAL_TO_SERIOUS[1]);
        });
        return;
      }

      if (currentMode === 'sleeping' || currentMode === 'peeking') {
        animateFrames(SEGMENTS.SLEEPING_TO_SERIOUS[0], SEGMENTS.SLEEPING_TO_SERIOUS[1], () => {
          if (requestedModeRef.current === 'serious') stopAt(SEGMENTS.SLEEPING_TO_SERIOUS[1]);
        });
        return;
      }

      transitionTokenRef.current += 1;
      stopAt(SEGMENTS.NORMAL_TO_SERIOUS[1]);
      return;
    }

    if (targetMode === 'peeking') {
      modeRef.current = 'peeking';
      animateFrames(SEGMENTS.SLEEPING_TO_PEEKING[0], SEGMENTS.SLEEPING_TO_PEEKING[1], () => {
        if (requestedModeRef.current === 'peeking') stopAt(SEGMENTS.SLEEPING_TO_PEEKING[1]);
      });
      return;
    }

    if (targetMode === 'sleepingThenPeeking') {
      modeRef.current = 'sleepingThenPeeking';
      animateFrames(SEGMENTS.SERIOUS_TO_SLEEPING[0], SEGMENTS.SERIOUS_TO_SLEEPING[1], () => {
        if (requestedModeRef.current !== 'sleepingThenPeeking') return;
        animateFrames(SEGMENTS.SLEEPING_TO_PEEKING[0], SEGMENTS.SLEEPING_TO_PEEKING[1], () => {
          if (requestedModeRef.current === 'sleepingThenPeeking') {
            modeRef.current = 'peeking';
            requestedModeRef.current = 'peeking';
            stopAt(SEGMENTS.SLEEPING_TO_PEEKING[1]);
          }
        });
      });
      return;
    }

    if (currentMode === 'peeking') {
      modeRef.current = 'sleeping';
      animateFrames(SEGMENTS.SLEEPING_TO_PEEKING[1], SEGMENTS.SLEEPING_TO_PEEKING[0], () => {
        if (requestedModeRef.current === 'sleeping') stopAt(SEGMENTS.SLEEPING_TO_PEEKING[0]);
      });
      return;
    }

    modeRef.current = 'sleeping';
    animateFrames(SEGMENTS.SERIOUS_TO_SLEEPING[0], SEGMENTS.SERIOUS_TO_SLEEPING[1], () => {
      if (requestedModeRef.current === 'sleeping') playLoop(SEGMENTS.SLEEPING_LOOP);
    });
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !lottieRef.current) return;

    let cleanupPupilTracking: (() => void) | undefined;
    let isMounted = true;

    const onLoaded = () => {
      isLoadedRef.current = true;
      modeRef.current = 'normal';
      playLoop(SEGMENTS.NORMAL_LOOP);
      cleanupPupilTracking = setupPupilTracking();
      applyMode(requestedModeRef.current);
    };

    const onModeChange = (event: Event) => {
      const mode = (event as CustomEvent<{ mode: BeeMode }>).detail.mode;
      applyMode(mode);
    };

    window.addEventListener('bee-mode-change', onModeChange);

    const loadBeeAnimation = async () => {
      const lottieModule = await import('lottie-web');
      const lottie = lottieModule.default as LottieApi;
      const container = lottieRef.current;

      if (!isMounted || !container) return;

      const anim = lottie.loadAnimation({
        container,
        renderer: 'svg',
        loop: true,
        autoplay: false,
        path: '/animations/animacionnueva/beeanimation.json',
      });

      if (!isMounted) {
        anim.destroy();
        return;
      }

      animRef.current = anim;
      anim.addEventListener('DOMLoaded', onLoaded);
    };

    loadBeeAnimation();

    return () => {
      isMounted = false;
      isLoadedRef.current = false;
      transitionTokenRef.current += 1;
      cancelFrameAnimation();
      cancelPupilAnimation();
      cleanupPupilTracking?.();
      window.removeEventListener('bee-mode-change', onModeChange);
      animRef.current?.removeEventListener('DOMLoaded', onLoaded);
      animRef.current?.destroy();
      animRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={lottieRef}
      className={className}
      style={{ background: 'transparent', width: '100%', height: '100%' }}
    />
  );
}

export default memo(LottieBee);
