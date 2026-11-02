"use client";

import { useEffect, useState } from "react";

export function CustomCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isPointer, setIsPointer] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Only enable on desktop mouse pointers
    if (window.matchMedia("(pointer: fine)").matches) {
      const handleMove = (e: MouseEvent) => {
        setPos({ x: e.clientX, y: e.clientY });
        if (!visible) setVisible(true);

        const target = e.target as HTMLElement | null;
        if (target) {
          const isInteractive = Boolean(
            target.closest("button") ||
              target.closest("a") ||
              target.closest("input") ||
              target.closest("textarea") ||
              target.closest(".interactive")
          );
          setIsPointer(isInteractive);
        }
      };

      const handleLeave = () => setVisible(false);
      const handleEnter = () => setVisible(true);

      window.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseleave", handleLeave);
      document.addEventListener("mouseenter", handleEnter);

      return () => {
        window.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseleave", handleLeave);
        document.removeEventListener("mouseenter", handleEnter);
      };
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed pointer-events-none z-50 transition-transform duration-75 ease-out"
      style={{
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        transform: `translate(-50%, -50%) scale(${isPointer ? 1.6 : 1})`,
      }}
    >
      <div
        className={`w-6 h-6 rounded-full border border-dark-accent/40 bg-dark-accent/10 transition-all duration-150 ${
          isPointer ? "border-dark-accent scale-125" : ""
        }`}
      />
    </div>
  );
}
