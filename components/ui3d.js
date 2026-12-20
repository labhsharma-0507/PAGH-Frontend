import { useEffect, useRef, useState } from 'react';

/**
 * TiltCard: Pointer-driven 3D perspective tilt with rAF lerp & moving specular glare.
 * Touch devices & reduced-motion users get a calm press state without hover tilt.
 */
export function TiltCard({
  children,
  intensity = 8,
  glare = true,
  className = '',
  as: Tag = 'div',
  style,
  ...rest
}) {
  const cardRef = useRef(null);
  const glareRef = useRef(null);
  const stateRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50, raf: null });

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia?.('(hover: none)').matches;
    if (reduced || touch) return;

    const s = stateRef.current;
    const tick = () => {
      s.rx += (s.tx - s.rx) * 0.14;
      s.ry += (s.ty - s.ry) * 0.14;
      el.style.transform = `perspective(1000px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) translateZ(14px)`;
      if (glareRef.current) {
        glareRef.current.style.background = `radial-gradient(circle at ${s.gx}% ${s.gy}%, rgba(198,161,107,0.22), transparent 60%)`;
      }
      if (Math.abs(s.tx - s.rx) > 0.04 || Math.abs(s.ty - s.ry) > 0.04) {
        s.raf = requestAnimationFrame(tick);
      } else {
        s.raf = null;
      }
    };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      s.ty = (px - 0.5) * intensity * 2;
      s.tx = -(py - 0.5) * intensity * 2;
      s.gx = Math.round(px * 100);
      s.gy = Math.round(py * 100);
      if (!s.raf) s.raf = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      s.tx = 0;
      s.ty = 0;
      if (!s.raf) {
        s.raf = requestAnimationFrame(() => {
          tick();
          if (Math.abs(s.rx) < 0.1 && Math.abs(s.ry) < 0.1) {
            el.style.transform = '';
          }
        });
      }
    };

    el.addEventListener('pointermove', onMove, { passive: true });
    el.addEventListener('pointerleave', onLeave, { passive: true });
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      if (s.raf) cancelAnimationFrame(s.raf);
    };
  }, [intensity]);

  return (
    <Tag ref={cardRef} className={`tilt-card ${className}`} style={style} {...rest}>
      {glare && <span ref={glareRef} className="tilt-glare" aria-hidden="true" />}
      {children}
    </Tag>
  );
}

/**
 * Reveal: Scroll-triggered 3D depth entrance using a single shared IntersectionObserver.
 */
let sharedObserver = null;
const revealCallbacks = new WeakMap();

function getObserver() {
  if (sharedObserver || typeof window === 'undefined' || !('IntersectionObserver' in window)) {
    return sharedObserver;
  }
  sharedObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const cb = revealCallbacks.get(entry.target);
          if (cb) cb();
          sharedObserver.unobserve(entry.target);
          revealCallbacks.delete(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );
  return sharedObserver;
}

export function Reveal({ children, delay = 0, className = '', as: Tag = 'div' }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const obs = getObserver();
    if (!obs) {
      setShown(true);
      return;
    }
    revealCallbacks.set(el, () => setShown(true));
    obs.observe(el);
    return () => {
      obs.unobserve(el);
      revealCallbacks.delete(el);
    };
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${shown ? 'is-in' : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/**
 * IntroVeil: First-visit-per-session 3D doorway entrance, skippable on any tap/key/scroll.
 */
export function IntroVeil() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    try {
      if (sessionStorage.getItem('pagh_veil_seen')) return;
      sessionStorage.setItem('pagh_veil_seen', '1');
    } catch {
      return;
    }
    setVisible(true);
    const t1 = setTimeout(() => setOpen(true), 950);
    const t2 = setTimeout(() => setVisible(false), 2050);

    const skip = () => {
      setOpen(true);
      setTimeout(() => setVisible(false), 600);
    };
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('wheel', skip, { once: true, passive: true });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('keydown', skip);
      window.removeEventListener('wheel', skip);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`intro-veil ${open ? 'open' : ''}`}
      onClick={() => {
        setOpen(true);
        setTimeout(() => setVisible(false), 600);
      }}
      aria-hidden="true"
    >
      <div className="veil-door left" />
      <div className="veil-door right" />
      <div className="veil-center">
        <div className="veil-monogram">AAROH</div>
        <div className="veil-sub">STEP BEYOND</div>
      </div>
    </div>
  );
}
