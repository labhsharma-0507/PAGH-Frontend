import { useEffect, useState } from 'react';

/**
 * Determines runtime 3D quality tier: 'high' | 'medium' | 'low'
 * Respects prefers-reduced-motion, saveData, Simple View toggle, and WebGL support.
 */
export function useQualityTier() {
  const [tier, setTier] = useState(null); // null until client resolves
  const [simpleView, setSimpleView] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const compute = () => {
      try {
        if (localStorage.getItem('pagh_simple_view') === '1') {
          setSimpleView(true);
          setTier('low');
          return;
        }
      } catch {}
      setSimpleView(false);

      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const saveData = navigator.connection?.saveData;
      if (reduced || saveData) {
        setTier('low');
        return;
      }

      let hasWebGL = false;
      try {
        const c = document.createElement('canvas');
        hasWebGL = !!(c.getContext('webgl2') || c.getContext('webgl'));
      } catch {
        hasWebGL = false;
      }
      if (!hasWebGL) {
        setTier('medium'); // 2D canvas warp still works smoothly without WebGL
        return;
      }

      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const isMobile = window.innerWidth < 768;

      if (!isMobile && cores >= 6 && mem >= 4) {
        setTier('high');
      } else if (cores >= 2 && mem >= 2) {
        setTier('medium');
      } else {
        setTier('medium');
      }
    };

    compute();
    const onStorage = () => compute();
    window.addEventListener('pagh:simpleview', onStorage);
    return () => window.removeEventListener('pagh:simpleview', onStorage);
  }, []);

  const toggleSimpleView = () => {
    try {
      const next = !simpleView;
      localStorage.setItem('pagh_simple_view', next ? '1' : '0');
      window.dispatchEvent(new Event('pagh:simpleview'));
    } catch {}
  };

  return { tier: tier || 'low', tierReady: tier !== null, simpleView, toggleSimpleView };
}
