'use client';

import { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, OrbitControls, Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

function EnergyCore() {
  const meshRef = useRef<THREE.Group>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  
  // Load the GLB model
  const { scene } = useGLTF('/cube_energy_core.glb');
  
  // Mouse tracking
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state) => {
    if (meshRef.current) {
      // Auto rotation
      meshRef.current.rotation.y += 0.002;
      meshRef.current.rotation.x += 0.001;
      
      // Mouse parallax
      meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, mouseRef.current.x * 0.5, 0.02);
      meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, mouseRef.current.y * 0.3, 0.02);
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

function CameraRig() {
  const { camera } = useThree();
  
  useEffect(() => {
    camera.position.set(0, 0, 8);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (t < 3) {
      camera.position.z = THREE.MathUtils.lerp(15, 6, t / 3);
    }
  });

  return null;
}

function Scene() {
  return (
    <>
      <CameraRig />
      <ambientLight intensity={0.1} />
      <directionalLight position={[5, 5, 5]} intensity={0.4} castShadow />
      <EnergyCore />
      <Environment preset="night" />
    </>
  );
}

export default function Hero() {
  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ fov: 75, position: [0, 0, 6] }}
        className="absolute inset-0"
        style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)' }}
      >
        <Scene />
        <EffectComposer>
          <Bloom intensity={1.5} luminanceThreshold={0.2} luminanceSmoothing={0.9} />
        </EffectComposer>
      </Canvas>

      {/* Hero Text Overlay */}
      <div className="absolute inset-0 flex items-center justify-center z-10">
        <div className="text-center text-white px-8">
          <h1 className="text-4xl sm:text-6xl md:text-8xl font-bold mb-6 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent font-lora leading-tight" style={{transform: 'scaleX(1.2)'}}>
          Next Academy
          </h1>
          <p className="text-lg sm:text-xl md:text-2xl mb-8 text-gray-300 mx-auto font-nunito" style={{letterSpacing: '0.6em'}}>
                      Transform Your Ideas Into Impact 
          </p>
        </div>
      </div>
    </div>
  );
}