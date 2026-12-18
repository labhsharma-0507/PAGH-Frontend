const SHARD_DATA = [
  { top: '10%', left: '6%', w: 68, h: 48, rot: 14, dur: '9s', clip: 'polygon(10% 0%, 100% 18%, 82% 100%, 0% 78%)' },
  { top: '24%', right: '8%', w: 54, h: 64, rot: -22, dur: '11s', clip: 'polygon(0% 15%, 90% 0%, 100% 85%, 18% 100%)' },
  { bottom: '18%', left: '12%', w: 74, h: 42, rot: 28, dur: '10s', clip: 'polygon(18% 0%, 100% 10%, 84% 100%, 0% 85%)' },
  { bottom: '14%', right: '14%', w: 60, h: 52, rot: -15, dur: '12s', clip: 'polygon(0% 20%, 88% 0%, 100% 90%, 12% 100%)' },
  { top: '52%', left: '3%', w: 46, h: 46, rot: 40, dur: '8.5s', clip: 'polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)' },
  { top: '42%', right: '4%', w: 50, h: 38, rot: -35, dur: '9.5s', clip: 'polygon(12% 0%, 100% 25%, 78% 100%, 0% 70%)' },
];

export function Shards({ tier = 'medium' }) {
  if (tier === 'low') return null;
  const items = tier === 'high' ? SHARD_DATA : SHARD_DATA.slice(0, 4);

  return (
    <div className="shards-layer" aria-hidden="true">
      {items.map((s, idx) => (
        <span
          key={idx}
          className="leather-shard"
          style={{
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
            width: s.w,
            height: s.h,
            clipPath: s.clip,
            '--shard-rot': `${s.rot}deg`,
            '--shard-dur': s.dur,
          }}
        />
      ))}
    </div>
  );
}
