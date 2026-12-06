import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Sparkles, Html } from '@react-three/drei';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import * as THREE from 'three';
import { SunlitGardenBackdrop } from './hero/SunlitGardenBackdrop';
import { CameraRig } from './hero/CameraRig';
import { PlantDetailsOverlay } from './hero/PlantDetailsOverlay';
import {
  HERO_POTS,
  PotSpec,
  SculptedPot,
  CurvedStem,
  RoseLeafBranch,
  RealisticRoseBloom,
  MonsteraLeaf,
  SnakeBlade,
  CornerFerns,
} from './hero/HeroPlantModels';

function FlowerPot({
  pot,
  selected,
  onSelect,
}: {
  pot: PotSpec;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const foliageRef = useRef<THREE.Group>(null);
  const potGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (foliageRef.current) {
      foliageRef.current.rotation.z = Math.sin(t * 1.1 + pot.position[0]) * 0.024;
      foliageRef.current.rotation.x = Math.cos(t * 0.85 + pot.position[0]) * 0.015;
    }
    if (potGroupRef.current) {
      const target = hovered || selected ? 0.91 : 0.85;
      potGroupRef.current.scale.lerp(new THREE.Vector3(target, target, target), 0.1);
    }
  });

  return (
    <group
      ref={potGroupRef}
      position={pot.position}
      scale={0.85}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(pot.id);
      }}
      onPointerOver={() => {
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {selected && (
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.76, 0.84, 36]} />
          <meshStandardMaterial color="#8CE063" emissive="#8CE063" emissiveIntensity={0.65} />
        </mesh>
      )}

      <mesh position={[0, -0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.14, 1.24]} />
        <meshStandardMaterial color="#7C8376" roughness={0.92} />
      </mesh>

      <SculptedPot variant={pot.variant} />

      <mesh position={[0, 0.56, 0]} receiveShadow>
        <cylinderGeometry args={[0.37, 0.37, 0.04, 24]} />
        <meshStandardMaterial color="#362216" roughness={0.95} />
      </mesh>

      <group ref={foliageRef} position={[0, 0.58, 0]}>
        {pot.variant === 'rose' && (
          <>
            <CurvedStem mid={[-0.03, 0.3, 0.02]} end={[0, 0.66, 0]} radius={0.015} />
            <CurvedStem mid={[-0.12, 0.25, 0.05]} end={[-0.22, 0.5, 0.1]} radius={0.013} />
            <CurvedStem mid={[0.13, 0.27, -0.03]} end={[0.24, 0.54, -0.06]} radius={0.013} />
            <CurvedStem mid={[0.04, 0.2, 0.1]} end={[0.08, 0.42, 0.18]} radius={0.012} />

            <RoseLeafBranch position={[-0.06, 0.24, 0.03]} rotation={[0.1, 2.2, 0]} scale={1.15} />
            <RoseLeafBranch position={[0.08, 0.28, 0.04]} rotation={[0.15, -0.9, 0]} scale={1.1} />
            <RoseLeafBranch position={[-0.14, 0.36, 0.08]} rotation={[0.1, 1.4, 0]} scale={1.05} />
            <RoseLeafBranch position={[0.16, 0.4, -0.03]} rotation={[0.1, -1.6, 0]} scale={1.05} />
            <RoseLeafBranch position={[0.02, 0.44, -0.05]} rotation={[0.05, 3.1, 0]} scale={1.0} />
            <RoseLeafBranch position={[0.06, 0.18, 0.12]} rotation={[0.2, 0.2, 0]} scale={1.1} />

            <RealisticRoseBloom position={[0, 0.68, 0]} scale={1.15} rotation={[0.12, 0, 0]} />
            <RealisticRoseBloom position={[-0.22, 0.52, 0.1]} scale={0.96} rotation={[0.25, 0.5, 0.2]} />
            <RealisticRoseBloom position={[0.24, 0.56, -0.06]} scale={0.98} rotation={[0.15, -0.4, -0.22]} />
            <RealisticRoseBloom position={[0.08, 0.44, 0.18]} scale={0.85} rotation={[0.35, 0.2, -0.1]} />
          </>
        )}

        {pot.variant === 'monstera' && (
          <>
            <CurvedStem mid={[-0.02, 0.38, 0.02]} end={[0, 0.76, 0.04]} radius={0.018} />
            <CurvedStem mid={[-0.16, 0.35, 0.08]} end={[-0.36, 0.64, 0.18]} radius={0.016} />
            <CurvedStem mid={[0.18, 0.36, -0.04]} end={[0.38, 0.66, -0.05]} radius={0.016} />
            <CurvedStem mid={[0.04, 0.26, 0.15]} end={[0.1, 0.44, 0.3]} radius={0.015} />
            <CurvedStem mid={[-0.1, 0.32, -0.14]} end={[-0.22, 0.58, -0.24]} radius={0.015} />

            <MonsteraLeaf position={[0, 0.76, 0.04]} rotation={[-0.78, 0.05, 0]} scale={0.95} color="#256236" />
            <MonsteraLeaf position={[-0.36, 0.64, 0.18]} rotation={[-0.68, 0.58, 0.18]} scale={0.85} color="#2F7542" />
            <MonsteraLeaf position={[0.38, 0.66, -0.05]} rotation={[-0.72, -0.58, -0.18]} scale={0.86} color="#2A6B3C" />
            <MonsteraLeaf position={[0.1, 0.44, 0.3]} rotation={[-0.95, -0.12, 0.06]} scale={0.74} color="#347D47" />
            <MonsteraLeaf position={[-0.22, 0.58, -0.24]} rotation={[-0.58, 2.55, 0.1]} scale={0.78} color="#225B32" />
          </>
        )}

        {pot.variant === 'snake' && (
          <>
            <SnakeBlade position={[0, 0, 0]} rotation={[0.02, 0.1, 0]} height={1.0} width={0.18} twist={1} />
            <SnakeBlade position={[-0.12, 0, 0.06]} rotation={[0.08, 0.45, 0.14]} height={0.88} width={0.16} twist={-1} />
            <SnakeBlade position={[0.13, 0, -0.05]} rotation={[-0.06, -0.4, -0.13]} height={0.92} width={0.16} twist={1} />
            <SnakeBlade position={[0.03, 0, 0.12]} rotation={[0.15, -0.2, -0.05]} height={0.76} width={0.15} twist={-1} />
            <SnakeBlade position={[-0.08, 0, -0.1]} rotation={[-0.12, 0.65, 0.1]} height={0.8} width={0.15} twist={1} />
            <SnakeBlade position={[0.18, 0, 0.08]} rotation={[0.1, -0.65, -0.18]} height={0.72} width={0.14} twist={-1} />
            <SnakeBlade position={[-0.18, 0, -0.02]} rotation={[0.03, 0.95, 0.18]} height={0.7} width={0.14} twist={1} />
          </>
        )}
      </group>

      <Html position={[0, pot.labelY, 0]} center>
        <button
          type="button"
          onClick={() => onSelect(pot.id)}
          className={`whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-heading font-bold text-center transition-all shadow-sm backdrop-blur-md ${
            selected
              ? 'border-[#165236] bg-[#0E2E1E] text-[#ECF7ED] shadow-glow scale-105'
              : 'border-[#165236]/25 bg-white/95 text-[#0E2E1E] hover:bg-[#A6DF74]'
          }`}
        >
          {pot.name}
        </button>
      </Html>
    </group>
  );
}

