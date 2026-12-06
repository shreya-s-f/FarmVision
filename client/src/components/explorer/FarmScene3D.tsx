import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, OrbitControls, Sky, Html } from '@react-three/drei';
import * as THREE from 'three';
import { CropZone } from '../../types';

interface FarmScene3DProps {
  zones: CropZone[];
  selectedId: string | null;
  onSelect: (zone: CropZone) => void;
  sunMode: 'morning' | 'noon' | 'sunset';
}

function CropZoneMesh({
  zone,
  selected,
  onSelect,
}: {
  zone: CropZone;
  selected: boolean;
  onSelect: () => void;
}) {
  const beaconRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const stageHeight = {
    sowing: 0.12,
    germination: 0.25,
    vegetative: 0.55,
    flowering: 0.72,
    fruiting: 0.85,
    harvest_ready: 0.95,
  }[zone.growthStage] || 0.5;

  const cropColor =
    zone.healthStatus === 'healthy'
      ? '#499F5D'
      : zone.healthStatus === 'needs_attention'
      ? '#D99B26'
      : '#C94A4A';

  useFrame((state) => {
    if (beaconRef.current && zone.healthStatus !== 'healthy') {
      beaconRef.current.position.y = 1.35 + Math.sin(state.clock.getElapsedTime() * 3.5) * 0.12;
    }
  });

  return (
    <group
      position={[zone.position3D?.x || 0, 0, zone.position3D?.z || 0]}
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
      {/* Raised Soil Plot */}
      <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
        <boxGeometry args={[2.2, 0.2, 1.9]} />
        <meshStandardMaterial
          color={selected || hovered ? '#5A3E28' : '#432D1C'}
          roughness={0.9}
        />
      </mesh>

      {/* Border Frame */}
      {selected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.45, 1.56, 4]} />
          <meshStandardMaterial color="#B6E388" emissive="#B6E388" emissiveIntensity={0.6} />
        </mesh>
      )}

      {/* Crop Rows */}
      {[-0.6, 0, 0.6].map((rx, rowIdx) =>
        [-0.5, 0, 0.5].map((rz, colIdx) => (
          <mesh
            key={`${rowIdx}-${colIdx}`}
            position={[rx, 0.2 + stageHeight / 2, rz]}
            castShadow
          >
            <coneGeometry args={[0.22, stageHeight, 7]} />
            <meshStandardMaterial color={cropColor} roughness={0.65} />
          </mesh>
        ))
      )}

      {/* Attention Beacon */}
      {zone.healthStatus !== 'healthy' && (
        <mesh ref={beaconRef} position={[0, 1.35, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial
            color={zone.healthStatus === 'critical' ? '#EF4444' : '#F59E0B'}
            emissive={zone.healthStatus === 'critical' ? '#EF4444' : '#F59E0B'}
            emissiveIntensity={0.9}
          />
        </mesh>
      )}

      {selected && (
        <Html position={[0, 1.75, 0]} center distanceFactor={8}>
          <div className="pointer-events-none whitespace-nowrap rounded-xl border border-lime-accent/40 bg-deep-green/90 px-3 py-1.5 text-center shadow-glow">
            <p className="font-heading text-xs font-bold text-cream">
              {zone.zoneName} &middot; {zone.cropName}
            </p>
            <p className="text-[10px] text-lime-accent capitalize">
              {zone.growthStage.replace('_', ' ')} &middot; {zone.healthStatus.replace('_', ' ')}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}

export const FarmScene3D: React.FC<FarmScene3DProps> = ({
  zones,
  selectedId,
  onSelect,
  sunMode,
}) => {
  const sunPos: [number, number, number] =
    sunMode === 'morning' ? [8, 6, 4] : sunMode === 'noon' ? [2, 12, 2] : [-8, 3, -3];

  return (
    <Canvas shadows camera={{ position: [0, 5.8, 8.2], fov: 45 }} dpr={[1, 1.75]}>
      <Sky sunPosition={sunPos} />
      <ambientLight intensity={0.6} />
      <directionalLight position={sunPos} intensity={1.6} castShadow />

      {/* Agricultural Terrain */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[18, 0.1, 16]} />
        <meshStandardMaterial color="#1A3A27" roughness={0.95} />
      </mesh>
      <gridHelper args={[16, 16, '#A8C3A0', '#244A38']} position={[0, 0.01, 0]} />

      {zones.map((zone) => (
        <CropZoneMesh
          key={zone._id}
          zone={zone}
          selected={selectedId === zone._id}
          onSelect={() => onSelect(zone)}
        />
      ))}

      <Environment preset="park" />
      <OrbitControls enableDamping dampingFactor={0.07} maxPolarAngle={Math.PI / 2.05} />
    </Canvas>
  );
};

export default FarmScene3D;
