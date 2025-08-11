'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export default function WorkshopBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mountRef.current.appendChild(renderer.domElement);

    // Space-inspired lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
    scene.add(ambientLight);
    
    const pointLight = new THREE.PointLight(0x00ffff, 2, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    const pointLight2 = new THREE.PointLight(0xff00ff, 1.5, 100);
    pointLight2.position.set(-5, 5, -5);
    scene.add(pointLight2);

    // Load space_boi model
    let spaceModel: THREE.Group | THREE.Mesh;
    const loader = new GLTFLoader();
    
    loader.load(
      '/space_boi/scene.gltf',
      (gltf) => {
        spaceModel = gltf.scene;
        spaceModel.scale.setScalar(3);
        spaceModel.position.set(0, -2, -5);
        spaceModel.rotation.set(0, 0, 0);
        scene.add(spaceModel);
      },
      undefined,
      () => {
        // Fallback: create space-themed object
        const geometry = new THREE.IcosahedronGeometry(3, 1);
        const material = new THREE.MeshStandardMaterial({
          color: 0x1a1a2e,
          emissive: 0x0066ff,
          emissiveIntensity: 0.3,
          transparent: true,
          opacity: 0.7,
          metalness: 0.8,
          roughness: 0.2
        });
        spaceModel = new THREE.Mesh(geometry, material);
        spaceModel.scale.setScalar(2);
        spaceModel.position.set(0, 0, -10);
        scene.add(spaceModel);
      }
    );

    // Add stars
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 1000;
    const positions = new Float32Array(starsCount * 3);
    
    for (let i = 0; i < starsCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 200;
    }
    
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 });
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    camera.position.set(0, 0, 15);

    // Mouse tracking
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handleMouseMove = (event: MouseEvent) => {
      mouse.targetX = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      
      const time = Date.now() * 0.001;

      // Eased mouse following
      mouse.x += (mouse.targetX - mouse.x) * 0.01;
      mouse.y += (mouse.targetY - mouse.y) * 0.01;

      // Gentle camera movement
      camera.position.x += (mouse.x * 2 - camera.position.x) * 0.01;
      camera.position.y += (mouse.y * 2 - camera.position.y) * 0.01;
      camera.lookAt(0, 0, 0);

      // Space model with subtle mouse interaction
      if (spaceModel) {
        spaceModel.rotation.y = mouse.x * 0.1;
        spaceModel.rotation.x = mouse.y * 0.05;
      }

      // Stars rotation
      stars.rotation.y = time * 0.01;

      // Light movement
      pointLight.position.x = Math.sin(time * 0.5) * 5;
      pointLight.position.y = Math.cos(time * 0.3) * 3;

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

  return <div ref={mountRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
}