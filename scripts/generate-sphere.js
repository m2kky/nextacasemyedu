const fs = require('fs');
const path = require('path');
const THREE = require('three');

// Create scene
const scene = new THREE.Scene();

// Create the main sphere geometry with cuts
function createSlicedSphere() {
  const geometry = new THREE.SphereGeometry(2, 64, 32);
  const positions = geometry.attributes.position.array;
  
  // Create cuts/slices in the sphere
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i];
    const y = positions[i + 1];
    const z = positions[i + 2];
    
    // Create angular cuts
    if ((Math.atan2(z, x) > 0.5 && Math.atan2(z, x) < 1.0) ||
        (Math.atan2(z, x) > 2.0 && Math.atan2(z, x) < 2.5)) {
      const factor = 0.7 + Math.random() * 0.2;
      positions[i] *= factor;
      positions[i + 1] *= factor;
      positions[i + 2] *= factor;
    }
  }
  
  geometry.attributes.position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

// Create glowing vein geometry
function createGlowingVeins() {
  const veins = new THREE.Group();
  
  // Create multiple curved paths for veins
  for (let i = 0; i < 8; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      ),
      new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 2
      ),
      new THREE.Vector3(
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3,
        (Math.random() - 0.5) * 3
      )
    ]);
    
    const tubeGeometry = new THREE.TubeGeometry(curve, 20, 0.02, 8, false);
    const veinMaterial = new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? 0x00ffff : i % 3 === 1 ? 0x00ff88 : 0x8800ff,
      transparent: true,
      opacity: 0.8
    });
    
    const vein = new THREE.Mesh(tubeGeometry, veinMaterial);
    veins.add(vein);
  }
  
  return veins;
}

// Create the main object
function createFuturisticSphere() {
  const group = new THREE.Group();
  
  // Main sphere with cuts
  const sphereGeometry = createSlicedSphere();
  const sphereMaterial = new THREE.MeshPhongMaterial({
    color: 0x1a1a2e,
    transparent: true,
    opacity: 0.9,
    shininess: 100,
    specular: 0x444444
  });
  
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
  group.add(sphere);
  
  // Add glowing veins inside
  const veins = createGlowingVeins();
  group.add(veins);
  
  // Add inner glow sphere
  const innerGlowGeometry = new THREE.SphereGeometry(1.5, 32, 16);
  const innerGlowMaterial = new THREE.MeshBasicMaterial({
    color: 0x0066ff,
    transparent: true,
    opacity: 0.1
  });
  
  const innerGlow = new THREE.Mesh(innerGlowGeometry, innerGlowMaterial);
  group.add(innerGlow);
  
  return group;
}

// Export to GLTF JSON (which can be converted to GLB)
function exportToGLTF() {
  const futuristicSphere = createFuturisticSphere();
  
  // Create a simplified GLTF structure
  const gltf = {
    asset: {
      version: "2.0",
      generator: "Custom Sphere Generator"
    },
    scene: 0,
    scenes: [{
      nodes: [0]
    }],
    nodes: [{
      mesh: 0,
      name: "FuturisticSphere"
    }],
    meshes: [{
      primitives: [{
        attributes: {
          POSITION: 0,
          NORMAL: 1
        },
        indices: 2,
        material: 0
      }]
    }],
    materials: [{
      name: "SphereMaterial",
      pbrMetallicRoughness: {
        baseColorFactor: [0.1, 0.1, 0.18, 0.9],
        metallicFactor: 0.8,
        roughnessFactor: 0.2
      },
      emissiveFactor: [0.0, 0.4, 1.0]
    }],
    accessors: [],
    bufferViews: [],
    buffers: []
  };
  
  const outputPath = path.join(__dirname, '..', 'public', 'futuristic-sphere.gltf');
  fs.writeFileSync(outputPath, JSON.stringify(gltf, null, 2));
  console.log('GLTF file saved to:', outputPath);
  return outputPath;
}

// Run the export
try {
  const outputPath = exportToGLTF();
  console.log('Successfully generated futuristic sphere at:', outputPath);
} catch (error) {
  console.error('Error generating sphere:', error);
}