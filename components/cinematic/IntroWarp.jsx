import { useEffect, useRef, useState } from 'react';
import { useT } from '../../lib/i18n';

/**
 * Scene 0: THE GOLD WARP (~5.8s Time-Travel Tunnel Intro)
 * - Plays on first visit per session (sessionStorage) or whenever "Replay intro" is clicked.
 * - Instant SKIP [ESC] button, ESC key, or tap/click.
 * - Auto-skipped for prefers-reduced-motion, saveData, or Simple View ('low').
 */
export default function IntroWarp({ tier = 'medium', tierReady = true, replayKey = 0, onDone }) {
  const { t } = useT();
  const canvasRef = useRef(null);
  const [active, setActive] = useState(false);
  const [flash, setFlash] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState('warpBoot');

  // Step 1: Decide whether to show the intro once tierReady is true
  useEffect(() => {
    if (typeof window === 'undefined' || !tierReady) return;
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
      } catch {}
    }

    setFlash(false);
    setFadeOut(false);
    setPhaseLabel('warpBoot');
    setActive(true);
  }, [tierReady, tier, replayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // Step 2: Run the 5.8s time-travel canvas animation once `active` is true and canvas is mounted
  useEffect(() => {
    if (!active || typeof window === 'undefined') return;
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

    let mx = 0;
    let my = 0;
    const onPointer = (e) => {
      mx = (e.clientX / w - 0.5) * 90;
      my = (e.clientY / h - 0.5) * 60;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const streakCount = tier === 'high' ? 1200 : 650;
    const colors = ['#C6A16B', '#FFF9F0', '#DFC397', '#B87333', '#F5E8D8'];
    const streaks = Array.from({ length: streakCount }, () => ({
      x: (Math.random() - 0.5) * w * 1.6,
      y: (Math.random() - 0.5) * h * 1.6,
      z: Math.random() * 1100 + 40,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    // Concentric time-portal rings flying toward viewer
    const ringCount = 8;
    const rings = Array.from({ length: ringCount }, (_, i) => ({
      z: (i + 1) * (1100 / ringCount),
    }));

    const start = performance.now();
    let raf = null;
    let finished = false;
    let flashed = false;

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

      // 0.0-0.7s: Singularity boot
      // 0.7-3.6s: Time-travel warp tunnel
      // 3.6-4.8s: Spiral convergence + shockwave
      // 4.8-5.3s: Cream/Gold flash
      // 5.3-5.8s: Dissolve into Hero
      if (elapsed >= 4.8 && !flashed) {
        flashed = true;
        setFlash(true);
      }
      if (elapsed >= 5.35) {
        finish();
        return;
      }
      if (elapsed > 2.2 && elapsed < 3.6) {
        setPhaseLabel('hudEstd');
      }

      // Motion-blur trail background
      ctx.fillStyle = elapsed < 0.7 ? 'rgba(20, 10, 6, 0.45)' : 'rgba(33, 18, 13, 0.24)';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2 + mx * 0.6;
      const cy = h / 2 + my * 0.6;

      // Ease-in warp speed
      const speed =
        elapsed < 0.7
          ? 3 + elapsed * 8
          : elapsed < 3.6
            ? 14 + Math.pow((elapsed - 0.7) / 2.9, 1.6) * 48
            : 58;

      const swirl = elapsed > 3.6 ? (elapsed - 3.6) * 0.095 : 0;

      // Subtle camera roll
      ctx.save();
      const roll = Math.sin(elapsed * 1.1) * 0.035;
      ctx.translate(cx, cy);
      ctx.rotate(roll);
      ctx.translate(-cx, -cy);

      // 1. Light Streaks (Time-travel stars)
      for (let i = 0; i < streakCount; i++) {
        const s = streaks[i];
        s.z -= speed;
        if (s.z <= 2) {
          s.z = 1100;
          s.x = (Math.random() - 0.5) * w * 1.6;
          s.y = (Math.random() - 0.5) * h * 1.6;
        }
        if (swirl > 0) {
          const cos = Math.cos(swirl);
          const sin = Math.sin(swirl);
          const nx = s.x * cos - s.y * sin;
          const ny = s.x * sin + s.y * cos;
          s.x = nx * 0.965;
          s.y = ny * 0.965;
        }

        const k = 360 / s.z;
        const px = cx + s.x * k;
        const py = cy + s.y * k;
        const kPrev = 360 / (s.z + speed * 2.2);
        const pxPrev = cx + s.x * kPrev;
        const pyPrev = cy + s.y * kPrev;

        ctx.strokeStyle = s.color;
        ctx.lineWidth = Math.max(0.7, (1 - s.z / 1100) * 2.8);
        ctx.beginPath();
        ctx.moveTo(pxPrev, pyPrev);
        ctx.lineTo(px, py);
        ctx.stroke();
      }

      // 2. Concentric Gold Portal Rings rushing past camera
      for (let r = 0; r < ringCount; r++) {
        const ring = rings[r];
        ring.z -= speed * 0.85;
        if (ring.z <= 12) ring.z = 1100;
        const radius = (380 / ring.z) * Math.min(w, h) * 0.34;
        const alpha = Math.min(0.65, (1 - ring.z / 1100) * 0.75);
        ctx.strokeStyle = `rgba(198, 161, 107, ${alpha.toFixed(2)})`;
        ctx.lineWidth = Math.max(1, (1 - ring.z / 1100) * 2.5);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Central Singularity / Convergence Glow
      const coreRadius = elapsed < 0.7 ? 14 : elapsed > 3.6 ? 24 + (elapsed - 3.6) * 55 : 18;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreRadius * 2.2);
      grad.addColorStop(0, 'rgba(255, 249, 240, 0.95)');
      grad.addColorStop(0.4, 'rgba(198, 161, 107, 0.6)');
      grad.addColorStop(1, 'rgba(33, 18, 13, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);

    return () => {
      finished = true;
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [active, tier]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active) return null;

  return (
    <div
      className={`intro-warp ${fadeOut ? 'fade-out' : ''}`}
      role="dialog"
      aria-label="PAGH Atelier Intro"
    >
      <canvas ref={canvasRef} className="intro-warp-canvas" aria-hidden="true" />
      <div className="intro-warp-boot">
        <span className="mono-hud">{t(phaseLabel)}</span>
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
