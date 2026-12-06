import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Float, OrbitControls, Sparkles, Html } from '@react-three/drei';
import * as THREE from 'three';

interface PotSpec {
  id: string;
  name: string;
  species: string;
  position: [number, number, number];
  potColor: string;
  variant: 'rose' | 'snake' | 'tulsi';
  healthNote: string;
}

const HERO_POTS: PotSpec[] = [
  {
    id: 'rose',
    name: 'Heritage Crimson Rose',
    species: 'Rosa damascena',
    position: [-1.45, -0.35, 0.35],
    potColor: '#B86B4B',
    variant: 'rose',
    healthNote: 'Healthy • Morning Sun',
  },
  {
    id: 'tulsi',
    name: 'Sacred Tulsi Bush',
    species: 'Ocimum tenuiflorum',
    position: [0, -0.25, -0.2],
    potColor: '#D8D4C5',
    variant: 'tulsi',
    healthNote: 'Thriving • Water in 18h',
  },
  {
    id: 'snake',
    name: 'Emerald Snake Plant',
    species: 'Dracaena trifasciata',
    position: [1.45, -0.38, 0.3],
    potColor: '#244A38',
    variant: 'snake',
    healthNote: 'Optimal • Low Water',
  },
];

function FlowerPot({
  pot,
  selected,
  onSelect,
}: {
  pot: PotSpec;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.4 + pot.position[0]) * 0.06;
    const targetScale = hovered || selected ? 1.08 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
  });

  return (
    <group
      ref={groupRef}
      position={pot.position}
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
      {/* Terracotta / Ceramic Pot Body */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.34, 0.7, 32]} />
        <meshStandardMaterial color={pot.potColor} roughness={0.65} metalness={0.05} />
      </mesh>
      {/* Pot Rim */}
      <mesh position={[0, 0.71, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.53, 0.5, 0.1, 32]} />
        <meshStandardMaterial color={pot.potColor} roughness={0.55} />
      </mesh>
      {/* Rich Soil */}
      <mesh position={[0, 0.72, 0]} receiveShadow>
        <cylinderGeometry args={[0.45, 0.45, 0.05, 24]} />
        <meshStandardMaterial color="#3B281B" roughness={0.95} />
      </mesh>

      {/* Plant Foliage by Variant */}
      {pot.variant === 'rose' && (
        <group position={[0, 0.75, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 0.9, 10]} />
            <meshStandardMaterial color="#2D5A36" roughness={0.7} />
          </mesh>
          {[
            [-0.22, 0.45, 0.08, 0.5],
            [0.24, 0.58, -0.06, -0.55],
            [0.05, 0.35, 0.22, 0.3],
          ].map(([x, y, z, rot], idx) => (
            <mesh key={idx} position={[x, y, z]} rotation={[0.3, idx * 1.4, rot]} castShadow>
              <sphereGeometry args={[0.16, 12, 10]} />
              <meshStandardMaterial color="#3B7A47" roughness={0.6} />
            </mesh>
          ))}
          {/* Rose Bloom */}
          <group position={[0, 0.94, 0]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.2, 1]} />
              <meshStandardMaterial color="#E05368" roughness={0.45} />
            </mesh>
            <mesh position={[0.06, 0.08, 0.04]} castShadow>
              <dodecahedronGeometry args={[0.13, 1]} />
              <meshStandardMaterial color="#F47A8D" roughness={0.4} />
            </mesh>
          </group>
        </group>
      )}

      {pot.variant === 'tulsi' && (
        <group position={[0, 0.74, 0]}>
          {[
            [0, 0.5, 0, 0.34, '#3A7D44'],
            [-0.22, 0.42, 0.14, 0.24, '#509E56'],
            [0.24, 0.44, -0.1, 0.25, '#4A934E'],
            [0.06, 0.72, 0.06, 0.26, '#74BE65'],
            [-0.12, 0.65, -0.15, 0.22, '#62AF58'],
          ].map(([x, y, z, r, c], idx) => (
            <mesh key={idx} position={[x as number, y as number, z as number]} castShadow>
              <dodecahedronGeometry args={[r as number, 1]} />
              <meshStandardMaterial color={c as string} roughness={0.65} />
            </mesh>
          ))}
          {/* Tiny lime flower spikes */}
          <mesh position={[0, 0.96, 0]} castShadow>
            <coneGeometry args={[0.06, 0.25, 10]} />
            <meshStandardMaterial color="#B6E388" roughness={0.5} />
          </mesh>
        </group>
      )}

      {pot.variant === 'snake' && (
        <group position={[0, 0.74, 0]}>
          {[
            [0, 0.58, 0, 0, 0, 1.15, '#2E6F4E'],
            [-0.16, 0.48, 0.08, 0.12, 0.2, 0.95, '#3E8E63'],
            [0.16, 0.52, -0.06, -0.1, -0.18, 1.02, '#4FA875'],
            [0.04, 0.44, 0.16, 0.18, -0.08, 0.85, '#B6E388'],
            [-0.08, 0.45, -0.15, -0.15, 0.12, 0.88, '#286043'],
          ].map(([x, y, z, rx, rz, h, c], idx) => (
            <mesh
              key={idx}
              position={[x as number, y as number, z as number]}
              rotation={[rx as number, idx * 0.6, rz as number]}
              castShadow
            >
              <boxGeometry args={[0.14, h as number, 0.035]} />
              <meshStandardMaterial color={c as string} roughness={0.5} />
            </mesh>
          ))}
        </group>
      )}

      {selected && (
        <Html position={[0, 1.95, 0]} center distanceFactor={6}>
          <div className="pointer-events-none whitespace-nowrap rounded-xl border border-lime-accent/40 bg-deep-green/90 px-3 py-1.5 text-center shadow-glow backdrop-blur-md">
            <p className="font-heading text-xs font-bold text-cream">{pot.name}</p>
            <p className="text-[10px] text-lime-accent">{pot.healthNote}</p>
          </div>
        </Html>
      )}
    </group>
  );
}

