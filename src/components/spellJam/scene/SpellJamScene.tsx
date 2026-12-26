import React, { Component, ErrorInfo, ReactNode, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import {
  CharacterId,
  CharacterStyle,
  ContestantAnimation,
  GameMode,
  JumbotronState,
  PlayerSlot,
  Screen,
} from '../types/game';
import { CHARACTER_MAP } from '../data/characters';
import { ContestantCharacter } from './characters/ContestantCharacter';
import { HostCharacter } from './characters/HostCharacter';
import { BuzzbyMascot } from './characters/BuzzbyMascot';
import { StarlightStudioVenue } from './venues/StarlightStudioVenue';
import { AuditoriumVenue } from './venues/AuditoriumVenue';
import { TreehouseVenue } from './venues/TreehouseVenue';
import { StageEffects } from './effects/StageEffects';
import { CameraRig } from './CameraRig';
import { createPodiumScreenTexture } from './textures';

interface PodiumProps {
  position: [number, number, number];
  name: string;
  scoreLabel: string;
  isActive: boolean;
  eliminated?: boolean;
  accentColor: string;
  style?: 'futuristic' | 'wood';
}

const Podium: React.FC<PodiumProps> = ({
  position,
  name,
  scoreLabel,
  isActive,
  eliminated = false,
  accentColor,
  style = 'futuristic',
}) => {
  const screenTex = useMemo(
    () => createPodiumScreenTexture(name, scoreLabel, isActive, accentColor, eliminated),
    [name, scoreLabel, isActive, accentColor, eliminated]
  );

  useEffect(() => () => screenTex.dispose(), [screenTex]);

  return (
    <group position={position}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.84, 0.66]} />
        <meshStandardMaterial
          color={style === 'wood' ? '#5c2d16' : '#1e293b'}
          metalness={style === 'wood' ? 0.12 : 0.55}
          roughness={style === 'wood' ? 0.45 : 0.3}
        />
      </mesh>
      <mesh position={[0, 0.87, 0.04]} rotation={[0.16, 0, 0]} castShadow>
        <boxGeometry args={[1.18, 0.075, 0.78]} />
        <meshStandardMaterial
          color={isActive ? '#fde047' : style === 'wood' ? '#92400e' : '#334155'}
          metalness={style === 'wood' ? 0.4 : 0.65}
          roughness={0.28}
        />
      </mesh>
      <mesh position={[0, 0.46, 0.345]}>
        <planeGeometry args={[0.92, 0.46]} />
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0.85, 0.36]}>
        <boxGeometry args={[1.02, 0.055, 0.055]} />
        <meshStandardMaterial
          color={isActive ? '#fde047' : accentColor}
          emissive={isActive ? '#fbbf24' : accentColor}
          emissiveIntensity={isActive ? 1.8 : 0.5}
        />
      </mesh>
    </group>
  );
};

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<{ children: ReactNode }, WebGLErrorBoundaryState> {
  state: WebGLErrorBoundaryState = { hasError: false };
  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn('WebGL Scene fallback:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle at 50% 35%, #312e81, #0f172a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fde047',
            fontFamily: 'var(--sj-font-display)',
            fontSize: '1.3rem',
          }}
        >
          ✨ Spell-Jam 3D Stage Ready (2D fallback mode)
        </div>
      );
    }
    return this.props.children;
  }
}

export interface SpellJamSceneProps {
  screen: Screen;
  mode: GameMode;
  selectedCharacter: CharacterId;
  characterStyle: CharacterStyle;
  players: PlayerSlot[];
  activePlayerIndex: number;
  contestantAnims: Record<string, ContestantAnimation>;
  hostSpeaking: boolean;
  celebrating: boolean;
  confettiKey: number;
  jumbotron: JumbotronState;
  reducedMotion: boolean;
}

