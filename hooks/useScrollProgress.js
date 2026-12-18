import { useEffect, useRef, useState } from 'react';

/**
 * Smooth lerped scroll progress [0..1] + pointer parallax [-1..1] without heavy libraries.
 */
export function useScrollProgress() {
  const progressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [activeRoom, setActiveRoom] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let target = 0;
    let raf = null;

    const updateTarget = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const tick = () => {
      progressRef.current += (target - progressRef.current) * 0.08;
      const room = Math.min(6, Math.floor(progressRef.current * 7));
      setActiveRoom((prev) => (prev !== room ? room : prev));
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    updateTarget();
    window.addEventListener('scroll', updateTarget, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTarget);
      window.removeEventListener('pointermove', onPointer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return { progressRef, pointerRef, activeRoom };
}
