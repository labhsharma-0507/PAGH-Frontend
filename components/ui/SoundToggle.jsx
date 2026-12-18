import { useState } from 'react';
import { useT } from '../../lib/i18n';

export function SoundToggle() {
  const { t } = useT();
  const [on, setOn] = useState(false);

  const playChime = () => {
    if (typeof window === 'undefined') return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.03, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {}
  };

  return (
    <button
      type="button"
      className="btn ghost sm"
      onClick={() => {
        const next = !on;
        setOn(next);
        if (next) playChime();
      }}
      aria-label={t('soundToggle')}
      title={t('soundToggle')}
    >
      {on ? '🔊' : '🔇'}
    </button>
  );
}