export const SpellJamScene: React.FC<SpellJamSceneProps> = ({
  screen,
  mode,
  selectedCharacter,
  characterStyle,
  players,
  activePlayerIndex,
  contestantAnims,
  hostSpeaking,
  celebrating,
  confettiKey,
  jumbotron,
  reducedMotion,
}) => {
  const activeVenue: GameMode = screen === 'title' || screen === 'character-select' ? 'gameshow' : mode;
  const podiumPositions: Array<[number, number, number]> = [
    [-2.4, 0, 0.35],
    [0, 0, 0.55],
    [2.4, 0, 0.35],
  ];

  const renderLights = () => {
    if (activeVenue === 'practice') {
      return (
        <>
          <hemisphereLight args={['#e0f2fe', '#22c55e', 1.35]} />
          <directionalLight
            position={[7, 11, 8]}
            intensity={2.1}
            color="#fff7ed"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-8}
            shadow-camera-right={8}
            shadow-camera-top={8}
            shadow-camera-bottom={-4}
          />
          <directionalLight position={[-6, 5, -4]} intensity={0.65} color="#bae6fd" />
        </>
      );
    }
    if (activeVenue === 'competition') {
      return (
        <>
          <hemisphereLight args={['#fef3c7', '#4c0519', 1.05]} />
          <directionalLight
            position={[5, 10, 8]}
            intensity={1.95}
            color="#ffedd5"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight position={[4.1, 3.0, -1.2]} intensity={3.2} distance={8} color="#fde047" />
          <pointLight position={[-4.5, 4.0, 1.5]} intensity={2.0} distance={10} color="#fb7185" />
        </>
      );
    }
    return (
      <>
        <hemisphereLight args={['#a5b4fc', '#1e1b4b', 1.1]} />
        <directionalLight
          position={[4, 10, 8]}
          intensity={1.95}
          color="#fff7ed"
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <pointLight position={[-5, 4.5, 2]} intensity={2.6} distance={12} color="#38bdf8" />
        <pointLight position={[5, 4.5, 2]} intensity={2.6} distance={12} color="#f472b6" />
        <pointLight position={[0, 4.2, -1]} intensity={2.0} distance={10} color="#fde047" />
      </>
    );
  };

  const renderStageActors = () => {
    if (screen === 'character-select') {
      return (
        <group>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[1.45, 1.65, 0.12, 36]} />
            <meshStandardMaterial color="#1e1b4b" metalness={0.55} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.46, 0.055, 10, 48]} />
            <meshStandardMaterial color="#fde047" emissive="#fbbf24" emissiveIntensity={1.6} />
          </mesh>
          <ContestantCharacter
            characterId={selectedCharacter}
            characterStyle={characterStyle}
            position={[0, 0.1, 0]}
            scale={1.12}
            animation="wave"
            isActive
          />
          <BuzzbyMascot center={[1.45, 2.35, 0.35]} reducedMotion={reducedMotion} characterStyle={characterStyle} />
        </group>
      );
    }

    if (screen === 'title') {
      return (
        <group>
          <HostCharacter
            characterStyle={characterStyle}
            position={[-2.85, 0, -0.35]}
            rotation={[0, 0.3, 0]}
            scale={0.95}
            isSpeaking={hostSpeaking}
          />
          <ContestantCharacter
            characterId={selectedCharacter}
            characterStyle={characterStyle}
            position={[0.25, 0, 1.0]}
            animation="wave"
            isActive
            scale={1.04}
          />
          <ContestantCharacter
            characterId={selectedCharacter === 'leo' ? 'maya' : 'leo'}
            characterStyle={characterStyle}
            position={[-1.35, 0, 0.55]}
            rotation={[0, 0.2, 0]}
            animation="idle"
            scale={0.94}
          />
          <ContestantCharacter
            characterId={selectedCharacter === 'zara' ? 'finn' : 'zara'}
            characterStyle={characterStyle}
            position={[1.95, 0, 0.55]}
            rotation={[0, -0.22, 0]}
            animation="idle"
            scale={0.94}
          />
          <BuzzbyMascot center={[2.25, 2.95, 0.25]} reducedMotion={reducedMotion} characterStyle={characterStyle} />
        </group>
      );
    }

    if (activeVenue === 'competition') {
      return (
        <group>
          <HostCharacter
            characterStyle={characterStyle}
            position={[-3.8, 0, -1.25]}
            rotation={[0, 0.45, 0]}
            scale={0.94}
            isSpeaking={hostSpeaking}
            isCelebrating={celebrating}
          />
          {players.slice(0, 3).map((p, i) => {
            const pos = podiumPositions[i];
            const isActive = i === activePlayerIndex;
            const profile = CHARACTER_MAP[p.characterId];
            return (
              <group key={p.id}>
                <ContestantCharacter
                  characterId={p.characterId}
                  characterStyle={characterStyle}
                  position={[pos[0], 0, pos[2] - 0.52]}
                  rotation={[0, i === 0 ? 0.2 : i === 2 ? -0.2 : 0, 0]}
                  animation={contestantAnims[p.id] || 'idle'}
                  isActive={isActive}
                  isEliminated={p.eliminated}
                  scale={0.96}
                />
                <Podium
                  position={[pos[0], 0, pos[2] + 0.16]}
                  name={p.name}
                  scoreLabel={`⭐ ${p.score}`}
                  isActive={isActive}
                  eliminated={p.eliminated}
                  accentColor={profile.badgeColor}
                  style="wood"
                />
              </group>
            );
          })}
          <BuzzbyMascot
            center={[3.25, 3.65, 0.15]}
            isExcited={celebrating}
            reducedMotion={reducedMotion}
            characterStyle={characterStyle}
          />
        </group>
      );
    }

    const activePlayer = players[0];
    const profile = CHARACTER_MAP[activePlayer?.characterId || selectedCharacter];
    return (
      <group>
        <HostCharacter
          characterStyle={characterStyle}
          position={[-1.85, 0, -0.55]}
          rotation={[0, 0.3, 0]}
          scale={0.98}
          isSpeaking={hostSpeaking}
          isCelebrating={celebrating}
        />
        <ContestantCharacter
          characterId={activePlayer?.characterId || selectedCharacter}
          characterStyle={characterStyle}
          position={[0.75, 0, 0.3]}
          rotation={[0, -0.15, 0]}
          scale={1.04}
          animation={contestantAnims[activePlayer?.id || 'p1'] || 'idle'}
          isActive
        />
        {activeVenue === 'gameshow' && (
          <Podium
            position={[0.75, 0, 0.96]}
            name={activePlayer?.name || profile.name}
            scoreLabel={jumbotron.prizeLabel || `⭐ ${activePlayer?.score || 0}`}
            isActive
            accentColor={profile.badgeColor}
            style="futuristic"
          />
        )}
        <BuzzbyMascot
          center={[2.65, 2.55, 0.25]}
          isExcited={celebrating}
          reducedMotion={reducedMotion}
          characterStyle={characterStyle}
        />
      </group>
    );
  };

  return (
    <WebGLErrorBoundary>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 3.05, 8.6], fov: 44, near: 0.1, far: 80 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={1.4} position={[0, 8, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[14, 6, 1]} color="#ffffff" />
          <Lightformer form="circle" intensity={1.2} position={[-8, 5, 4]} scale={5} color="#7dd3fc" />
          <Lightformer form="circle" intensity={1.0} position={[8, 5, 4]} scale={5} color="#fde047" />
        </Environment>

        {renderLights()}

        {activeVenue === 'practice' && (
          <TreehouseVenue jumbotron={jumbotron} reducedMotion={reducedMotion} />
        )}
        {activeVenue === 'competition' && (
          <AuditoriumVenue jumbotron={jumbotron} reducedMotion={reducedMotion} />
        )}
        {activeVenue === 'gameshow' && (
          <StarlightStudioVenue
            jumbotron={jumbotron}
            reducedMotion={reducedMotion}
            celebrating={celebrating}
          />
        )}

        {renderStageActors()}
        <StageEffects active={celebrating} burstKey={confettiKey} reducedMotion={reducedMotion} />
        <CameraRig screen={screen} mode={mode} celebrating={celebrating} reducedMotion={reducedMotion} />
      </Canvas>
    </WebGLErrorBoundary>
  );
};
