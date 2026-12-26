import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { CHARACTER_MAP } from '../../data/characters';
import { CharacterId, CharacterStyle, ContestantAnimation } from '../../types/game';

interface ContestantCharacterProps {
  characterId: CharacterId;
  characterStyle?: CharacterStyle;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  animation?: ContestantAnimation;
  isActive?: boolean;
  isEliminated?: boolean;
}

class TextureErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const RealisticContestantSprite: React.FC<{
  imageUrl: string;
  accentColor: string;
  animation: ContestantAnimation;
  isActive: boolean;
  isEliminated: boolean;
}> = ({ imageUrl, accentColor, animation, isActive, isEliminated }) => {
  const texture = useTexture(imageUrl);
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const spriteRef = useRef<THREE.Mesh>(null);
  const thinkOrbRef = useRef<THREE.Group>(null);
  const sparkleRingRef = useRef<THREE.Mesh>(null);
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  // Compute aspect-matched height so character never stretches
  const img = texture.image as { width?: number; height?: number } | undefined;
  const aspect = img && img.width && img.height ? img.width / img.height : 0.75;
  const height = 2.25;
  const width = height * aspect;

  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
  }, [texture]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime() + phase;
    if (!groupRef.current || !spriteRef.current) return;

    // Gentle yaw tracking toward camera so the 3D render always faces the viewer naturally
    const worldPos = new THREE.Vector3();
    groupRef.current.getWorldPosition(worldPos);
    const dx = camera.position.x - worldPos.x;
    const dz = camera.position.z - worldPos.z;
    const targetYaw = THREE.MathUtils.clamp(Math.atan2(dx, dz) * 0.45, -0.38, 0.38);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetYaw, Math.min(1, dt * 6));

    let posY = 0;
    let rotZ = 0;
    let sx = 1;
    let sy = 1;

    if (isEliminated) {
      posY = -0.06;
      sy = 0.94;
      sx = 0.96;
    } else if (animation === 'victory') {
      posY = Math.abs(Math.sin(t * 7.2)) * 0.46;
      rotZ = Math.sin(t * 5.0) * 0.07;
      const squash = Math.sin(t * 14.4) * 0.03;
      sy = 1 + squash;
      sx = 1 - squash * 0.7;
    } else if (animation === 'correct') {
      posY = Math.abs(Math.sin(t * 8.6)) * 0.36;
      rotZ = Math.sin(t * 8.6) * 0.06;
      sy = 1 + Math.abs(Math.sin(t * 8.6)) * 0.04;
      sx = 1 - Math.abs(Math.sin(t * 8.6)) * 0.025;
    } else if (animation === 'wave') {
      posY = Math.sin(t * 2.8) * 0.04;
      rotZ = Math.sin(t * 4.5) * 0.045;
      sy = 1 + Math.sin(t * 2.8) * 0.015;
    } else if (animation === 'thinking') {
      posY = Math.sin(t * 2.0) * 0.02;
      rotZ = 0.06 + Math.sin(t * 1.6) * 0.025;
      sy = 1 + Math.sin(t * 2.0) * 0.012;
    } else if (animation === 'typing') {
      posY = Math.abs(Math.sin(t * 10.0)) * 0.06;
      rotZ = Math.sin(t * 12.0) * 0.028;
      sy = 1 - Math.abs(Math.sin(t * 10.0)) * 0.02;
      sx = 1 + Math.abs(Math.sin(t * 10.0)) * 0.015;
    } else if (animation === 'wrong') {
      posY = -0.02;
      rotZ = Math.sin(t * 14.0) * 0.055;
      sy = 0.96;
    } else {
      // Gentle alive breathing squash-and-stretch
      const b = Math.sin(t * (isActive ? 2.8 : 2.1));
      posY = b * (isActive ? 0.025 : 0.015);
      sy = 1 + b * 0.016;
      sx = 1 - b * 0.01;
      rotZ = Math.sin(t * 1.3) * 0.015;
    }

    const lerpAmt = Math.min(1, dt * 10);
    spriteRef.current.position.y = THREE.MathUtils.lerp(spriteRef.current.position.y, height / 2 + posY, lerpAmt);
    spriteRef.current.rotation.z = THREE.MathUtils.lerp(spriteRef.current.rotation.z, rotZ, lerpAmt);
    spriteRef.current.scale.x = THREE.MathUtils.lerp(spriteRef.current.scale.x, sx, lerpAmt);
    spriteRef.current.scale.y = THREE.MathUtils.lerp(spriteRef.current.scale.y, sy, lerpAmt);

    if (thinkOrbRef.current) {
      thinkOrbRef.current.visible = animation === 'thinking';
      if (animation === 'thinking') {
        thinkOrbRef.current.position.y = 2.38 + Math.sin(t * 3.5) * 0.08;
        thinkOrbRef.current.rotation.y = t * 1.6;
      }
    }

    if (sparkleRingRef.current) {
      const celebrate = animation === 'correct' || animation === 'victory';
      sparkleRingRef.current.visible = celebrate;
      if (celebrate) {
        const s = 0.95 + Math.sin(t * 9.0) * 0.22;
        sparkleRingRef.current.scale.set(s, s, 1);
      }
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={spriteRef} position={[0, height / 2, 0]} castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={texture}
          transparent
          alphaTest={0.08}
          roughness={0.55}
          metalness={0.02}
          color={isEliminated ? '#94a3b8' : '#ffffff'}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Soft celebrating halo ring */}
      <mesh ref={sparkleRingRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.58, 0.78, 36]} />
        <meshBasicMaterial color="#fde047" transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>

      {/* Thinking glowing floating orb dots */}
      <group ref={thinkOrbRef} position={[0.52, 2.38, 0.12]} visible={false}>
        {[
          [-0.14, -0.18, 0.055],
          [0, -0.02, 0.085],
          [0.14, 0.14, 0.115],
        ].map(([x, y, r], i) => (
          <mesh key={i} position={[x, y, 0]}>
            <sphereGeometry args={[r, 12, 12]} />
            <meshStandardMaterial color="#fef08a" emissive={accentColor} emissiveIntensity={0.85} roughness={0.2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

const ProceduralContestantMesh: React.FC<{
  characterId: CharacterId;
  animation: ContestantAnimation;
  isActive: boolean;
  isEliminated: boolean;
}> = ({ characterId, animation, isActive, isEliminated }) => {
  const profile = CHARACTER_MAP[characterId];
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeLidRef = useRef<THREE.Mesh>(null);
  const rightEyeLidRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const blinkState = useRef({ nextBlink: 2.2 + Math.random() * 2.5, blinking: 0 });
  const phase = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime() + phase;
    if (!bodyRef.current || !headRef.current || !leftArmRef.current || !rightArmRef.current) return;

    let bodyY = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let lArmX = 0.08;
    let lArmZ = 0.25;
    let rArmX = 0.08;
    let rArmZ = -0.25;
    let mouthScaleY = 0.55;
    let mouthScaleX = 1.0;

    if (isEliminated) {
      bodyY = -0.05;
      headRotX = 0.25;
      lArmZ = 0.08;
      rArmZ = -0.08;
      mouthScaleY = 0.35;
      mouthScaleX = 0.7;
    } else if (animation === 'victory') {
      bodyY = Math.abs(Math.sin(t * 7.5)) * 0.42;
      bodyRotY = Math.sin(t * 3.0) * 0.35;
      lArmX = -2.4 + Math.sin(t * 10) * 0.25;
      rArmX = -2.4 - Math.sin(t * 10) * 0.25;
      lArmZ = 0.5;
      rArmZ = -0.5;
      headRotZ = Math.sin(t * 5) * 0.1;
      mouthScaleY = 1.35;
      mouthScaleX = 1.15;
    } else if (animation === 'correct') {
      bodyY = Math.abs(Math.sin(t * 9.0)) * 0.34;
      bodyRotZ = Math.sin(t * 9.0) * 0.08;
      lArmX = -2.35 + Math.sin(t * 12) * 0.2;
      rArmX = -2.35 - Math.sin(t * 12) * 0.2;
      lArmZ = 0.55;
      rArmZ = -0.55;
      headRotX = -0.1;
      mouthScaleY = 1.25;
      mouthScaleX = 1.2;
    } else if (animation === 'wave') {
      bodyY = Math.sin(t * 2.8) * 0.03;
      bodyRotZ = Math.sin(t * 2.8) * 0.03;
      rArmX = -2.2;
      rArmZ = -0.45 + Math.sin(t * 8.5) * 0.38;
      lArmZ = 0.32;
      headRotZ = 0.08;
      mouthScaleY = 0.85;
    } else if (animation === 'thinking') {
      bodyY = Math.sin(t * 2.2) * 0.02;
      headRotZ = 0.18 + Math.sin(t * 1.8) * 0.04;
      headRotX = -0.06;
      rArmX = -1.35;
      rArmZ = 0.35;
      lArmX = -0.4;
      lArmZ = 0.3;
      mouthScaleY = 0.45;
      mouthScaleX = 0.65;
    } else if (animation === 'typing') {
      bodyY = Math.sin(t * 6.0) * 0.025;
      headRotX = 0.12 + Math.sin(t * 8.0) * 0.03;
      lArmX = -0.95 + Math.sin(t * 14.0) * 0.25;
      rArmX = -0.95 - Math.sin(t * 14.0) * 0.25;
      lArmZ = 0.2;
      rArmZ = -0.2;
      mouthScaleY = 0.6;
    } else if (animation === 'wrong') {
      bodyY = -0.06;
      headRotY = Math.sin(t * 10.0) * 0.22;
      headRotX = 0.18;
      lArmZ = 0.1;
      rArmZ = -0.1;
      mouthScaleY = 0.4;
      mouthScaleX = 0.65;
    } else {
      bodyY = Math.sin(t * (isActive ? 3.2 : 2.1)) * (isActive ? 0.035 : 0.022);
      bodyRotZ = Math.sin(t * 1.5) * 0.022;
      headRotY = Math.sin(t * 0.9) * (isActive ? 0.14 : 0.08);
      headRotZ = Math.sin(t * 1.1) * 0.04;
      lArmZ = 0.26 + Math.sin(t * 2.1) * 0.04;
      rArmZ = -0.26 - Math.sin(t * 2.1) * 0.04;
      if (isActive) {
        rArmX = -0.35;
        mouthScaleY = 0.72;
      }
    }

    const lerpAmt = Math.min(1, dt * 10);
    bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, bodyY, lerpAmt);
    bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, bodyRotY, lerpAmt);
    bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, bodyRotZ, lerpAmt);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headRotX, lerpAmt);
    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headRotY, lerpAmt);
    headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, headRotZ, lerpAmt);
    leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lArmX, lerpAmt);
    leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lArmZ, lerpAmt);
    rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rArmX, lerpAmt);
    rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rArmZ, lerpAmt);

    if (mouthRef.current) {
      mouthRef.current.scale.y = THREE.MathUtils.lerp(mouthRef.current.scale.y, mouthScaleY, lerpAmt);
      mouthRef.current.scale.x = THREE.MathUtils.lerp(mouthRef.current.scale.x, mouthScaleX, lerpAmt);
    }

    blinkState.current.nextBlink -= dt;
    if (blinkState.current.nextBlink <= 0) {
      blinkState.current.blinking = 0.14;
      blinkState.current.nextBlink = 2.6 + Math.random() * 2.8;
    }
    let lidScale = 0.05;
    if (blinkState.current.blinking > 0) {
      blinkState.current.blinking -= dt;
      lidScale = 1.05;
    }
    if (leftEyeLidRef.current && rightEyeLidRef.current) {
      leftEyeLidRef.current.scale.y = lidScale;
      rightEyeLidRef.current.scale.y = lidScale;
    }
  });

  return (
    <group ref={bodyRef}>
      {[-0.14, 0.14].map((x, idx) => (
        <group key={idx} position={[x, 0.34, 0]}>
          <mesh castShadow receiveShadow>
            <capsuleGeometry args={[0.09, 0.24, 8, 12]} />
            <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.22, 0.07]} castShadow receiveShadow>
            <boxGeometry args={[0.2, 0.13, 0.32]} />
            <meshStandardMaterial color={profile.shoeColor} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.29, 0.07]} receiveShadow>
            <boxGeometry args={[0.21, 0.04, 0.34]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0.86, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.36, 0.68, 20]} />
        <meshStandardMaterial color={profile.primaryOutfit} roughness={0.42} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.18, 0]} castShadow>
        <torusGeometry args={[0.21, 0.048, 10, 24]} />
        <meshStandardMaterial color={profile.secondaryOutfit} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.88, 0.31]} scale={[0.9, 0.9, 0.4]}>
        <octahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color={profile.secondaryOutfit} emissive={profile.secondaryOutfit} emissiveIntensity={0.25} roughness={0.25} metalness={0.3} />
      </mesh>
      <group ref={leftArmRef} position={[0.34, 1.1, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.085, 0.28, 8, 12]} />
          <meshStandardMaterial color={profile.primaryOutfit} roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.4, 0]} castShadow>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color={profile.skin} roughness={0.45} />
        </mesh>
      </group>
      <group ref={rightArmRef} position={[-0.34, 1.1, 0]}>
        <mesh position={[0, -0.2, 0]} castShadow>
          <capsuleGeometry args={[0.085, 0.28, 8, 12]} />
          <meshStandardMaterial color={profile.primaryOutfit} roughness={0.42} />
        </mesh>
        <mesh position={[0, -0.4, 0]} castShadow>
          <sphereGeometry args={[0.09, 14, 14]} />
          <meshStandardMaterial color={profile.skin} roughness={0.45} />
        </mesh>
      </group>
      <group ref={headRef} position={[0, 1.56, 0]}>
        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.11, 0.12, 0.14, 12]} />
          <meshStandardMaterial color={profile.skin} roughness={0.48} />
        </mesh>
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[0.42, 28, 28]} />
          <meshStandardMaterial color={profile.skin} roughness={0.44} />
        </mesh>
        {[-0.4, 0.4].map((x, idx) => (
          <mesh key={idx} position={[x, -0.02, -0.02]} castShadow>
            <sphereGeometry args={[0.095, 14, 14]} />
            <meshStandardMaterial color={profile.skin} roughness={0.48} />
          </mesh>
        ))}
        {[-0.145, 0.145].map((x, idx) => (
          <group key={idx} position={[x, 0.03, 0.35]}>
            <mesh scale={[1, 1.15, 0.55]}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshStandardMaterial color="#ffffff" roughness={0.18} />
            </mesh>
            <mesh position={[0, -0.005, 0.038]} scale={[1, 1.12, 0.55]}>
              <sphereGeometry args={[0.062, 14, 14]} />
              <meshStandardMaterial color="#1a1625" roughness={0.08} metalness={0.15} />
            </mesh>
            <mesh position={[0.022, 0.028, 0.065]}>
              <sphereGeometry args={[0.02, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh ref={idx === 0 ? leftEyeLidRef : rightEyeLidRef} position={[0, 0.02, 0.05]} scale={[1.1, 0.05, 0.6]}>
              <sphereGeometry args={[0.095, 12, 12]} />
              <meshStandardMaterial color={profile.skin} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.135, 0.02]} rotation={[0, 0, idx === 0 ? 0.1 : -0.1]}>
              <capsuleGeometry args={[0.02, 0.085, 6, 8]} />
              <meshStandardMaterial color={profile.hair} roughness={0.7} />
            </mesh>
          </group>
        ))}
        <mesh ref={mouthRef} position={[0, -0.16, 0.37]} scale={[1, 0.55, 0.45]}>
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshStandardMaterial color="#831843" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.1, -0.05]} scale={[1.04, 0.96, 1.04]} castShadow>
          <sphereGeometry args={[0.415, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <meshStandardMaterial color={profile.hair} roughness={0.55} />
        </mesh>
        {profile.hairStyle === 'pigtails' &&
          [-0.45, 0.45].map((x, i) => (
            <mesh key={i} position={[x, 0.18, -0.08]} castShadow>
              <sphereGeometry args={[0.2, 16, 16]} />
              <meshStandardMaterial color={profile.hair} roughness={0.55} />
            </mesh>
          ))}
        {profile.hairStyle === 'spiky' &&
          [0, -0.18, 0.18].map((x, i) => (
            <mesh key={i} position={[x, 0.46, 0.08]} rotation={[-0.3, 0, -x]} castShadow>
              <coneGeometry args={[0.13, 0.28, 8]} />
              <meshStandardMaterial color={profile.hair} roughness={0.55} />
            </mesh>
          ))}
        {profile.hairStyle === 'braidedBuns' &&
          [-0.36, 0.36].map((x, i) => (
            <mesh key={i} position={[x, 0.36, -0.06]} castShadow>
              <sphereGeometry args={[0.185, 16, 16]} />
              <meshStandardMaterial color={profile.hair} roughness={0.58} />
            </mesh>
          ))}
      </group>
    </group>
  );
};

export const ContestantCharacter: React.FC<ContestantCharacterProps> = ({
  characterId,
  characterStyle = 'realistic',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animation = 'idle',
  isActive = false,
  isEliminated = false,
}) => {
  const profile = CHARACTER_MAP[characterId];
  const fallback = (
    <ProceduralContestantMesh
      characterId={characterId}
      animation={animation}
      isActive={isActive}
      isEliminated={isEliminated}
    />
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Soft contact shadow disc */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
      </mesh>

      {/* Active spotlight aura ring under contestant */}
      {isActive && !isEliminated && (
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.52, 0.66, 32]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.82} side={THREE.DoubleSide} />
        </mesh>
      )}

      {characterStyle === 'realistic' ? (
        <TextureErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <RealisticContestantSprite
              imageUrl={profile.image}
              accentColor={profile.badgeColor}
              animation={animation}
              isActive={isActive}
              isEliminated={isEliminated}
            />
          </Suspense>
        </TextureErrorBoundary>
      ) : (
        fallback
      )}
    </group>
  );
};
