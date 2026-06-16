"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeWelcome() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene Setup
    const scene = new THREE.Scene();

    // 2. Camera Setup
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.z = 8;

    // 3. Renderer Setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 4. Create Programmatic Sparkle Texture
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 16;
    pCanvas.height = 16;
    const ctx = pCanvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.5, "rgba(248, 218, 8, 0.5)"); // Gold accent halo
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 16);
    }
    const particleTexture = new THREE.CanvasTexture(pCanvas);

    // 5. Particles Background Setup
    const particleCount = 500;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    const purpleColor = new THREE.Color("#5a3d8a");
    const goldColor = new THREE.Color("#f8da08");
    const whiteColor = new THREE.Color("#ffffff");

    for (let i = 0; i < particleCount; i++) {
      // Position
      positions[i * 3] = (Math.random() - 0.5) * 30; // X
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20; // Y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 15; // Z

      // Colors
      const rand = Math.random();
      let color = whiteColor;
      if (rand < 0.4) {
        color = purpleColor;
      } else if (rand < 0.8) {
        color = goldColor;
      }

      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      // Vertical drift speed
      speeds[i] = 0.01 + Math.random() * 0.02;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.35,
      map: particleTexture,
      transparent: true,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 6. 3D Gift Box Setup
    const giftBoxGroup = new THREE.Group();

    // Box body material (Glossy Kapruka Purple)
    const boxMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x402970,
      roughness: 0.15,
      metalness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    // Ribbon material (Metallic Gold)
    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: 0xf8da08,
      roughness: 0.2,
      metalness: 0.8,
    });

    // Box Geometry (Cube)
    const boxGeometry = new THREE.BoxGeometry(2.2, 2.2, 2.2);
    const mainBox = new THREE.Mesh(boxGeometry, boxMaterial);
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    giftBoxGroup.add(mainBox);

    // Ribbons
    const ribbonHorizontal = new THREE.Mesh(new THREE.BoxGeometry(2.26, 2.26, 0.4), ribbonMaterial);
    const ribbonVertical = new THREE.Mesh(new THREE.BoxGeometry(0.4, 2.26, 2.26), ribbonMaterial);
    giftBoxGroup.add(ribbonHorizontal);
    giftBoxGroup.add(ribbonVertical);

    // Ribbon Bow Loops on top
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 1.1; // Top of the box

    const bowLoopGeom = new THREE.TorusGeometry(0.45, 0.12, 8, 24, Math.PI * 1.5);

    // Left Loop
    const loopLeft = new THREE.Mesh(bowLoopGeom, ribbonMaterial);
    loopLeft.rotation.z = Math.PI / 4;
    loopLeft.rotation.y = -Math.PI / 6;
    loopLeft.position.set(-0.25, 0.25, 0);
    bowGroup.add(loopLeft);

    // Right Loop
    const loopRight = new THREE.Mesh(bowLoopGeom, ribbonMaterial);
    loopRight.rotation.z = -Math.PI / 4;
    loopRight.rotation.y = Math.PI / 6;
    loopRight.position.set(0.25, 0.25, 0);
    bowGroup.add(loopRight);

    // Center Knot
    const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), ribbonMaterial);
    bowKnot.position.set(0, 0.1, 0);
    bowGroup.add(bowKnot);

    giftBoxGroup.add(bowGroup);
    scene.add(giftBoxGroup);

    // Position the gift box nicely
    giftBoxGroup.position.set(0, 0, 0);

    // 7. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 8, 5);
    dirLight1.castShadow = true;
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf8da08, 0.8); // Subtle gold fill light
    dirLight2.position.set(-5, -3, 5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xf8da08, 1.5, 10); // Glowing point light near the box
    pointLight.position.set(0, 1.5, 2);
    scene.add(pointLight);

    // 8. Interaction & Animation Variables
    let mouseX = 0;
    let mouseY = 0;
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      // Normalize mouse coordinates from -1 to 1
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

      targetRotationY = mouseX * 0.4;
      targetRotationX = -mouseY * 0.4;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // 9. Animation Loop
    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.01;

      // Box floating/hovering animation
      giftBoxGroup.position.y = Math.sin(time * 1.5) * 0.15;
      giftBoxGroup.rotation.y += 0.005;

      // Mouse interactive tilt (lerp towards target)
      giftBoxGroup.rotation.x += (targetRotationX - giftBoxGroup.rotation.x) * 0.05;
      giftBoxGroup.rotation.y += (targetRotationY - (giftBoxGroup.rotation.y % (Math.PI * 2))) * 0.05;

      // Animate particles (drift down + slow spin)
      const positionsAttr = particleGeometry.attributes.position;
      const count = positionsAttr.count;

      for (let i = 0; i < count; i++) {
        let y = positionsAttr.getY(i);
        y -= speeds[i];

        // Reset particle if it drifts below threshold
        if (y < -10) {
          y = 10;
        }
        positionsAttr.setY(i, y);

        // Subtle wind drift
        let x = positionsAttr.getX(i);
        x += Math.sin(time + i) * 0.002;
        positionsAttr.setX(i, x);
      }
      positionsAttr.needsUpdate = true;

      // Particle system overall gentle rotation
      particles.rotation.y += 0.0008;
      particles.rotation.x += (targetRotationX * 0.5 - particles.rotation.x) * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    // 10. Resize Handler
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

      // Dispose resources
      boxGeometry.dispose();
      boxMaterial.dispose();
      ribbonMaterial.dispose();
      bowLoopGeom.dispose();
      bowKnot.geometry.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      particleTexture.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 z-0 h-full w-full pointer-events-none" />;
}
