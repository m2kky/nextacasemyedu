'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function Interactive3DParallax() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Lighting (same as homepage)
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 3, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    const pointLight2 = new THREE.PointLight(0xff00ff, 2, 100);
    pointLight2.position.set(2, 2, 2);
    scene.add(pointLight2);

    // Load energy cube model (same as homepage)
    let globe: THREE.Group | THREE.Mesh;
    const loader = new GLTFLoader();
    
    loader.load(
      '/cube_energy_core.glb',
      (gltf) => {
        globe = gltf.scene;
        globe.scale.setScalar(1.5);
        globe.position.set(0, 0, -3);
        scene.add(globe);
      },
      undefined,
      () => {
        // Fallback: create energy cube
        const geometry = new THREE.BoxGeometry(2, 2, 2);
        const material = new THREE.MeshStandardMaterial({
          color: 0x00ffff,
          emissive: 0x0066ff,
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.8
        });
        globe = new THREE.Mesh(geometry, material);
        globe.scale.setScalar(1.5);
        globe.position.set(0, 0, -3);
        scene.add(globe);
      }
    );

    // Simple background elements
    const bgSphere = new THREE.Mesh(
      new THREE.SphereGeometry(15, 32, 16),
      new THREE.MeshBasicMaterial({ 
        color: 0x001122, 
        transparent: true, 
        opacity: 0.1,
        side: THREE.BackSide
      })
    );
    scene.add(bgSphere);

    camera.position.set(0, 0, 5);

    // Mouse tracking with easing
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const cameraTarget = { x: 0, y: 0, z: 5 };

    const handleMouseMove = (event: MouseEvent) => {
      mouse.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      const time = Date.now() * 0.001;

      // Eased mouse following (slower)
      mouse.x += (mouse.targetX - mouse.x) * 0.02;
      mouse.y += (mouse.targetY - mouse.y) * 0.02;

      // Camera parallax movement (slower)
      cameraTarget.x = mouse.x * 1;
      cameraTarget.y = mouse.y * 0.8;
      
      camera.position.x += (cameraTarget.x - camera.position.x) * 0.015;
      camera.position.y += (cameraTarget.y - camera.position.y) * 0.015;
      camera.lookAt(mouse.x * 1.5, mouse.y * 1, 0);

      // Main globe movement and rotation (slower)
      if (globe) {
        globe.rotation.y = time * 0.1;
        globe.rotation.x = time * 0.05;
        globe.position.x = mouse.x * 1;
        globe.position.y = mouse.y * 0.8;
      }

      // Background rotation (slower)
      bgSphere.rotation.y = time * 0.02;

      // Light movement (slower)
      pointLight.position.x = 5 + mouse.x * 1;
      pointLight.position.y = 5 + mouse.y * 0.8;

      renderer.render(scene, camera);
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 1 }} />;
}