import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface PotSpec {
  id: string;
  name: string;
  species: string;
  category: string;
  potType: string;
  healthStatus: string;
  growthStage: string;
  heightCm: number;
  sunlight: string;
  watering: string;
  fertilizer: string;
  aiNote: string;
  position: [number, number, number];
  variant: 'rose' | 'monstera' | 'snake';
  labelY: number;
}

export const HERO_POTS: PotSpec[] = [
  {
    id: 'rose',
    name: 'Crimson Rose',
    species: 'Rosa gallica',
    category: 'Flowers · Balcony',
    potType: 'Terracotta Pot',
    healthStatus: 'Healthy (96%)',
    growthStage: 'Flowering',
    heightCm: 44,
    sunlight: 'Morning Direct Sun (4–6 hrs)',
    watering: 'Every 2 days • Next in 14h',
    fertilizer: 'Organic Rose Compost • 12d',
    aiNote: 'AI Scan: Vibrant petals, zero mildew spots',
    position: [-1.72, -0.52, 0.25],
    variant: 'rose',
    labelY: 1.48,
  },
  {
    id: 'monstera',
    name: 'Monstera Deliciosa',
    species: 'Swiss Cheese Plant',
    category: 'Indoor · Living Space',
    potType: 'Sage Ceramic Pot',
    healthStatus: 'Thriving (98%)',
    growthStage: 'Mature Foliage',
    heightCm: 68,
    sunlight: 'Bright Filtered Light',
    watering: 'Every 5 days • Next in 18h',
    fertilizer: 'Balanced Liquid NPK • 9d',
    aiNote: 'AI Scan: Crisp fenestrations, healthy turgor',
    position: [0, -0.36, -0.25],
    variant: 'monstera',
    labelY: 1.66,
  },
  {
    id: 'snake',
    name: 'Snake Plant',
    species: 'Dracaena trifasciata',
    category: 'Indoor · Air Purifier',
    potType: 'Stone Ceramic Pot',
    healthStatus: 'Optimal (99%)',
    growthStage: 'Vegetative',
    heightCm: 54,
    sunlight: 'Indirect Light Tolerant',
    watering: 'Every 10 days • Next in 6d',
    fertilizer: 'Light Succulent Feed • 24d',
    aiNote: 'AI Scan: Strong variegated leaf borders',
    position: [1.72, -0.52, 0.25],
    variant: 'snake',
    labelY: 1.52,
  },
];

function useRosePetalGeometry() {
  return useMemo(() => {
    const geom = new THREE.PlaneGeometry(0.11, 0.13, 8, 8);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const nx = x / 0.055;
      const ny = (y + 0.065) / 0.13;
      const taper = Math.sin(ny * Math.PI * 0.85);
      pos.setX(i, x * (0.45 + 0.75 * taper));
      const cup = (1 - nx * nx) * 0.028 * Math.sin(ny * Math.PI);
      const curl = ny > 0.7 ? -Math.pow(ny - 0.7, 2) * 0.18 : 0;
      pos.setZ(i, cup + curl);
    }
    geom.computeVertexNormals();
    return geom;
  }, []);
}

function usePointedLeafGeometry() {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(0.045, 0.03, 0.055, 0.09, 0, 0.15);
    s.bezierCurveTo(-0.055, 0.09, -0.045, 0.03, 0, 0);
    const g = new THREE.ShapeGeometry(s, 12);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const arch = -Math.pow(y / 0.15, 2) * 0.025;
      pos.setZ(i, arch);
    }
    g.computeVertexNormals();
    return g;
  }, []);
}

