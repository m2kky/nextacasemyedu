'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function Sphere() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[2, 32, 16]} />
      <meshStandardMaterial 
        color="#1a1a2e" 
        transparent 
        opacity={0.8} 
        metalness={0.8}
        roughness={0.2}
        emissive="#0066ff"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

export default function FuturisticSphere() {
  return (
    <Canvas camera={{ position: [0, 0, 8] }} className="absolute top-0 left-0 w-full h-full">
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} />
      <Sphere />
    </Canvas>
  );
}