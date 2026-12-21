"use client";

import React from "react";
import { JupiterUniverse3D } from "@/components/three/JupiterUniverse3D";

interface JupiterPlanetProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showOrbitingBooks?: boolean;
  bookCovers?: string[];
  cameraZoom?: number;
}

const SIZE_MAP = {
  sm: "w-44 h-44 sm:w-52 sm:h-52",
  md: "w-64 h-64 sm:w-80 sm:h-80",
  lg: "w-80 h-80 sm:w-[400px] sm:h-[400px]",
  xl: "w-full h-[360px] sm:h-[440px] lg:h-[520px]",
};

export function JupiterPlanet({
  size = "lg",
  className = "",
  showOrbitingBooks = true,
  bookCovers = [],
  cameraZoom = 1,
}: JupiterPlanetProps) {
  return (
    <div
      className={`relative flex items-center justify-center ${SIZE_MAP[size]} ${className}`}
    >
      {/* Ambient pearlescent light aura behind 3D canvas */}
      <div
        className="pointer-events-none absolute inset-6 rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(230,166,200,0.48) 0%, rgba(185,161,230,0.42) 48%, rgba(255,255,255,0) 76%)",
        }}
      />
      <JupiterUniverse3D
        className="w-full h-full relative z-10"
        bookCovers={showOrbitingBooks ? bookCovers : []}
        interactive={true}
        cameraZoom={cameraZoom}
        variant={size === "xl" ? "hero" : size === "md" ? "intro" : "compact"}
      />
    </div>
  );
}
