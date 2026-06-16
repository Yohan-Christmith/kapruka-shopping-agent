"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface Props {
  imageUrl?: string | null;
  name: string;
}

export function ThreeProductView({ imageUrl, name }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(!!imageUrl);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 7;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    // Dynamic rotating point lights to create shiny metallic reflections
    const purpleLight = new THREE.PointLight(0xa855f7, 3, 15);
    const goldLight = new THREE.PointLight(0xf8da08, 3, 15);
    scene.add(purpleLight);
    scene.add(goldLight);

    // 5. Materials Setup
    const sideMaterial = new THREE.MeshStandardMaterial({
      color: 0xf8da08, // Gold metallic edges
      roughness: 0.15,
      metalness: 0.9,
    });

    const backMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x2d1d50, // Kapruka Deep Purple backing
      roughness: 0.2,
      metalness: 0.3,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
    });

    // Default front material in case image hasn't loaded or fails
    const defaultFrontMaterial = new THREE.MeshStandardMaterial({
      color: 0x402970,
      roughness: 0.5,
    });

    // 6. Card Mesh Setup
    // BoxGeometry(width, height, depth)
    const cardGeometry = new THREE.BoxGeometry(3.2, 3.2, 0.15);

    // Materials array: [Right, Left, Top, Bottom, Front, Back]
    const materials = [
      sideMaterial, // Right
      sideMaterial, // Left
      sideMaterial, // Top
      sideMaterial, // Bottom
      defaultFrontMaterial, // Front (will be replaced by product texture)
      backMaterial, // Back
    ];

    const cardMesh = new THREE.Mesh(cardGeometry, materials);
    scene.add(cardMesh);

    // 7. Load Product Texture with CORS fallback
    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);

    if (imageUrl) {
      loader.setCrossOrigin("anonymous");
      loader.load(
        imageUrl,
        (texture) => {
          // Texture successfully loaded
          // Enable filtering for sharp/nice mapping
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;

          const imageFrontMaterial = new THREE.MeshPhysicalMaterial({
            map: texture,
            roughness: 0.15,
            clearcoat: 0.8,
            clearcoatRoughness: 0.1,
          });

          // Replace the front material (index 4)
          materials[4] = imageFrontMaterial;
          cardMesh.material = [...materials];
          setLoading(false);
        },
        undefined,
        () => {
          // Texture failed to load (most likely CORS issue in dev)
          // Fallback to loading standard image via proxy or rendering a styled card
          setLoading(false);

          // Render a styled card with text
          const fallbackCanvas = document.createElement("canvas");
          fallbackCanvas.width = 512;
          fallbackCanvas.height = 512;
          const canvasCtx = fallbackCanvas.getContext("2d");
          if (canvasCtx) {
            // Draw gradient background
            const gradient = canvasCtx.createLinearGradient(0, 0, 512, 512);
            gradient.addColorStop(0, "#2d1d50");
            gradient.addColorStop(1, "#402970");
            canvasCtx.fillStyle = gradient;
            canvasCtx.fillRect(0, 0, 512, 512);

            // Draw gold frame inside card
            canvasCtx.strokeStyle = "#f8da08";
            canvasCtx.lineWidth = 16;
            canvasCtx.strokeRect(24, 24, 464, 464);

            // Draw text
            canvasCtx.fillStyle = "#ffffff";
            canvasCtx.font = "bold 28px sans-serif";
            canvasCtx.textAlign = "center";
            canvasCtx.fillText("KAPRUKA PREMIUM", 256, 120);

            canvasCtx.fillStyle = "#f8da08";
            canvasCtx.font = "bold 24px sans-serif";
            canvasCtx.fillText(name.substring(0, 25) + (name.length > 25 ? "..." : ""), 256, 260);

            canvasCtx.fillStyle = "rgba(255, 255, 255, 0.7)";
            canvasCtx.font = "18px sans-serif";
            canvasCtx.fillText("Interactive 3D Preview", 256, 400);
          }

          const fallbackTexture = new THREE.CanvasTexture(fallbackCanvas);
          const fallbackFrontMat = new THREE.MeshPhysicalMaterial({
            map: fallbackTexture,
            roughness: 0.15,
            clearcoat: 1.0,
          });

          materials[4] = fallbackFrontMat;
          cardMesh.material = [...materials];
        }
      );
    }

    // 8. Add Sparkling Star Particles around the card
    const particleCount = 60;
    const particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const angles = new Float32Array(particleCount);
    const radii = new Float32Array(particleCount);
    const verticalSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      radii[i] = 2.2 + Math.random() * 1.5;
      angles[i] = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angles[i]) * radii[i];
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
      positions[i * 3 + 2] = Math.sin(angles[i]) * radii[i];
      verticalSpeeds[i] = 0.005 + Math.random() * 0.01;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    // Star particle texture
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 16;
    pCanvas.height = 16;
    const pCtx = pCanvas.getContext("2d");
    if (pCtx) {
      const grad = pCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, "rgba(255, 255, 255, 1)");
      grad.addColorStop(0.3, "rgba(248, 218, 8, 0.8)"); // Gold spark
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      pCtx.fillStyle = grad;
      pCtx.fillRect(0, 0, 16, 16);
    }
    const sparkTexture = new THREE.CanvasTexture(pCanvas);

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.18,
      map: sparkTexture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // 9. Custom Mouse Drag Interaction
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };
    let targetRotationX = 0.2;
    let targetRotationY = 0.5;

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;

      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.01;
      targetRotationX += deltaY * 0.01;

      // Keep rotation X within bounds so user doesn't flip it upside down easily
      targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotationX));

      previousMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Touch Support
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;

      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      targetRotationY += deltaX * 0.01;
      targetRotationX += deltaY * 0.01;

      targetRotationX = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, targetRotationX));

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("touchstart", handleTouchStart);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleMouseUp);

    // 10. Animation Loop
    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.01;

      // Smooth card rotation interpolation (lerp)
      cardMesh.rotation.x += (targetRotationX - cardMesh.rotation.x) * 0.1;
      cardMesh.rotation.y += (targetRotationY - cardMesh.rotation.y) * 0.1;

      // Auto-float card
      if (!isDragging) {
        cardMesh.position.y = Math.sin(time * 2) * 0.08;
      }

      // Rotate light positions
      purpleLight.position.x = Math.sin(time) * 5;
      purpleLight.position.z = Math.cos(time) * 5;
      purpleLight.position.y = Math.sin(time * 0.5) * 3;

      goldLight.position.x = Math.sin(time + Math.PI) * 5;
      goldLight.position.z = Math.cos(time + Math.PI) * 5;
      goldLight.position.y = Math.cos(time * 0.5) * 3;

      // Update particle orbits
      const positionsAttr = particleGeometry.attributes.position;
      const count = positionsAttr.count;

      for (let i = 0; i < count; i++) {
        angles[i] += verticalSpeeds[i] * 0.5;

        // Circular orbit in XZ plane
        const x = Math.cos(angles[i]) * radii[i];
        const z = Math.sin(angles[i]) * radii[i];
        let y = positionsAttr.getY(i);

        // Slow wave vertical drift
        y += Math.sin(time + i) * 0.005;

        positionsAttr.setX(i, x);
        positionsAttr.setY(i, y);
        positionsAttr.setZ(i, z);
      }
      positionsAttr.needsUpdate = true;

      // Rotate the entire particle cloud slightly
      particles.rotation.y += 0.002;

      renderer.render(scene, camera);
    };

    animate();

    // 11. Resize handler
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
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleMouseUp);
      window.removeEventListener("resize", handleResize);

      cancelAnimationFrame(animationFrameId);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      cardGeometry.dispose();
      sideMaterial.dispose();
      backMaterial.dispose();
      defaultFrontMaterial.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      sparkTexture.dispose();
      renderer.dispose();
    };
  }, [imageUrl, name]);

  return (
    <div className="relative h-full w-full bg-kapruka-purple-deep/10 rounded-2xl overflow-hidden flex items-center justify-center">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Overlay status indicator */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-kapruka-purple-soft/80 backdrop-blur-sm z-10">
          <div className="w-10 h-10 border-4 border-kapruka-gold border-t-transparent rounded-full animate-spin" />
          <p className="mt-3 text-sm text-kapruka-purple font-medium">Creating 3D Scene...</p>
        </div>
      )}

      {/* Prompt to let user know they can interact */}
      {!loading && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-kapruka-purple-deep/80 backdrop-blur px-3 py-1.5 rounded-full text-[10px] text-white/80 pointer-events-none select-none z-10 flex items-center gap-1.5 border border-white/10 shadow-lg">
          <svg
            className="w-3.5 h-3.5 fill-current animate-pulse text-kapruka-gold"
            viewBox="0 0 24 24"
          >
            <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
          </svg>
          Drag to rotate product card
        </div>
      )}
    </div>
  );
}
