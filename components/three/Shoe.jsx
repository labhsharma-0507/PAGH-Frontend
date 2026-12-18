import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * PAGH Procedural Luxury Oxford / Loafer Shoe
 * ---------------------------------------------------------------------------
 * To drop in a real Draco-compressed GLB model later:
 * 1. Place your model at: public/models/pagh-shoe.glb (< 1.5MB, textures <= 1024px)
 * 2. Replace the procedural <group> below with:
 *    const { scene } = useGLTF('/models/pagh-shoe.glb');
 *    return <primitive object={scene} {...props} />;
 * ---------------------------------------------------------------------------
 */
export function Shoe({ pointerRef, scale = 1, position = [0, 0, 0], autoRotate = true }) {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    if (autoRotate) {
      groupRef.current.rotation.y += delta * 0.28;
    }
    if (pointerRef?.current) {
      const targetX = pointerRef.current.y * 0.12;
      const targetZ = -pointerRef.current.x * 0.08;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.06;
      groupRef.current.rotation.z += (targetZ - groupRef.current.rotation.z) * 0.06;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale} dispose={null}>
      {/* Leather Sole */}
      <mesh position={[0, -0.26, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.15, 0.14, 0.86]} />
        <meshPhysicalMaterial color="#21120D" roughness={0.55} clearcoat={0.3} />
      </mesh>

      {/* Gold Welt / Trim */}
      <mesh position={[0, -0.18, 0]}>
        <boxGeometry args={[2.17, 0.03, 0.88]} />
        <meshStandardMaterial color="#C6A16B" metalness={0.95} roughness={0.25} />
      </mesh>

      {/* Stacked Heel */}
      <mesh position={[-0.78, -0.35, 0]} castShadow>
        <boxGeometry args={[0.56, 0.16, 0.82]} />
        <meshPhysicalMaterial color="#180D08" roughness={0.5} clearcoat={0.4} />
      </mesh>

      {/* Main Upper Body (Chocolate Burnished Leather) */}
      <mesh position={[-0.1, 0.08, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.38, 1.15, 16, 24]} />
        <meshPhysicalMaterial
          color="#321D14"
          roughness={0.42}
          clearcoat={0.65}
          clearcoatRoughness={0.25}
        />
      </mesh>

      {/* Sculpted Toe Box */}
      <mesh position={[0.68, -0.02, 0]} scale={[1.15, 0.65, 0.92]} castShadow>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshPhysicalMaterial
          color="#3B2217"
          roughness={0.38}
          clearcoat={0.75}
          clearcoatRoughness={0.2}
        />
      </mesh>

      {/* Heel Counter */}
      <mesh position={[-0.72, 0.22, 0]} scale={[0.9, 1.1, 0.95]} castShadow>
        <cylinderGeometry args={[0.36, 0.4, 0.56, 24]} />
        <meshPhysicalMaterial color="#2A160E" roughness={0.45} clearcoat={0.6} />
      </mesh>

      {/* Gold Eyelets / Buckle Accent */}
      {[-0.1, 0.08, 0.26].map((x, idx) => (
        <group key={idx} position={[x, 0.44, 0]}>
          <mesh position={[0, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.035, 0.01, 10, 20]} />
            <meshStandardMaterial color="#C6A16B" metalness={1} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.035, 0.01, 10, 20]} />
            <meshStandardMaterial color="#C6A16B" metalness={1} roughness={0.22} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
