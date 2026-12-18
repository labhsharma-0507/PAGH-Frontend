import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const SPOTS = [
  { id: 'toe', pos: [0.75, 0.12, 0.35], labelKey: 'hsToe' },
  { id: 'heel', pos: [-0.78, 0.18, 0.35], labelKey: 'hsHeel' },
  { id: 'sole', pos: [0.05, -0.26, 0.45], labelKey: 'hsSole' },
  { id: 'stitch', pos: [-0.05, 0.44, 0.24], labelKey: 'hsStitch' },
];

export function Hotspots({ onSelect, activeId }) {
  const groupRef = useRef();

  useFrame((state) => {
    if (!groupRef.current) return;
    const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.12;
    groupRef.current.children.forEach((c) => {
      c.scale.setScalar(s);
    });
  });

  return (
    <group ref={groupRef}>
      {SPOTS.map((sp) => {
        const isActive = activeId === sp.id;
        return (
          <mesh
            key={sp.id}
            position={sp.pos}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(sp);
            }}
            onPointerOver={() => {
              if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              if (typeof document !== 'undefined') document.body.style.cursor = '';
            }}
          >
            <ringGeometry args={[0.055, 0.085, 24]} />
            <meshBasicMaterial
              color={isActive ? '#FFF9F0' : '#C6A16B'}
              transparent
              opacity={0.9}
              side={2}
            />
          </mesh>
        );
      })}
    </group>
  );
}
