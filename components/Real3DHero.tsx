'use client';

import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

function EnergyCore() {
  const meshRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF('/cube_energy_core.glb');

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
      
      const mouse = state.mouse;
      meshRef.current.position.x = mouse.x * 0.5;
      meshRef.current.position.y = mouse.y * 0.3;
    }
  });

  return (
    <group ref={meshRef}>
      <primitive object={scene} scale={1} />
      <pointLight position={[2, 2, 2]} intensity={0.5} color="#00ffff" />
      <pointLight position={[2, 2, 2]} intensity={0.5} color="#ff00ff" />
    </group>
  );
}

function Loader() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
}

export default function Real3DHero() {
  return (
    <div className="relative w-full h-screen">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)' }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        <Suspense fallback={null}>
          <EnergyCore />
          <Environment preset="night" />
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>

      <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
        <div className="text-center text-white px-8">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Transform Your Ideas Into Impact
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            At Next Academy, we build thriving businesses.
          </p>
          <button 
            onClick={() => console.log('Start Your Journey clicked')}
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-lg font-semibold hover:scale-105 transition-transform duration-300 shadow-lg shadow-cyan-500/25 pointer-events-auto"
          >
            Start Your Journey
          </button>
        </div>
      </div>
    </div>
  );
}