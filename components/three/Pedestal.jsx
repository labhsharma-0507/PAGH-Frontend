import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

export function Pedestal({ position = [0, -0.7, 0] }) {
  const ringRef = useRef();

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.18;
    }
  });

  return (
    <group position={position}>
      {/* Espresso Marble Cylinder */}
      <mesh receiveShadow>
        <cylinderGeometry args={[1.65, 1.85, 0.36, 48]} />
        <meshPhysicalMaterial color="#21120D" roughness={0.35} clearcoat={0.5} />
      </mesh>
      {/* Antique Gold Rim */}
      <mesh ref={ringRef} position={[0, 0.19, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.66, 0.025, 12, 64]} />
        <meshStandardMaterial color="#C6A16B" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  );
}
