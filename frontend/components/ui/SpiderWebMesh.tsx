"use client";

import { useEffect, useRef } from "react";

interface Particle3D {
  x: number;
  y: number; // Document-level Y coordinate
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  baseAlpha: number;
}

export function SpiderWebMesh() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const getDocHeight = () =>
      Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        window.innerHeight * 5
      );

    let docHeight = getDocHeight();

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      docHeight = getDocHeight();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    // Scroll state tracking with smooth inertial lag
    let scrollY = window.scrollY || 0;
    let targetScrollY = window.scrollY || 0;
    let scrollVelocity = 0;

    const handleScroll = () => {
      targetScrollY = window.scrollY || window.pageYOffset || 0;
      docHeight = getDocHeight();
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Mouse coordinates & 3D camera tilt
    let mouseX = -1000;
    let mouseY = -1000;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let currentTiltX = 0;
    let currentTiltY = 0;

    const handlePointerMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const normX = (e.clientX / width) * 2 - 1;
      const normY = (e.clientY / height) * 2 - 1;
      targetTiltX = normX * 24;
      targetTiltY = normY * 24;
    };

    const handlePointerLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
      targetTiltX = 0;
      targetTiltY = 0;
    };

    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave);

    // Distribute particles across the entire height of the page
    // ~140 on mobile, ~220 on desktop so there is a rich web continuously down the whole page!
    const particleCount = width < 768 ? 130 : 210;
    const particles: Particle3D[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * docHeight, // Distributed across full document height
        z: Math.random() * 240 - 120, // 3D depth
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        vz: (Math.random() - 0.5) * 0.3,
        radius: Math.random() * 1.6 + 1.2,
        baseAlpha: Math.random() * 0.35 + 0.45,
      });
    }

    const focalLength = 300;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Smooth camera tilt & scroll interpolation
      currentTiltX += (targetTiltX - currentTiltX) * 0.06;
      currentTiltY += (targetTiltY - currentTiltY) * 0.06;

      const prevScrollY = scrollY;
      scrollY += (targetScrollY - scrollY) * 0.15;
      scrollVelocity = scrollY - prevScrollY;

      const centerX = width / 2;
      const centerY = height / 2;

      // Project particles to 2D viewport coordinates relative to current scroll
      const visibleProjected: { px: number; py: number; scale: number; p: Particle3D }[] = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Particle physics drift
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        // Boundaries wrap across full document dimensions
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;
        if (p.y < -50) p.y = docHeight + 50;
        if (p.y > docHeight + 50) p.y = -50;
        if (p.z < -120) p.z = 120;
        if (p.z > 120) p.z = -120;

        // Y coordinate in current viewport (scrolled with page!)
        const viewportY = p.y - scrollY;

        // Cull particles that are outside the visible viewport buffer for max performance
        if (viewportY < -120 || viewportY > height + 120) {
          continue;
        }

        // Perspective projection with 3D camera tilt and scroll momentum
        const scale = focalLength / (focalLength + p.z);
        const px = (p.x - centerX) * scale + centerX + (currentTiltX * (p.z + 120)) / 240;
        const py =
          (viewportY - centerY) * scale +
          centerY +
          (currentTiltY * (p.z + 120)) / 240 -
          scrollVelocity * 0.6 * scale;

        // Interactive cursor repulsion/attraction
        if (mouseX > 0 && mouseY > 0) {
          const dx = px - mouseX;
          const dy = py - mouseY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 1) {
            const force = (150 - dist) / 150;
            p.x += (dx / dist) * force * 1.1;
            p.y += (dy / dist) * force * 1.1;
          }
        }

        visibleProjected.push({ px, py, scale, p });
      }

      // Draw connecting spider-web strands between visible particles
      const maxDist = 125;
      const count = visibleProjected.length;

      for (let i = 0; i < count; i++) {
        const p1 = visibleProjected[i];

        for (let j = i + 1; j < count; j++) {
          const p2 = visibleProjected[j];
          const dx = p1.px - p2.px;
          const dy = p1.py - p2.py;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.38 * Math.min(p1.scale, p2.scale);
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(p2.px, p2.py);
            ctx.strokeStyle = `rgba(184, 243, 107, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Connect magnetic strands from cursor to nearby particles
        if (mouseX > 0 && mouseY > 0) {
          const cdx = p1.px - mouseX;
          const cdy = p1.py - mouseY;
          const cdist = Math.sqrt(cdx * cdx + cdy * cdy);
          if (cdist < 160) {
            const cursorAlpha = (1 - cdist / 160) * 0.7 * p1.scale;
            ctx.beginPath();
            ctx.moveTo(p1.px, p1.py);
            ctx.lineTo(mouseX, mouseY);
            ctx.strokeStyle = `rgba(184, 243, 107, ${cursorAlpha})`;
            ctx.lineWidth = 1.1;
            ctx.stroke();
          }
        }

        // Draw glowing particle node
        const nodeAlpha = p1.p.baseAlpha * Math.min(p1.scale, 1.4);
        ctx.beginPath();
        ctx.arc(p1.px, p1.py, Math.max(1, p1.p.radius * p1.scale), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184, 243, 107, ${nodeAlpha})`;
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseleave", handlePointerLeave);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[1] opacity-90 select-none"
      aria-hidden="true"
    />
  );
}
