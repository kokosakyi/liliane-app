import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GameMode, Screen } from '../types/game';

interface CameraRigProps {
  screen: Screen;
  mode: GameMode;
  celebrating: boolean;
  reducedMotion?: boolean;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  screen,
  mode,
  celebrating,
  reducedMotion = false,
}) => {
  const { camera } = useThree();
  const targetLook = useRef(new THREE.Vector3(0, 1.85, -1.0));
  const targetPos = useRef(new THREE.Vector3(0, 2.9, 8.6));
  const currentLook = useRef(new THREE.Vector3(0, 1.85, -1.0));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();

    if (screen === 'title') {
      targetPos.current.set(
        reducedMotion ? 0 : Math.sin(t * 0.25) * 0.9,
        3.05,
        9.4
      );
      targetLook.current.set(0, 1.85, -1.2);
    } else if (screen === 'character-select') {
      targetPos.current.set(0, 2.05, 6.2);
      targetLook.current.set(0, 1.35, 0);
    } else if (screen === 'summary' || celebrating) {
      targetPos.current.set(
        reducedMotion ? 0 : Math.sin(t * 0.6) * 1.1,
        2.7,
        8.2
      );
      targetLook.current.set(0, 1.8, -1.2);
    } else if (mode === 'practice') {
      // Cozy treehouse framing: clean clearance between top Clue Card, chalkboard, and bottom keyboard
      targetPos.current.set(0, 2.85, 9.2);
      targetLook.current.set(0, 1.45, -1.35);
    } else if (mode === 'competition') {
      // Wide grand bee theater framing all 3 podiums + trophy + crimson curtains + marquee
      targetPos.current.set(0, 3.15, 11.7);
      targetLook.current.set(0, 1.55, -1.4);
    } else {
      // Game Show studio framing showing Jumbotron, Host, contestant & right Prize Ladder cleanly
      targetPos.current.set(0, 2.9, 9.8);
      targetLook.current.set(0, 1.55, -1.35);
    }

    const speed = reducedMotion ? 10 : 3.6;
    camera.position.lerp(targetPos.current, Math.min(1, dt * speed));
    currentLook.current.lerp(targetLook.current, Math.min(1, dt * speed));
    camera.lookAt(currentLook.current);
  });

  return null;
};