export const HeroGarden3D: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoomOffset, setZoomOffset] = useState(0);
  const activePot = HERO_POTS.find((p) => p.id === selectedId) || null;

  const handleSelectPot = (id: string | null) => {
    setSelectedId(id);
    setZoomOffset(0);
  };

  return (
    <div className="relative h-[460px] sm:h-[520px] lg:h-[580px] xl:h-[620px] w-full rounded-3xl overflow-hidden border border-emerald-700/20 dark:border-sage-green/20 bg-[#DDF2DB] shadow-glass">
      <Canvas
        shadows
        camera={{ position: [0, 1.85, 6.6], fov: 38 }}
        dpr={[1, 1.75]}
        onPointerMissed={() => handleSelectPot(null)}
      >
        <SunlitGardenBackdrop />
        <fog attach="fog" args={['#CBEAC6', 10, 22]} />

        <ambientLight intensity={0.85} />
        <directionalLight
          position={[4.5, 7.5, 5]}
          intensity={1.7}
          color="#FFF7DC"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3.5, 3, -2]} intensity={0.55} color="#B6E388" />

        <mesh position={[0, -0.7, 0.12]} receiveShadow>
          <cylinderGeometry args={[3.5, 3.7, 0.18, 48]} />
          <meshStandardMaterial color="#7FA07A" roughness={0.92} />
        </mesh>

        {HERO_POTS.map((pot) => (
          <FlowerPot
            key={pot.id}
            pot={pot}
            selected={selectedId === pot.id}
            onSelect={(id) => handleSelectPot(selectedId === id ? null : id)}
          />
        ))}

        <CornerFerns />
        <Sparkles count={28} scale={[6.5, 3.5, 4]} size={2.2} speed={0.28} opacity={0.75} color="#FFF4B8" />
        <ContactShadows position={[0, -0.6, 0]} opacity={0.35} scale={9} blur={2.4} />
        <Environment preset="park" />
        <CameraRig activePot={activePot} zoomOffset={zoomOffset} />
      </Canvas>

      <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-1.5 rounded-full bg-white/90 border border-emerald-700/20 p-1 shadow-sm backdrop-blur-md">
        <button
          type="button"
          onClick={() => setZoomOffset((z) => Math.max(z - 0.65, -1.5))}
          aria-label="Zoom in"
          title="Zoom in"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#0E2E1E] hover:bg-[#A6DF74] transition"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setZoomOffset((z) => Math.min(z + 0.65, 2.0))}
          aria-label="Zoom out"
          title="Zoom out"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#0E2E1E] hover:bg-[#A6DF74] transition"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleSelectPot(null)}
          aria-label="Reset camera view"
          title="Reset view"
          className="flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold text-[#0E2E1E] hover:bg-[#A6DF74] transition"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {!activePot && (
        <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
          <div className="rounded-full bg-white/90 border border-emerald-700/20 px-4 py-1.5 text-xs font-medium text-[#0E2E1E] backdrop-blur-md shadow-sm">
            Move mouse to look around &middot; Drag to orbit/pan &middot; Scroll or click any plant to zoom
          </div>
        </div>
      )}

      <PlantDetailsOverlay activePot={activePot} onClose={() => handleSelectPot(null)} />
    </div>
  );
};

export default HeroGarden3D;
