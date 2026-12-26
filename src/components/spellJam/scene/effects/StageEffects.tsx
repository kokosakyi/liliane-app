import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface StageEffectsProps {
  active: boolean;
  burstKey: number;
  reducedMotion?: boolean;
}

const COUNT = 84;
const COLORS = ['#fde047', '#f472b6', '#38bdf8', '#34d399', '#a78bfa', '#fb923c', '#ffffff'];

export const StageEffects: React.FC<StageEffectsProps> = ({
  active,
  burstKey,
  reducedMotion = false,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: COUNT }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const spreadX = (Math.random() - 0.5) * 4.5;
      return {
        x: side * 2.4 + spreadX * 0.45,
        y: 0.4 + Math.random() * 1.4,
        z: -0.6 + (Math.random() - 0.5) * 2.5,
        vx: (Math.random() - 0.5) * 3.4 + side * 0.6,
        vy: 3.8 + Math.random() * 3.6,
        vz: (Math.random() - 0.5) * 2.2,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 9,
        scale: 0.1 + Math.random() * 0.1,
        color: new THREE.Color(COLORS[i % COLORS.length]),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstKey]);

  const timeRef = useRef(0);
  const lastBurstRef = useRef(burstKey);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!meshRef.current) return;

    if (lastBurstRef.current !== burstKey) {
      lastBurstRef.current = burstKey;
      timeRef.current = 0;
    }

    if (!active || reducedMotion) {
      meshRef.current.visible = false;
      return;
    }

    timeRef.current += dt;
    const t = timeRef.current;
    meshRef.current.visible = true;

    for (let i = 0; i < COUNT; i++) {
      const p = particles[i];
      const life = t % 3.6;
      const px = p.x + p.vx * life;
      const py = p.y + p.vy * life - 0.5 * 5.2 * life * life;
      const pz = p.z + p.vz * life;

      if (py < -0.5) {
        dummy.scale.setScalar(0.001);
      } else {
        dummy.position.set(px, py, pz);
        dummy.rotation.set(p.rx + p.vr * life, p.ry + p.vr * 0.8 * life, life * 2);
        dummy.scale.set(p.scale * 1.4, p.scale * 0.75, p.scale * 0.25);
      }
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, p.color);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]} visible={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.28} metalness={0.35} emissive="#ffffff" emissiveIntensity={0.18} />
    </instancedMesh>
  );
};