export function RealisticRoseBloom({
  position,
  scale = 1,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}) {
  const petalGeom = useRosePetalGeometry();

  const petals = useMemo(() => {
    const items: Array<{
      rotY: number;
      tiltX: number;
      radius: number;
      y: number;
      scale: number;
      color: string;
    }> = [];
    const goldenAngle = 2.39996;
    const total = 22;
    for (let i = 0; i < total; i++) {
      const t = i / (total - 1);
      items.push({
        rotY: i * goldenAngle,
        tiltX: 0.18 + t * 0.72,
        radius: 0.014 + t * 0.068,
        y: 0.03 - t * 0.02,
        scale: 0.55 + t * 0.65,
        color: t < 0.35 ? '#700718' : t < 0.7 ? '#9F0E26' : '#C41A36',
      });
    }
    return items;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, -0.035, 0]} castShadow>
        <coneGeometry args={[0.045, 0.06, 6]} />
        <meshStandardMaterial color="#2D5E2F" roughness={0.65} />
      </mesh>
      {petals.map((p, idx) => (
        <group key={idx} rotation={[0, p.rotY, 0]}>
          <mesh
            geometry={petalGeom}
            position={[0, p.y + 0.03, p.radius]}
            rotation={[p.tiltX, 0, 0]}
            scale={p.scale}
            castShadow
          >
            <meshStandardMaterial color={p.color} roughness={0.42} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function RoseLeafBranch({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  const leafGeom = usePointedLeafGeometry();
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={leafGeom} position={[0, 0, 0.07]} rotation={[1.25, 0, 0]} castShadow>
        <meshStandardMaterial color="#2A6132" roughness={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={leafGeom} position={[-0.04, 0, 0.03]} rotation={[1.15, 0.75, 0]} scale={0.82} castShadow>
        <meshStandardMaterial color="#34733D" roughness={0.44} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={leafGeom} position={[0.04, 0, 0.03]} rotation={[1.15, -0.75, 0]} scale={0.82} castShadow>
        <meshStandardMaterial color="#2F6A38" roughness={0.44} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function CurvedStem({
  end,
  mid,
  radius = 0.016,
  color = '#2E6A3A',
}: {
  end: [number, number, number];
  mid: [number, number, number];
  radius?: number;
  color?: string;
}) {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end),
    ]);
    return new THREE.TubeGeometry(curve, 14, radius, 8, false);
  }, [end, mid, radius]);

  return (
    <mesh geometry={geom} castShadow>
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
  );
}

export function MonsteraLeaf({
  position,
  rotation,
  scale = 1,
  color = '#2A6B3B',
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const geom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(-0.24, 0.08, -0.35, 0.34, -0.22, 0.56);
    s.bezierCurveTo(-0.14, 0.68, -0.04, 0.72, 0, 0.74);
    s.bezierCurveTo(0.04, 0.72, 0.14, 0.68, 0.22, 0.56);
    s.bezierCurveTo(0.35, 0.34, 0.24, 0.08, 0, 0);

    const splits: Array<[number, number, number, number, number]> = [
      [-0.13, 0.3, 0.055, 0.02, 0.28],
      [0.13, 0.3, 0.055, 0.02, -0.28],
      [-0.11, 0.45, 0.046, 0.018, 0.22],
      [0.11, 0.45, 0.046, 0.018, -0.22],
      [-0.08, 0.58, 0.032, 0.014, 0.18],
      [0.08, 0.58, 0.032, 0.014, -0.18],
    ];
    for (const [cx, cy, rx, ry, rot] of splits) {
      const hole = new THREE.Path();
      hole.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, rot);
      s.holes.push(hole);
    }

    const g = new THREE.ShapeGeometry(s, 18);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const droop = -Math.pow(y / 0.74, 2) * 0.11 - Math.abs(x) * 0.08;
      pos.setZ(i, droop);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  return (
    <mesh geometry={geom} position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={0.3} metalness={0.05} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function SnakeBlade({
  position,
  rotation,
  height,
  width,
  twist = 0.2,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  height: number;
  width: number;
  twist?: number;
}) {
  const { outerGeom, innerGeom } = useMemo(() => {
    const build = (wScale: number, hScale: number) => {
      const g = new THREE.PlaneGeometry(width * wScale, height * hScale, 4, 14);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i) + (height * hScale) / 2;
        const t = y / (height * hScale);
        const widthProfile = Math.sin(Math.pow(t, 0.65) * Math.PI * 0.92);
        const wave = Math.sin(t * 5) * 0.015 * twist;
        pos.setX(i, x * (0.35 + widthProfile * 0.85));
        pos.setY(i, y);
        pos.setZ(i, wave + (1 - Math.abs(x / (width * 0.5))) * 0.01);
      }
      g.computeVertexNormals();
      return g;
    };
    return { outerGeom: build(1, 1), innerGeom: build(0.76, 0.96) };
  }, [height, width, twist]);

  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={outerGeom} castShadow>
        <meshStandardMaterial color="#D6DB6F" roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={innerGeom} position={[0, 0, 0.002]} castShadow>
        <meshStandardMaterial color="#275D3A" roughness={0.48} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={innerGeom} position={[0, 0, -0.002]} castShadow>
        <meshStandardMaterial color="#225233" roughness={0.48} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function SculptedPot({ variant }: { variant: PotSpec['variant'] }) {
  const geom = useMemo(() => {
    if (variant === 'monstera') {
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.32, 0),
        new THREE.Vector2(0.42, 0.25),
        new THREE.Vector2(0.45, 0.52),
        new THREE.Vector2(0.43, 0.62),
        new THREE.Vector2(0.39, 0.62),
        new THREE.Vector2(0.37, 0.54),
      ];
      return new THREE.LatheGeometry(pts, 36);
    }
    if (variant === 'snake') {
      const pts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.31, 0),
        new THREE.Vector2(0.41, 0.56),
        new THREE.Vector2(0.42, 0.62),
        new THREE.Vector2(0.38, 0.62),
        new THREE.Vector2(0.36, 0.54),
      ];
      return new THREE.LatheGeometry(pts, 36);
    }
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.3, 0),
      new THREE.Vector2(0.41, 0.52),
      new THREE.Vector2(0.45, 0.54),
      new THREE.Vector2(0.45, 0.62),
      new THREE.Vector2(0.4, 0.62),
      new THREE.Vector2(0.38, 0.54),
    ];
    return new THREE.LatheGeometry(pts, 36);
  }, [variant]);

  const color =
    variant === 'rose' ? '#BA6542' : variant === 'monstera' ? '#8CA495' : '#AEA69A';
  const roughness = variant === 'rose' ? 0.68 : 0.36;

  return (
    <mesh geometry={geom} castShadow receiveShadow>
      <meshStandardMaterial color={color} roughness={roughness} metalness={0.05} />
    </mesh>
  );
}

export function CornerFerns() {
  const leafGeom = usePointedLeafGeometry();
  const spots: Array<[number, number, number]> = [
    [-2.55, -0.58, -0.35],
    [2.55, -0.58, -0.3],
    [-2.15, -0.62, 1.0],
    [2.2, -0.62, 0.95],
  ];

  return (
    <group>
      {spots.map((pos, idx) => (
        <group key={idx} position={pos}>
          {[0, 0.85, 1.7, 2.55, 3.4, 4.25, 5.1].map((ang, i) => (
            <mesh
              key={i}
              geometry={leafGeom}
              position={[Math.cos(ang) * 0.08, 0.05, Math.sin(ang) * 0.08]}
              rotation={[0.95, ang, 0]}
              scale={[1.8, 2.4, 1.5]}
              castShadow
            >
              <meshStandardMaterial
                color={i % 2 === 0 ? '#3E7B3B' : '#53994B'}
                roughness={0.65}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
