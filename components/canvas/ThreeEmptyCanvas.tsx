"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeEmptyCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Central Glass Sphere
    const sphereGeom = new THREE.SphereGeometry(1.0, 32, 32);
    
    // Glass Material
    const sphereMat = new THREE.MeshPhysicalMaterial({
      color: 0x402970, // Kapruka Purple
      transparent: true,
      opacity: 0.3,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9, // Clear glass transmission
      ior: 1.5, // Index of refraction
      thickness: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    const centralSphere = new THREE.Mesh(sphereGeom, sphereMat);
    scene.add(centralSphere);

    // Inner wireframe sphere for depth details
    const wireGeom = new THREE.SphereGeometry(0.98, 16, 16);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xf8da08, // Gold wireframe
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const innerWire = new THREE.Mesh(wireGeom, wireMat);
    scene.add(innerWire);

    // 5. Orbiting Particle Ring (Saturn style)
    const particleCount = 250;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    // Tracking parameters for Keplerian rotation
    const radii = new Float32Array(particleCount);
    const angles = new Float32Array(particleCount);
    const orbitSpeeds = new Float32Array(particleCount);

    const goldColor = new THREE.Color("#f8da08");
    const purpleColor = new THREE.Color("#8b5cf6");

    for (let i = 0; i < particleCount; i++) {
      // Radius of orbit (Saturn ring style: 1.4 to 2.6)
      radii[i] = 1.4 + Math.random() * 1.2;
      angles[i] = Math.random() * Math.PI * 2;
      
      // Keplerian speed (closer particles orbit faster)
      orbitSpeeds[i] = 0.015 / Math.sqrt(radii[i]);

      const x = Math.cos(angles[i]) * radii[i];
      const z = Math.sin(angles[i]) * radii[i];
      const y = (Math.random() - 0.5) * 0.15; // Small vertical dispersion

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Color mix of gold and soft purple
      const ratio = Math.random();
      const color = new THREE.Color().lerpColors(goldColor, purpleColor, ratio);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Particle texture
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 16;
    pCanvas.height = 16;
    const ctx = pCanvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 16);
    }
    const particleTexture = new THREE.CanvasTexture(pCanvas);

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.12,
      map: particleTexture,
      transparent: true,
      opacity: 0.8,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particleRing = new THREE.Points(particleGeometry, particleMaterial);
    
    // Tilt the entire ring slightly for aesthetic view
    particleRing.rotation.x = Math.PI / 6;
    particleRing.rotation.z = Math.PI / 12;
    scene.add(particleRing);

    // 6. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    // Internal glowing light
    const pointLight = new THREE.PointLight(0xf8da08, 3, 10);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // Secondary purple light
    const pointLight2 = new THREE.PointLight(0xa855f7, 2, 8);
    pointLight2.position.set(1.5, 1, 1.5);
    scene.add(pointLight2);

    // 7. Mouse interactions
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize mouse coordinates
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;

      targetRotationY = mouseX * 0.3;
      targetRotationX = -mouseY * 0.3;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // 8. Animation loop
    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.01;

      // Spin spheres
      centralSphere.rotation.y += 0.005;
      centralSphere.rotation.z += 0.002;
      innerWire.rotation.y -= 0.003;
      innerWire.rotation.x += 0.001;

      // Ambient floating movement
      centralSphere.position.y = Math.sin(time) * 0.1;
      innerWire.position.y = Math.sin(time) * 0.1;

      // Mouse interactive tilt (lerp)
      particleRing.rotation.y += (targetRotationY - (particleRing.rotation.y % (Math.PI * 2))) * 0.03;
      particleRing.rotation.x += (targetRotationX + Math.PI / 6 - particleRing.rotation.x) * 0.03;

      // Update Keplerian particle positions
      const positionsAttr = particleGeometry.attributes.position;
      const count = positionsAttr.count;

      for (let i = 0; i < count; i++) {
        angles[i] += orbitSpeeds[i];

        const x = Math.cos(angles[i]) * radii[i];
        const z = Math.sin(angles[i]) * radii[i];
        
        // Add subtle wave distortion to the ring
        const y = Math.sin(time * 2 + radii[i] * 5) * 0.05;

        positionsAttr.setX(i, x);
        positionsAttr.setY(i, y);
        positionsAttr.setZ(i, z);
      }
      positionsAttr.needsUpdate = true;

      // Pulse the central glowing light intensity
      pointLight.intensity = 2.5 + Math.sin(time * 4) * 0.5;

      renderer.render(scene, camera);
    };

    animate();

    // 9. Resize handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      sphereGeom.dispose();
      sphereMat.dispose();
      wireGeom.dispose();
      wireMat.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 z-0 h-full w-full pointer-events-none" />;
}
