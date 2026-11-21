"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface AIAvatar3DProps {
  name?: string;
}

export function AIAvatar3D({ name = "Rushikesh Kothawade" }: AIAvatar3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Viewport dimensions
    const width = container.clientWidth || 440;
    const height = container.clientHeight || 480;

    // --- Scene & Perspective Camera ---
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.4);

    // --- High-Performance WebGL Renderer ---
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // --- Soft, Balanced Studio Lighting ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaee, 1.2);
    keyLight.position.set(0.8, 1.5, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.PointLight(0x00f0ff, 0.9, 8);
    fillLight.position.set(2.0, -1.0, 2.0);
    scene.add(fillLight);

    const limeAccent = new THREE.PointLight(0xb8f36b, 1.1, 8);
    limeAccent.position.set(-2.0, 1.0, 2.0);
    scene.add(limeAccent);

    // --- Avatar 3D Mesh Group ---
    const avatarGroup = new THREE.Group();
    scene.add(avatarGroup);

    // --- Load User's Selected Avatar Image ---
    const textureLoader = new THREE.TextureLoader();
    let avatarMesh: THREE.Mesh | null = null;

    textureLoader.load(
      "/rushikesh_avatar_perfect.jpg",
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;

        const geo = new THREE.PlaneGeometry(2.8, 2.8, 1, 1);

        const mat = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.45,
          metalness: 0.05,
          side: THREE.FrontSide,
        });

        avatarMesh = new THREE.Mesh(geo, mat);
        avatarMesh.position.set(0, 0, 0);
        avatarGroup.add(avatarMesh);
      },
      undefined,
      (err) => {
        console.error("Failed to load avatar texture:", err);
      }
    );

    // --- Floating 3D Cyber Particles (Quantum Data Dust) ---
    const particleCount = 32;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = 1.3 + Math.random() * 0.9;
      const angle = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 2.6;

      particlePositions[i * 3] = Math.cos(angle) * radius;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = (Math.random() - 0.4) * 1.5;
      particleSpeeds[i] = 0.5 + Math.random() * 1.0;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xb8f36b,
      size: 0.034,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    // --- Smooth Dynamic Animation Loop (Zero Cursor Responsiveness) ---
    let animationFrameId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsed = clock.getElapsedTime();

      // Gentle, subtle organic idle sway and breathing
      const idleYaw = Math.sin(elapsed * 0.6) * 0.04;
      const idlePitch = Math.cos(elapsed * 0.5) * 0.025;

      if (avatarMesh) {
        avatarMesh.rotation.y = idleYaw;
        avatarMesh.rotation.x = idlePitch;
        avatarMesh.rotation.z = 0;

        // Lifelike breathing motion
        const breath = Math.sin(elapsed * 2.2) * 0.012;
        avatarMesh.position.y = breath;
        const breathScale = 1 + Math.sin(elapsed * 2.2) * 0.004;
        avatarMesh.scale.set(breathScale, breathScale, breathScale);
      }

      // Orbiting 3D Cyber Particles
      particles.rotation.y = elapsed * 0.035;
      particles.rotation.x = elapsed * 0.015;

      const posArr = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += Math.sin(elapsed * particleSpeeds[i]) * 0.0005;
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      renderer.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (avatarMesh) {
        avatarMesh.geometry.dispose();
        if (Array.isArray(avatarMesh.material)) {
          avatarMesh.material.forEach((m) => m.dispose());
        } else {
          avatarMesh.material.dispose();
        }
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[500px] flex flex-col items-center justify-center select-none">
      {/* Subtle ambient emerald radial aura in background */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-[#B8F36B]/20 via-[#00F0FF]/15 to-transparent blur-3xl opacity-80" />
      </div>

      {/* WebGL 3D Canvas Mount */}
      <div
        ref={mountRef}
        className="relative z-10 w-full h-full flex items-center justify-center touch-none rounded-2xl overflow-hidden shadow-2xl"
        title={`${name} AI Avatar`}
      />
    </div>
  );
}