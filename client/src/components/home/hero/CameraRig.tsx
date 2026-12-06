import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { PotSpec } from './HeroPlantModels';

const OVERVIEW_CAM = new THREE.Vector3(0, 1.85, 6.6);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0.28, 0);

export const CameraRig: React.FC<{
  activePot: PotSpec | null;
  zoomOffset: number;
}> = ({ activePot, zoomOffset }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isTransitioning = useRef(false);
  const isUserInteracting = useRef(false);
  const desiredCam = useRef(OVERVIEW_CAM.clone());
  const desiredTarget = useRef(OVERVIEW_TARGET.clone());
  const baseCamOffset = useRef(new THREE.Vector3());

  useEffect(() => {
    if (activePot) {
      const [px, py, pz] = activePot.position;
      desiredTarget.current.set(px, py + 0.85, pz);
      const dist = THREE.MathUtils.clamp(2.55 + zoomOffset, 1.8, 7.5);
      desiredCam.current.set(px * 0.85, py + 1.42, pz + dist);
    } else {
      desiredTarget.current.copy(OVERVIEW_TARGET);
      const dist = THREE.MathUtils.clamp(6.6 + zoomOffset, 2.5, 9.0);
      desiredCam.current.set(0, 1.85, dist);
    }
    baseCamOffset.current.copy(desiredCam.current);
    isTransitioning.current = true;
  }, [activePot, zoomOffset]);

  useFrame((state) => {
    if (!controlsRef.current) return;

    if (isTransitioning.current) {
      camera.position.lerp(desiredCam.current, 0.08);
      controlsRef.current.target.lerp(desiredTarget.current, 0.08);
      controlsRef.current.update();

      if (
        camera.position.distanceTo(desiredCam.current) < 0.02 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.02
      ) {
        isTransitioning.current = false;
      }
      return;
    }

    if (!isUserInteracting.current) {
      const parallaxX = baseCamOffset.current.x + state.pointer.x * 0.35;
      const parallaxY = baseCamOffset.current.y + state.pointer.y * 0.2;
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, parallaxX, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, parallaxY, 0.05);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={[0, 0.28, 0]}
      enableRotate
      enablePan
      screenSpacePanning
      enableZoom
      enableDamping
      dampingFactor={0.07}
      minDistance={1.9}
      maxDistance={8.8}
      minPolarAngle={Math.PI / 5}
      maxPolarAngle={Math.PI / 2.08}
      onStart={() => {
        isTransitioning.current = false;
        isUserInteracting.current = true;
      }}
      onEnd={() => {
        isUserInteracting.current = false;
        baseCamOffset.current.copy(camera.position);
      }}
    />
  );
};
