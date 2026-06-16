"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export function ThreeChatBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup - orthographic is perfect for a flat-back wave pattern
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 5, 8);
    camera.lookAt(0, 0, 0);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 4. Create Grid Particles
    const cols = 25;
    const rows = 35;
    const particleCount = cols * rows;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const initialY = new Float32Array(particleCount);

    const purpleColor = new THREE.Color("#402970");
    const goldColor = new THREE.Color("#f8da08");

    // Grid boundary
    const xSp = 0.35;
    const zSp = 0.35;
    const xOffset = -(cols - 1) * xSp * 0.5;
    const zOffset = -(rows - 1) * zSp * 0.5;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;

        // Position grid
        const x = xOffset + c * xSp;
        const z = zOffset + r * zSp;
        const y = 0;

        positions[i * 3] = x;
        positions[i * 3 + 1] = y;
        positions[i * 3 + 2] = z;
        initialY[i] = y;

        // Colors
        // Stagger/gradient colors from bottom-left (purple) to top-right (gold)
        const ratio = (c / cols + r / rows) * 0.5;
        const color = new THREE.Color().lerpColors(purpleColor, goldColor, ratio);
        colors[i * 3] = color.r;
        colors[i * 3 + 1] = color.g;
        colors[i * 3 + 2] = color.b;
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    // Particle texture
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 16, 16);
    }
    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 0.16,
      map: texture,
      transparent: true,
      opacity: 0.2, // Very low opacity to keep it subtle
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 5. Interaction variables
    let mouseX = 0;
    let targetMouseX = 0;
    let scrollOffset = 0;
    let targetScrollOffset = 0;

    // Listen to mousemove
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize client coordinates
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    };

    // Find closest scroll container
    const scrollContainer = container.closest(".overflow-y-auto") || container.parentElement;

    const handleScroll = () => {
      if (scrollContainer) {
        const totalScroll = scrollContainer.scrollHeight - scrollContainer.clientHeight;
        if (totalScroll > 0) {
          targetScrollOffset = (scrollContainer.scrollTop / totalScroll) * 3;
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    if (scrollContainer) {
      scrollContainer.addEventListener("scroll", handleScroll, { passive: true });
    }

    // 6. Animation loop
    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.008;

      // Lerp mouse and scroll inputs
      mouseX += (targetMouseX - mouseX) * 0.05;
      scrollOffset += (targetScrollOffset - scrollOffset) * 0.05;

      const positionsAttr = geometry.attributes.position;
      const count = positionsAttr.count;

      for (let i = 0; i < count; i++) {
        const x = positionsAttr.getX(i);
        const z = positionsAttr.getZ(i);

        // Wave formula combining coordinate sin/cos with time and scroll offsets
        const wave1 = Math.sin(x * 1.5 + time + scrollOffset) * 0.25;
        const wave2 = Math.cos(z * 1.5 + time * 0.8) * 0.25;
        
        // Mouse hover deflection effect
        const distToMouse = Math.abs(x - mouseX * 3);
        const mouseDeflect = distToMouse < 2 ? (2 - distToMouse) * 0.15 : 0;

        const finalYVal = wave1 + wave2 + mouseDeflect;
        positionsAttr.setY(i, finalYVal);
      }
      positionsAttr.needsUpdate = true;

      // Slow drift of the entire mesh
      particles.rotation.y = time * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    // 7. Resize handler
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
      if (scrollContainer) {
        scrollContainer.removeEventListener("scroll", handleScroll);
      }
      cancelAnimationFrame(animationFrameId);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 z-0 h-full w-full pointer-events-none" />;
}
