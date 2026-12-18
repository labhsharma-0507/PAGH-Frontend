import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export function CameraRig({ progressRef, pointerRef }) {
  const { camera } = useThree();

  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 1.1, 4.8),   // 0: The Gate (Hero)
        new THREE.Vector3(1.6, 0.9, 3.4), // 1: The Check Room
        new THREE.Vector3(-1.4, 1.4, 3.8),// 2: The Workshop
        new THREE.Vector3(1.2, 1.2, 4.2), // 3: The Wardrobe
        new THREE.Vector3(-0.8, 0.8, 4.5),// 4: The Shop
        new THREE.Vector3(0.6, 1.0, 4.0), // 5: The Promise
        new THREE.Vector3(0, 1.6, 5.8),   // 6: The Exit
      ]),
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = Math.min(1, Math.max(0, progressRef?.current || 0));
    curve.getPointAt(t, tmpPos);
    const px = (pointerRef?.current?.x || 0) * 0.28;
    const py = (pointerRef?.current?.y || 0) * 0.16;

    camera.position.x += (tmpPos.x + px - camera.position.x) * 0.06;
    camera.position.y += (tmpPos.y + py - camera.position.y) * 0.06;
    camera.position.z += (tmpPos.z - camera.position.z) * 0.06;
    camera.lookAt(0, 0, 0);
  });

  return null;
}