function FloatingBotanicalMotes() {
  const meshRef = useRef<THREE.Group>(null);
  const leaves = useMemo(
    () =>
      Array.from({ length: 12 }).map((_, i) => ({
        pos: [
          Math.cos(i * 0.9) * (2.1 + (i % 3) * 0.4),
          0.4 + (i % 4) * 0.45,
          Math.sin(i * 0.9) * 1.4,
        ] as [number, number, number],
        rot: [i * 0.4, i * 0.7, 0] as [number, number, number],
        scale: 0.08 + (i % 3) * 0.03,
      })),
    []
  );

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.getElapsedTime() * 0.08;
  });

  return (
    <group ref={meshRef}>
      {leaves.map((leaf, i) => (
        <Float key={i} speed={1.5} rotationIntensity={0.8} floatIntensity={0.6}>
          <mesh position={leaf.pos} rotation={leaf.rot} scale={leaf.scale}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#B6E388' : '#A8C3A0'}
              roughness={0.35}
              transparent
              opacity={0.8}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export const HeroGarden3D: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('tulsi');

  return (
    <div className="relative h-[460px] sm:h-[540px] lg:h-[calc(100vh-8.5rem)] min-h-[460px] w-full rounded-3xl overflow-hidden border border-forest-green/15 dark:border-sage-green/20 bg-gradient-to-b from-forest-green/20 via-sage-green/10 to-deep-green/40 dark:from-forest-green/45 dark:via-dark-card/75 dark:to-deep-green shadow-glass">
      <Canvas shadows camera={{ position: [0, 2.0, 4.9], fov: 42 }} dpr={[1, 1.75]}>
        <ambientLight intensity={0.65} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.5}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <pointLight position={[-3, 3, -2]} intensity={0.5} color="#B6E388" />

        {/* Wooden Balcony Deck Base */}
        <mesh position={[0, -0.46, 0.1]} receiveShadow>
          <cylinderGeometry args={[2.65, 2.8, 0.16, 48]} />
          <meshStandardMaterial color="#1B3B2B" roughness={0.8} metalness={0.08} />
        </mesh>

        <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.12}>
          <group>
            {HERO_POTS.map((pot) => (
              <FlowerPot
                key={pot.id}
                pot={pot}
                selected={selectedId === pot.id}
                onSelect={setSelectedId}
              />
            ))}
          </group>
        </Float>

        <FloatingBotanicalMotes />
        <Sparkles count={36} scale={5} size={2.2} speed={0.35} color="#B6E388" />
        <ContactShadows position={[0, -0.37, 0]} opacity={0.45} scale={7} blur={2.4} />
        <Environment preset="park" />
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2.1}
          autoRotate
          autoRotateSpeed={0.65}
        />
      </Canvas>

      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
        <div className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-medium text-deep-green dark:text-cream">
          Interactive 3D Scene &middot; Click any pot or drag to orbit
        </div>
        <div className="hidden sm:block rounded-full bg-deep-green/80 px-3 py-1.5 text-[11px] font-medium text-lime-accent border border-lime-accent/30">
          Live WebGL Garden
        </div>
      </div>
    </div>
  );
};

export default HeroGarden3D;
