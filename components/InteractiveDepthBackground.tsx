// InteractiveDepthBackground.tsx - Mouse-reactive 3D depth/parallax layer with bloom effects
'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

interface InteractiveDepthBackgroundProps {
  depthIntensity?: number;
  bloomStrength?: number;
  particleDensity?: number;
  zIndex?: number;
}

export default function InteractiveDepthBackground({
  depthIntensity = 0.5,
  bloomStrength = 0.3,
  particleDensity = 100,
  zIndex = -5
}: InteractiveDepthBackgroundProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    composer: EffectComposer;
    floatingMesh: THREE.Mesh;
    particles: THREE.Points;
    lightHalo: THREE.Mesh;
    mouse: { x: number; y: number; targetX: number; targetY: number };
    isVisible: boolean;
  }>();

  useEffect(() => {
    if (!mountRef.current) return;

    // WebGL support check
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
      setWebglSupported(false);
      return;
    }

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Post-processing
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      bloomStrength,
      0.4,
      0.85
    );
    composer.addPass(bloomPass);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.2);
    scene.add(ambientLight);

    // Layer 1: Floating mesh
    const floatingGeometry = new THREE.IcosahedronGeometry(1.5, 1);
    const floatingMaterial = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x001122,
      transparent: true,
      opacity: 0.3,
      wireframe: true
    });
    const floatingMesh = new THREE.Mesh(floatingGeometry, floatingMaterial);
    floatingMesh.position.set(-3, 2, -8);
    scene.add(floatingMesh);

    // Layer 2: Particle field
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleDensity * 3);
    const particleColors = new Float32Array(particleDensity * 3);

    for (let i = 0; i < particleDensity; i++) {
      const i3 = i * 3;
      particlePositions[i3] = (Math.random() - 0.5) * 20;
      particlePositions[i3 + 1] = (Math.random() - 0.5) * 20;
      particlePositions[i3 + 2] = (Math.random() - 0.5) * 15 - 5;

      const color = new THREE.Color();
      color.setHSL(0.5 + Math.random() * 0.3, 0.7, 0.5);
      particleColors[i3] = color.r;
      particleColors[i3 + 1] = color.g;
      particleColors[i3 + 2] = color.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.6
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Layer 3: Light halo
    const haloGeometry = new THREE.PlaneGeometry(4, 4);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0.1,
      side: THREE.DoubleSide
    });
    const lightHalo = new THREE.Mesh(haloGeometry, haloMaterial);
    lightHalo.position.set(4, -2, -6);
    scene.add(lightHalo);

    camera.position.z = 5;

    // Mouse tracking with throttling
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let lastMouseUpdate = 0;

    const handleMouseMove = (event: MouseEvent) => {
      const now = Date.now();
      if (now - lastMouseUpdate < 16) return; // ~60fps throttle
      
      mouse.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
      lastMouseUpdate = now;
    };

    // Visibility observer for performance
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (sceneRef.current) {
          sceneRef.current.isVisible = entry.isIntersecting;
        }
      },
      { threshold: 0.1 }
    );

    if (mountRef.current) {
      observer.observe(mountRef.current);
    }

    // Store scene references
    sceneRef.current = {
      scene,
      camera,
      renderer,
      composer,
      floatingMesh,
      particles,
      lightHalo,
      mouse,
      isVisible: true
    };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      const current = sceneRef.current;
      if (!current || !current.isVisible) return;

      const time = Date.now() * 0.001;

      // Smooth mouse interpolation
      current.mouse.x += (current.mouse.targetX - current.mouse.x) * 0.05;
      current.mouse.y += (current.mouse.targetY - current.mouse.y) * 0.05;

      // Layer 1: Floating mesh response
      current.floatingMesh.rotation.x = time * 0.2 + current.mouse.y * depthIntensity * 0.3;
      current.floatingMesh.rotation.y = time * 0.3 + current.mouse.x * depthIntensity * 0.2;
      current.floatingMesh.position.x = -3 + current.mouse.x * depthIntensity * 2;
      current.floatingMesh.position.y = 2 + current.mouse.y * depthIntensity * 1.5;

      // Layer 2: Particle drift
      current.particles.rotation.y = time * 0.05;
      const positions = current.particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(time + positions[i]) * 0.001;
      }
      current.particles.geometry.attributes.position.needsUpdate = true;

      // Layer 3: Light halo
      current.lightHalo.position.x = 4 + current.mouse.x * depthIntensity * 1.5;
      current.lightHalo.position.y = -2 + current.mouse.y * depthIntensity * 1.2;
      current.lightHalo.rotation.z = time * 0.1;

      // Camera subtle movement
      current.camera.position.x = current.mouse.x * depthIntensity * 0.5;
      current.camera.position.y = current.mouse.y * depthIntensity * 0.3;

      current.composer.render();
    };

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current) return;
      
      const { camera, renderer, composer } = sceneRef.current;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      composer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
      composer.dispose();
    };
  }, [depthIntensity, bloomStrength, particleDensity]);

  // WebGL fallback: CSS parallax
  if (!webglSupported) {
    return (
      <div 
        className="fixed inset-0 pointer-events-none"
        style={{ zIndex }}
      >
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            background: `
              radial-gradient(circle at 30% 70%, rgba(0, 255, 255, 0.1) 0%, transparent 50%),
              radial-gradient(circle at 70% 30%, rgba(255, 0, 255, 0.1) 0%, transparent 50%),
              linear-gradient(45deg, rgba(0, 100, 255, 0.05) 0%, transparent 100%)
            `,
            transform: 'translateZ(0)'
          }}
        />
      </div>
    );
  }

  return (
    <div 
      ref={mountRef} 
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex }}
    />
  );
}

// Usage example:
// <InteractiveDepthBackground 
//   depthIntensity={0.5} 
//   bloomStrength={0.3} 
//   particleDensity={100} 
//   zIndex={-5} 
// />