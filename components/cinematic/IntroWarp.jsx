import { useEffect, useRef, useState } from 'react';
import { useT } from '../../lib/i18n';

/**
 * Scene 0: THE GOLD WARP (~5.5s cinematic intro)
 * - Plays once per session (sessionStorage) or on "Replay intro".
 * - Instant SKIP [ESC] button, ESC key, or tap/scroll.
 * - Auto-skipped for prefers-reduced-motion, saveData, or low tier.
 */
export default function IntroWarp({ tier = 'medium', replayKey = 0, onDone }) {
  const { t } = useT();
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);
  const [flash, setFlash] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const saveData = navigator.connection?.saveData;
    if (reduced || saveData || tier === 'low') {
      onDone?.();
      return;
    }

    if (replayKey === 0) {
      try {
        if (sessionStorage.getItem('pagh_warp_seen')) {
          onDone?.();
          return;
        }
        sessionStorage.setItem('pagh_warp_seen', '1');
      } catch {
        onDone?.();
        return;
      }
    }

    setActive(true);
    setFlash(false);
    setFadeOut(false);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      setActive(false);
      onDone?.();
      return;
    }

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const onResize = () => {
      if (!canvas) return;
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const streakCount = tier === 'high' ? 1100 : 600;
    const colors = ['#C6A16B', '#FFF9F0', '#DFC397', '#B87333'];
    const streaks = Array.from({ length: streakCount }, () => ({
      x: (Math.random() - 0.5) * w * 1.4,
      y: (Math.random() - 0.5) * h * 1.4,
      z: Math.random() * 1000 + 50,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const start = performance.now();
    let raf = null;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setFadeOut(true);
      setTimeout(() => {
        setActive(false);
        onDone?.();
      }, 550);
    };

    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);

    const draw = (now) => {
      if (finished) return;
      const elapsed = (now - start) / 1000;

      // Timeline phases: 0-0.6 boot, 0.6-3.2 warp, 3.2-4.2 convergence, 4.2-4.6 flash, 4.6-5.2 reveal
      if (elapsed >= 4.2 && !flash) setFlash(true);
      if (elapsed >= 4.7) {
        finish();
        return;
      }

      ctx.fillStyle = 'rgba(33, 18, 13, 0.28)';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const speed = elapsed < 0.6 ? 2 : elapsed < 3.2 ? 18 + (elapsed - 0.6) * 26 : 45;
      const swirl = elapsed > 3.2 ? (elapsed - 3.2) * 0.08 : 0;

      for (let i = 0; i < streakCount; i++) {
        const s = streaks[i];
        s.z -= speed;
        if (s.z <= 1) {
          s.z = 1000;
          s.x = (Math.random() - 0.5) * w * 1.4;
          s.y = (Math.random() - 0.5) * h * 1.4;
        }
        if (swirl > 0) {
          const cos = Math.cos(swirl);
          const sin = Math.sin(swirl);
          const nx = s.x * cos - s.y * sin;
          const ny = s.x * sin + s.y * cos;
          s.x = nx * 0.96;
          s.y = ny * 0.96;
        }

        const k = 320 / s.z;
        const px = cx + s.x * k;
        const py = cy + s.y * k;
        const kPrev = 320 / (s.z + speed * 1.8);
        const pxPrev = cx + s.x * kPrev;
        const pyPrev = cy + s.y * kPrev;

        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(0.6, (1 - s.z / 1000) * 2.4);
        ctx.beginPath();
        ctx.moveTo(pxPrev, pyPrev);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      finished = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [tier, replayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active) return null;

  return (
    <div
      className={`intro-warp ${fadeOut ? 'fade-out' : ''}`}
      role="dialog"
      aria-label="PAGH Atelier Intro"
    >
      <canvas ref={canvasRef} className="intro-warp-canvas" aria-hidden="true" />
      <div className="intro-warp-boot">
        <span className="mono-hud">{t('warpBoot')}</span>
      </div>
      <button
        type="button"
        className="intro-skip-btn mono-hud"
        onClick={() => {
          setFadeOut(true);
          setTimeout(() => {
            setActive(false);
            onDone?.();
          }, 300);
        }}
      >
        {t('warpSkip')}
      </button>
      {flash && <div className="intro-cream-flash" aria-hidden="true" />}
    </div>
  );
}
