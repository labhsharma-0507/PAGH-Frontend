import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia?.('(hover: none)').matches;
    if (reduced || touch || window.innerWidth < 768) return;

    setEnabled(true);
    let mx = -100, my = -100, rx = -100, ry = -100, raf = null;

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx - 4}px, ${my - 4}px, 0)`;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx - 16}px, ${ry - 16}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998 }}>
      <div
        ref={dotRef}
        style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: '#C6A16B',
          position: 'fixed',
          top: 0,
          left: 0,
        }}
      />
      <div
        ref={ringRef}
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1px solid rgba(198, 161, 107, 0.65)',
          position: 'fixed',
          top: 0,
          left: 0,
        }}
      />
    </div>
  );
}
