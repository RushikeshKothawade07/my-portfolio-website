"use client";

import { useEffect, useRef } from "react";

interface Node {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  radius: number;
  isCenter?: boolean;
  accent?: boolean;
}

interface Edge {
  from: string;
  to: string;
  speed: number;
  progress: number;
  color?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
}

export function SystemNetworkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let dpr = window.devicePixelRatio || 1;

    let displayWidth = canvas.parentElement?.clientWidth || 520;
    let displayHeight = canvas.parentElement?.clientHeight || 460;

    const setupDimensions = () => {
      if (!canvas || !canvas.parentElement) return;
      displayWidth = canvas.parentElement.clientWidth;
      displayHeight = canvas.parentElement.clientHeight;
      dpr = window.devicePixelRatio || 1;

      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
      ctx.scale(dpr, dpr);
    };

    setupDimensions();
    window.addEventListener("resize", setupDimensions);

    // Mouse coordinates
    let mouseX = -1000;
    let mouseY = -1000;
    let hoveredNodeId: string | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;

      // Check hovered node
      hoveredNodeId = null;
      for (const node of nodes) {
        const dx = node.x - mouseX;
        const dy = node.y - mouseY;
        if (Math.sqrt(dx * dx + dy * dy) < node.radius + 14) {
          hoveredNodeId = node.id;
          break;
        }
      }
    };

    const handleMouseLeave = () => {
      mouseX = -1000;
      mouseY = -1000;
      hoveredNodeId = null;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    // Skills, portfolio tech stacks & systems pool - randomly distributed on every refresh!
    const SKILLS_TECH_POOL = [
      { id: "vertex", label: "Vertex AI", sub: "Gemini 1.5 Pro", accent: true },
      { id: "fastapi", label: "FastAPI", sub: "Async Microservice", accent: true },
      { id: "bigquery", label: "BigQuery", sub: "Vector Embeddings", accent: false },
      { id: "pytorch", label: "PyTorch", sub: "Deep Learning", accent: true },
      { id: "python", label: "Python", sub: "Core Architecture", accent: true },
      { id: "docker", label: "Docker", sub: "Containerization", accent: false },
      { id: "redis", label: "Redis", sub: "Distributed Pub/Sub", accent: false },
      { id: "langchain", label: "LangChain", sub: "Tool Integration", accent: true },
      { id: "rag", label: "Agentic RAG", sub: "Dense + BM25", accent: true },
      { id: "pydantic", label: "Pydantic V2", sub: "Schema Determinism", accent: false },
      { id: "langfuse", label: "Langfuse", sub: "Tracing & Telemetry", accent: false },
      { id: "gcp", label: "GCP Cloud", sub: "Cloud Run & Vertex", accent: true },
      { id: "aws", label: "AWS ML", sub: "SageMaker & S3", accent: false },
      { id: "scikit", label: "Scikit-Learn", sub: "Statistical ML", accent: false },
      { id: "bidcraft", label: "BidCraft", sub: "Multi-Agent RFP", accent: true },
      { id: "whisper", label: "Whisper AI", sub: "Speech-to-Text", accent: false },
      { id: "sql", label: "SQL & ETL", sub: "Data Pipelines", accent: false },
      { id: "huggingface", label: "Hugging Face", sub: "Open Source LLMs", accent: true },
      { id: "chromadb", label: "ChromaDB", sub: "Vector Store", accent: false },
      { id: "multiagent", label: "Multi-Agent", sub: "Cyclic Critique", accent: true },
      { id: "bm25", label: "BM25 Search", sub: "Keyword Retrieval", accent: false },
      { id: "pptx", label: "python-pptx", sub: "Deck Synthesis", accent: false },
      { id: "asyncio", label: "AsyncIO", sub: "Concurrency Loops", accent: false },
      { id: "cross_enc", label: "Cross-Encoder", sub: "Neural Re-Ranking", accent: false },
      { id: "reflection", label: "Self-Reflection", sub: "Hallucination Check", accent: true },
    ];

    // Shuffle tech pool randomly on every refresh
    const shuffled = [...SKILLS_TECH_POOL].sort(() => 0.5 - Math.random());
    const selectedSatellites = shuffled.slice(0, 7);

    // Symmetrical geometric layout around center
    const positions = [
      { relX: 0.78, relY: 0.28, radius: 7 },
      { relX: 0.22, relY: 0.26, radius: 6 },
      { relX: 0.16, relY: 0.68, radius: 6 },
      { relX: 0.50, relY: 0.82, radius: 6 },
      { relX: 0.82, relY: 0.68, radius: 6 },
      { relX: 0.35, relY: 0.12, radius: 5 },
      { relX: 0.66, relY: 0.12, radius: 5 },
    ];

    // Organic subtle jitter per load
    const jitter = () => (Math.random() - 0.5) * 0.02;

    // Anchor LangGraph as the center node
    const nodes: Node[] = [
      {
        id: "core",
        label: "LangGraph",
        sub: "Orchestration Engine",
        x: displayWidth * (0.5 + jitter()),
        y: displayHeight * (0.48 + jitter()),
        baseX: displayWidth * 0.5,
        baseY: displayHeight * 0.48,
        radius: 11,
        isCenter: true,
        accent: true,
      },
      ...selectedSatellites.map((s, idx) => {
        const pos = positions[idx];
        return {
          id: s.id,
          label: s.label,
          sub: s.sub,
          x: displayWidth * (pos.relX + jitter()),
          y: displayHeight * (pos.relY + jitter()),
          baseX: displayWidth * pos.relX,
          baseY: displayHeight * pos.relY,
          radius: pos.radius,
          accent: s.accent,
        };
      })
    ];

    const satelliteIds = selectedSatellites.map((s) => s.id);
    const edges: Edge[] = [
      { from: satelliteIds[1], to: "core", speed: 0.007, progress: Math.random() },
      { from: satelliteIds[2], to: satelliteIds[1], speed: 0.005, progress: Math.random() },
      { from: "core", to: satelliteIds[0], speed: 0.009, progress: Math.random() },
      { from: satelliteIds[0], to: satelliteIds[4], speed: 0.008, progress: Math.random() },
      { from: "core", to: satelliteIds[3], speed: 0.006, progress: Math.random() },
      { from: satelliteIds[3], to: satelliteIds[2], speed: 0.005, progress: Math.random() },
      { from: "core", to: satelliteIds[5], speed: 0.005, progress: Math.random() },
      { from: satelliteIds[0], to: satelliteIds[6], speed: 0.006, progress: Math.random() },
      { from: satelliteIds[4], to: satelliteIds[3], speed: 0.007, progress: Math.random() },
    ];

    // Background ambient particles
    const particles: Particle[] = Array.from({ length: 28 }, () => ({
      x: Math.random() * displayWidth,
      y: Math.random() * displayHeight,
      vx: (Math.random() - 0.5) * 0.2,
      vy: (Math.random() - 0.5) * 0.2,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.3 + 0.1,
    }));

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, displayWidth, displayHeight);

      // 1. Draw subtle ambient radial glow in center
      const centerGlow = ctx.createRadialGradient(
        displayWidth * 0.5,
        displayHeight * 0.48,
        10,
        displayWidth * 0.5,
        displayHeight * 0.48,
        displayWidth * 0.45
      );
      centerGlow.addColorStop(0, "rgba(184, 243, 107, 0.08)");
      centerGlow.addColorStop(0.5, "rgba(184, 243, 107, 0.02)");
      centerGlow.addColorStop(1, "transparent");
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, displayWidth, displayHeight);

      // 2. Ambient dust particles
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = displayWidth;
        if (p.x > displayWidth) p.x = 0;
        if (p.y < 0) p.y = displayHeight;
        if (p.y > displayHeight) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(184, 243, 107, ${p.alpha})`;
        ctx.fill();
      });

      // 3. Update node positions with smooth floating physics
      nodes.forEach((node, i) => {
        const floatOffset = Math.sin(time + i * 1.3) * 3.5;
        const targetX = node.baseX;
        const targetY = node.baseY + floatOffset;

        // Subtle mouse repulsion / attraction
        const dx = node.x - mouseX;
        const dy = node.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130 && dist > 0) {
          const force = (130 - dist) / 130;
          node.x += (dx / dist) * force * 3;
          node.y += (dy / dist) * force * 3;
        }

        // Return smoothly to base
        node.x += (targetX - node.x) * 0.06;
        node.y += (targetY - node.y) * 0.06;
      });

      // 4. Draw circuit lines / edges
      edges.forEach((edge) => {
        const fromNode = nodes.find((n) => n.id === edge.from);
        const toNode = nodes.find((n) => n.id === edge.to);
        if (!fromNode || !toNode) return;

        const isHighlighted =
          hoveredNodeId === edge.from ||
          hoveredNodeId === edge.to ||
          (hoveredNodeId === null && (edge.from === "core" || edge.to === "core"));

        // Draw Line
        ctx.beginPath();
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
        ctx.strokeStyle = isHighlighted
          ? "rgba(184, 243, 107, 0.35)"
          : "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = isHighlighted ? 1.5 : 1;
        ctx.stroke();

        // Animated traveling data packet
        edge.progress = (edge.progress + edge.speed) % 1;
        const packetX = fromNode.x + (toNode.x - fromNode.x) * edge.progress;
        const packetY = fromNode.y + (toNode.y - fromNode.y) * edge.progress;

        // Packet glow halo
        ctx.beginPath();
        ctx.arc(packetX, packetY, isHighlighted ? 3.5 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "#B8F36B";
        ctx.shadowColor = "#B8F36B";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0; // reset
      });

      // 5. Draw Nodes
      nodes.forEach((node) => {
        const isHovered = hoveredNodeId === node.id;

        // Outer pulse ring for center hub
        if (node.isCenter) {
          const pulseRadius = node.radius + 6 + Math.sin(time * 2.5) * 3;
          ctx.beginPath();
          ctx.arc(node.x, node.y, pulseRadius, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(184, 243, 107, 0.3)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Outer glow
        const glowRadius = node.radius * (isHovered ? 2.8 : 2.2);
        const nodeGlow = ctx.createRadialGradient(
          node.x,
          node.y,
          node.radius * 0.5,
          node.x,
          node.y,
          glowRadius
        );
        nodeGlow.addColorStop(
          0,
          node.accent
            ? "rgba(184, 243, 107, 0.4)"
            : "rgba(255, 255, 255, 0.15)"
        );
        nodeGlow.addColorStop(1, "transparent");
        ctx.fillStyle = nodeGlow;
        ctx.beginPath();
        ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Node Solid Core
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fillStyle = node.accent ? "#B8F36B" : "#1A1D1A";
        ctx.strokeStyle = node.accent ? "#CCFF80" : "rgba(255, 255, 255, 0.25)";
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();

        // Node Inner Dot if not center
        if (!node.accent) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
          ctx.fillStyle = "#B8F36B";
          ctx.fill();
        }

        // Labels
        ctx.font = `600 11px 'JetBrains Mono', monospace`;
        ctx.fillStyle = isHovered || node.accent ? "#F9FAFB" : "#E5E7EB";
        ctx.textAlign = "center";
        ctx.fillText(node.label, node.x, node.y - (node.radius + 7));

        ctx.font = `400 9px 'JetBrains Mono', monospace`;
        ctx.fillStyle = isHovered ? "#B8F36B" : "#9CA3AF";
        ctx.fillText(node.sub, node.x, node.y + (node.radius + 14));
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", setupDimensions);
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="relative w-full h-[390px] sm:h-[440px] lg:h-[480px] rounded-2xl border border-[#222622] bg-[#121312]/70 backdrop-blur-md overflow-hidden flex items-center justify-center shadow-2xl shadow-black/40 group">
      <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" />
    </div>
  );
}
