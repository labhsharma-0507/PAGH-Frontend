import { useEffect, useState } from 'react';
import { useT } from '../../lib/i18n';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789//';

/**
 * Scramble/decode text effect on load & hover (EN only; Hindi uses a calm display).
 */
export function ScrambleText({ text = '', className = '' }) {
  const { lang } = useT();
  const [out, setOut] = useState(text);

  useEffect(() => {
    setOut(text);
    if (lang !== 'en' || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const total = Math.min(18, text.length + 4);
    const id = setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / total) * text.length);
      const next = text
        .split('')
        .map((ch, i) => {
          if (ch === ' ') return ' ';
          if (i < revealed) return ch;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');
      setOut(next);
      if (frame >= total) {
        setOut(text);
        clearInterval(id);
      }
    }, 28);

    return () => clearInterval(id);
  }, [text, lang]);

  return <span className={className}>{out}</span>;
}
