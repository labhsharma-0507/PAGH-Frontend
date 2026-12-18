import { useT } from '../../lib/i18n';

const ROOMS = [
  'roomGate',
  'roomCheck',
  'roomWorkshop',
  'roomWardrobe',
  'roomShop',
  'roomPromise',
  'roomExit',
];

export function ProgressRail({ activeRoom = 0 }) {
  const { t } = useT();

  const jumpTo = (idx) => {
    if (typeof window === 'undefined') return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: (idx / 6) * max, behavior: 'smooth' });
  };

  return (
    <aside
      aria-label={t('roomRailLabel')}
      style={{
        position: 'fixed',
        right: 16,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      className="progress-rail"
    >
      {ROOMS.map((key, idx) => {
        const active = activeRoom === idx;
        return (
          <button
            key={key}
            type="button"
            onClick={() => jumpTo(idx)}
            title={t(key)}
            aria-label={t(key)}
            style={{
              width: active ? 12 : 8,
              height: active ? 12 : 8,
              borderRadius: '50%',
              border: '1px solid #C6A16B',
              background: active ? '#C6A16B' : 'rgba(33,18,13,0.45)',
              padding: 0,
              cursor: 'pointer',
              transition: 'all 0.25s ease',
            }}
          />
        );
      })}
    </aside>
  );
}
