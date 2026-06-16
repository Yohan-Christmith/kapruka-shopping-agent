"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface Props {
  city: string;
  available: boolean;
}

export function ThreeDeliveryGlobe({ city, available }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();

    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.z = 6.5;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Color definitions based on feasibility
    const statusColorHex = available ? 0x1a8a3d : 0xf8da08; // Success green vs Gold warning

    // 4. Globe Sphere (Wireframe & Dotted)
    const globeGroup = new THREE.Group();

    // Wireframe Sphere
    const sphereGeom = new THREE.SphereGeometry(2, 24, 24);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x402970,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });
    const globeWire = new THREE.Mesh(sphereGeom, sphereMat);
    globeGroup.add(globeWire);

    // Inner Solid Sphere (Translucent glass style)
    const innerGeom = new THREE.SphereGeometry(1.95, 24, 24);
    const innerMat = new THREE.MeshPhysicalMaterial({
      color: 0x2d1d50,
      transparent: true,
      opacity: 0.12,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.6,
    });
    const innerSphere = new THREE.Mesh(innerGeom, innerMat);
    globeGroup.add(innerSphere);

    // Dotted Shell (Global Network Grid)
    const dottedGeom = new THREE.BufferGeometry();
    const dotsCount = 200;
    const dotsPositions = new Float32Array(dotsCount * 3);

    for (let i = 0; i < dotsCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 2.0;

      dotsPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dotsPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      dotsPositions[i * 3 + 2] = r * Math.cos(phi);
    }

    dottedGeom.setAttribute("position", new THREE.BufferAttribute(dotsPositions, 3));
    const dotsMaterial = new THREE.PointsMaterial({
      color: 0x5a3d8a,
      size: 0.05,
      transparent: true,
      opacity: 0.6,
    });
    const dots = new THREE.Points(dottedGeom, dotsMaterial);
    globeGroup.add(dots);

    // 5. Colombo Node (Source Hub)
    // Colombo coordinates on the sphere
    const startPoint = new THREE.Vector3(0, 2, 0); // North Pole as hub
    const colomboNode = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf8da08 }) // Gold
    );
    colomboNode.position.copy(startPoint);
    globeGroup.add(colomboNode);

    // 6. Destination Node (Target City)
    // Pick a point on the side
    const endPoint = new THREE.Vector3(1.3, 0.8, 1.3).normalize().multiplyScalar(2);
    const destNode = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: statusColorHex })
    );
    destNode.position.copy(endPoint);
    globeGroup.add(destNode);

    // 7. Route Arc (Bezier Curve)
    // Calculate control point that arches outwards from the sphere surface
    const midPoint = new THREE.Vector3().addVectors(startPoint, endPoint).multiplyScalar(0.5);
    midPoint.normalize().multiplyScalar(2.6); // Arch outward

    const arcCurve = new THREE.QuadraticBezierCurve3(startPoint, midPoint, endPoint);
    const arcPoints = arcCurve.getPoints(50);
    const arcGeom = new THREE.BufferGeometry().setFromPoints(arcPoints);
    const arcMat = new THREE.LineBasicMaterial({
      color: statusColorHex,
      transparent: true,
      opacity: 0.8,
    });
    const arcLine = new THREE.Line(arcGeom, arcMat);
    globeGroup.add(arcLine);

    // 8. Animated Delivery Pulse
    const pulseGeom = new THREE.SphereGeometry(0.08, 12, 12);
    const pulseMat = new THREE.MeshBasicMaterial({
      color: statusColorHex,
      transparent: true,
      opacity: 0.9,
    });
    const pulseMesh = new THREE.Mesh(pulseGeom, pulseMat);
    globeGroup.add(pulseMesh);

    scene.add(globeGroup);

    // Center the group slightly lower
    globeGroup.position.set(0, -0.2, 0);
    // Initial tilt to show the arc clearly
    globeGroup.rotation.x = 0.2;
    globeGroup.rotation.y = -0.4;

    // 9. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(statusColorHex, 2.5, 10);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // 10. Mouse Interaction
    let mouseX = 0;
    let targetRotationY = -0.4;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetRotationY = mouseX * 0.5 - 0.4;
    };

    window.addEventListener("mousemove", handleMouseMove);

    // 11. Animation loop
    let animationFrameId: number;
    let time = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      time += 0.01;

      // Base globe spin
      globeGroup.rotation.y += 0.003;

      // Mouse interactive tilt (lerp)
      globeGroup.rotation.y += (targetRotationY - (globeGroup.rotation.y % (Math.PI * 2))) * 0.02;

      // Animate the pulse particle along the delivery arc
      const progress = (time * 0.6) % 1.0;
      const pulsePosition = arcCurve.getPointAt(progress);
      pulseMesh.position.copy(pulsePosition);

      // Pulse glow pulsing size
      const scale = 1.0 + Math.sin(time * 10) * 0.2;
      pulseMesh.scale.set(scale, scale, scale);

      renderer.render(scene, camera);
    };

    animate();

    // 12. Resize handler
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
      innerGeom.dispose();
      innerMat.dispose();
      dottedGeom.dispose();
      dotsMaterial.dispose();
      colomboNode.geometry.dispose();
      colomboNode.material.dispose();
      destNode.geometry.dispose();
      destNode.material.dispose();
      arcGeom.dispose();
      arcMat.dispose();
      pulseGeom.dispose();
      pulseMat.dispose();
      renderer.dispose();
    };
  }, [available]);

  return (
    <div className="relative h-60 w-full rounded-2xl bg-kapruka-purple-soft/30 overflow-hidden flex flex-col items-center justify-center">
      {/* Canvas */}
      <div ref={containerRef} className="absolute inset-0 h-full w-full pointer-events-none" />

      {/* Floating Status Indicator */}
      <div className="absolute top-3 right-3 bg-white/70 backdrop-blur border border-kapruka-line px-2.5 py-1 rounded-full text-[10px] font-semibold text-kapruka-purple-deep z-10 uppercase tracking-wider">
        Route: Colombo ➔ {city}
      </div>
    </div>
  );
}
