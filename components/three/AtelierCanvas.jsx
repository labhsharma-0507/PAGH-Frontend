import { Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment } from '@react-three/drei';
import { Shoe } from './Shoe';
import { Pedestal } from './Pedestal';
import { Particles } from './Particles';
import { Hotspots } from './Hotspots';
import { CameraRig } from './CameraRig';

export default function AtelierCanvas({ tier = 'medium', progressRef, pointerRef, onSelectHotspot, activeHotspot }) {
  const [dpr, setDpr] = useState(tier === 'high' ? 1.5 : 1);

  if (tier === 'low') return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        touchAction: 'pan-y',
      }}
    >
      <Canvas
        shadows={tier === 'high'}
        dpr={[1, dpr]}
        camera={{ position: [0, 1.1, 4.8], fov: 42 }}
        gl={{ antialias: tier === 'high', powerPreference: 'high-performance', alpha: true }}
      >
        <ambientLight intensity={0.45} color="#FFF9F0" />
        <spotLight
          position={[4, 6, 4]}
          angle={0.4}
          penumbra={0.8}
          intensity={2.4}
          color="#FFF9F0"
          castShadow={tier === 'high'}
        />
        <pointLight position={[-4, 2, -2]} intensity={1.2} color="#C6A16B" />

        <Suspense fallback={null}>
          <Environment preset="warehouse" environmentIntensity={0.45} />
          <Shoe pointerRef={pointerRef} scale={1.15} position={[0, 0.1, 0]} />
          <Hotspots onSelect={onSelectHotspot} activeId={activeHotspot?.id} />
          <Pedestal position={[0, -0.68, 0]} />
          <Particles count={tier === 'high' ? 320 : 120} />
          <ContactShadows
            position={[0, -0.49, 0]}
            opacity={0.55}
            scale={6}
            blur={2.2}
            far={2}
            color="#21120D"
          />
          <CameraRig progressRef={progressRef} pointerRef={pointerRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
