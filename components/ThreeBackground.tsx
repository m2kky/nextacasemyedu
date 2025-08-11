// ThreeBackground.tsx - Fullscreen Three.js background with rotating 3D model
'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function ThreeBackground() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    model?: THREE.Group | THREE.Mesh;
    pointLight: THREE.PointLight;
  }>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000);
    renderer.domElement.style.background = 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)';
    mountRef.current.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 3, 100);
    const pointLight2 = new THREE.PointLight(0xff00ff, 2, 100);
    pointLight2.position.set(2, 2, 2);
    scene.add(pointLight);
    scene.add(pointLight2);

    camera.position.z = 12;

    // Store scene references
    sceneRef.current = { scene, camera, renderer, pointLight };

    // Load 3D model
    const loader = new GLTFLoader();
    loader.load(
      '/cube_energy_core.glb',
      (gltf) => {
        const model = gltf.scene;
        model.scale.setScalar(1.0);
        scene.add(model);
        if (sceneRef.current) sceneRef.current.model = model;
      },
      undefined,
      () => {
        // Fallback cube
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshStandardMaterial({
          color: 0x00ffff,
          emissive: 0x0066ff,
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.8
        });
        const model = new THREE.Mesh(geometry, material);
        model.scale.setScalar(1.0);
        scene.add(model);
        if (sceneRef.current) sceneRef.current.model = model;
      }
    );

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      const current = sceneRef.current;
      if (current?.model) {
        current.model.rotation.y += 0.0001;
        current.model.rotation.x = Math.sin(Date.now() * 0.0001) * 0.005;
        
        // Subtle light animation
        current.pointLight.position.x = Math.sin(Date.now() * 0.0005) * 2;
        current.pointLight.position.y = Math.cos(Date.now() * 0.0003) * 1;
      }
      
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      if (!sceneRef.current) return;
      
      const { camera, renderer } = sceneRef.current;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 -z-10" />;
}