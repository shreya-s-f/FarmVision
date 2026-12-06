import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, Sky, Sparkles, Html } from '@react-three/drei';
import * as THREE from 'three';
import { Plant } from '../../types';

interface GardenScene3DProps {
  plants: Plant[];
  selectedId: string | null;
  onSelect: (plant: Plant) => void;
  wateringId: string | null;
  sunMode: 'morning' | 'noon' | 'sunset';
}

function WaterDroplets({ active }: { active: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const drops = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        x: Math.cos(i * 1.3) * 0.24,
        z: Math.sin(i * 1.3) * 0.24,
        offset: i * 0.14,
      })),
    []
  );

  useFrame((state) => {
    if (!active || !groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const y = 1.65 - ((t * 1.8 + drops[idx].offset) % 1.1);
      child.position.y = y;
    });
  });

  if (!active) return null;

  return (
    <group ref={groupRef}>
      {drops.map((d, i) => (
        <mesh key={i} position={[d.x, 1.4, d.z]}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial color="#67E8F9" emissive="#22D3EE" emissiveIntensity={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function PlantMesh({
  plant,
  selected,
  watering,
  onSelect,
}: {
  plant: Plant;
  selected: boolean;
  watering: boolean;
  onSelect: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const stageScale = useMemo(() => {
    switch (plant.growthStage) {
      case 'seedling':
        return 0.65;
      case 'vegetative':
        return 0.9;
      case 'budding':
        return 1.02;
      case 'flowering':
      case 'fruiting':
      case 'mature':
        return 1.15;
      default:
        return 1;
    }
  }, [plant.growthStage]);

  const foliageColor =
    plant.healthStatus === 'healthy'
      ? '#3F8F53'
      : plant.healthStatus === 'needs_attention'
      ? '#B49A3E'
      : '#9B4B3C';

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.5 + plant.position3D.x) * 0.04;
    const s = hovered || selected ? 1.08 : 1;
    groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
  });

  return (
    <group
      ref={groupRef}
      position={[plant.position3D.x, plant.position3D.y || 0, plant.position3D.z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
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
      {/* Health / Selection Ring */}
      {(selected || plant.healthStatus !== 'healthy') && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.56, 0.65, 32]} />
          <meshStandardMaterial
            color={
              selected
                ? '#B6E388'
                : plant.healthStatus === 'needs_attention'
                ? '#F59E0B'
                : '#EF4444'
            }
            emissive={
              selected
                ? '#B6E388'
                : plant.healthStatus === 'needs_attention'
                ? '#F59E0B'
                : '#EF4444'
            }
            emissiveIntensity={0.6}
          />
        </mesh>
      )}

      {/* Pot Geometry */}
      {plant.potType === 'planter_box' ? (
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 0.55, 0.72]} />
          <meshStandardMaterial color={plant.potColor || '#8E6244'} roughness={0.75} />
        </mesh>
      ) : (
        <>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.3, 0.64, 28]} />
            <meshStandardMaterial color={plant.potColor || '#B86B4B'} roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.47, 0.44, 0.08, 28]} />
            <meshStandardMaterial color={plant.potColor || '#B86B4B'} roughness={0.55} />
          </mesh>
        </>
      )}

      {/* Soil */}
      <mesh position={[0, 0.64, 0]} receiveShadow>
        <cylinderGeometry args={[0.38, 0.38, 0.05, 20]} />
        <meshStandardMaterial color="#3A2618" roughness={0.95} />
      </mesh>

      {/* Foliage */}
      <group position={[0, 0.66, 0]} scale={[stageScale, stageScale, stageScale]}>
        {plant.category === 'indoor' ? (
          <>
            {[0, 0.9, 1.8, 2.7, 3.6].map((ang, i) => (
              <mesh
                key={i}
                position={[Math.cos(ang) * 0.12, 0.42 + (i % 2) * 0.1, Math.sin(ang) * 0.12]}
                rotation={[0.14, ang, 0.12]}
                castShadow
              >
                <boxGeometry args={[0.12, 0.85, 0.03]} />
                <meshStandardMaterial color={i % 2 === 0 ? foliageColor : '#5CA972'} roughness={0.5} />
              </mesh>
            ))}
          </>
        ) : (
          <>
            <mesh position={[0, 0.35, 0]} castShadow>
              <cylinderGeometry args={[0.03, 0.05, 0.65, 10]} />
              <meshStandardMaterial color="#2D5A36" />
            </mesh>
            {[
              [0, 0.55, 0, 0.32],
              [-0.2, 0.44, 0.12, 0.22],
              [0.2, 0.46, -0.1, 0.23],
            ].map(([x, y, z, r], i) => (
              <mesh key={i} position={[x, y, z]} castShadow>
                <dodecahedronGeometry args={[r, 1]} />
                <meshStandardMaterial color={foliageColor} roughness={0.6} />
              </mesh>
            ))}
            {plant.category === 'flowers' && (
              <>
                <mesh position={[0.05, 0.86, 0.04]} castShadow>
                  <dodecahedronGeometry args={[0.15, 1]} />
                  <meshStandardMaterial color="#F06277" roughness={0.4} />
                </mesh>
                <mesh position={[-0.16, 0.68, 0.12]} castShadow>
                  <dodecahedronGeometry args={[0.1, 1]} />
                  <meshStandardMaterial color="#F7B267" roughness={0.4} />
                </mesh>
              </>
            )}
          </>
        )}
      </group>

      <WaterDroplets active={watering} />

      {selected && (
        <Html position={[0, 1.85, 0]} center distanceFactor={7}>
          <div className="pointer-events-none whitespace-nowrap rounded-xl border border-lime-accent/40 bg-deep-green/90 px-3 py-1.5 text-center shadow-glow">
            <p className="font-heading text-xs font-bold text-cream">{plant.name}</p>
            <p className="text-[10px] text-lime-accent capitalize">
              {plant.growthStage} &middot; {plant.healthStatus.replace('_', ' ')}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

export const GardenScene3D: React.FC<GardenScene3DProps> = ({
  plants,
  selectedId,
  onSelect,
  wateringId,
  sunMode,
}) => {
  const sunConfig = {
    morning: { pos: [6, 5, 4] as [number, number, number], intensity: 1.4, color: '#FFE5B4' },
    noon: { pos: [2, 10, 3] as [number, number, number], intensity: 1.8, color: '#FFFFFF' },
    sunset: { pos: [-7, 3, -2] as [number, number, number], intensity: 1.2, color: '#FF9E6D' },
  }[sunMode];

  return (
    <Canvas shadows camera={{ position: [0, 4.2, 6.8], fov: 44 }} dpr={[1, 1.75]}>
      <Sky sunPosition={sunConfig.pos} turbidity={4} rayleigh={sunMode === 'sunset' ? 2.8 : 1.1} />
      <ambientLight intensity={0.55} />
      <directionalLight
        position={sunConfig.pos}
        intensity={sunConfig.intensity}
        color={sunConfig.color}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Garden Patio Deck */}
      <mesh position={[0, -0.06, 0]} receiveShadow>
        <boxGeometry args={[10, 0.12, 8]} />
        <meshStandardMaterial color="#1F3B2C" roughness={0.85} />
      </mesh>
      <gridHelper args={[10, 10, '#A8C3A0', '#244A38']} position={[0, 0.01, 0]} />

      {plants.map((plant) => (
        <PlantMesh
          key={plant._id}
          plant={plant}
          selected={selectedId === plant._id}
          watering={wateringId === plant._id}
          onSelect={() => onSelect(plant)}
        />
      ))}

      <Sparkles count={28} scale={8} size={2} speed={0.25} color="#B6E388" />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.4} scale={12} blur={2} />
      <Environment preset="park" />
      <OrbitControls enableDamping dampingFactor={0.07} maxPolarAngle={Math.PI / 2.05} />
    </Canvas>
  );
};

export default GardenScene3D;
