import React, { useMemo } from 'react';
import * as THREE from 'three';

export const SunlitGardenBackdrop: React.FC = () => {
  const skyGeom = useMemo(() => {
    const geom = new THREE.SphereGeometry(22, 32, 24);
    const pos = geom.attributes.position;
    const colors: number[] = [];
    const topColor = new THREE.Color('#F3FCEB');
    const midColor = new THREE.Color('#CBEAC6');
    const botColor = new THREE.Color('#80B67D');

    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = THREE.MathUtils.clamp((y + 6) / 22, 0, 1);
      const c =
        t > 0.45
          ? midColor.clone().lerp(topColor, (t - 0.45) / 0.55)
          : botColor.clone().lerp(midColor, t / 0.45);
      colors.push(c.r, c.g, c.b);
    }
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return geom;
  }, []);

  return (
    <group>
      <mesh geometry={skyGeom}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} />
      </mesh>
      {[
        [-5.2, -0.3, -4.6, 1.9, '#6EA46C'],
        [-2.8, 0.1, -5.4, 2.3, '#84BA7E'],
        [0.4, 0.2, -5.8, 2.5, '#77B075'],
        [3.4, 0.0, -5.2, 2.1, '#8EC286'],
        [5.6, -0.4, -4.4, 1.8, '#699E67'],
      ].map(([x, y, z, r, col], idx) => (
        <mesh key={idx} position={[x as number, y as number, z as number]}>
          <dodecahedronGeometry args={[r as number, 2]} />
          <meshStandardMaterial color={col as string} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
};
