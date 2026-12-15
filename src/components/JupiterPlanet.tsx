"use client";

import React from "react";

interface JupiterPlanetProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  showOrbitingBooks?: boolean;
}

const SIZE_CLASSES = {
  sm: "w-28 h-28",
  md: "w-52 h-52",
  lg: "w-72 h-72 sm:w-88 sm:h-88",
  xl: "w-80 h-80 sm:w-[420px] sm:h-[420px]",
};

export function JupiterPlanet({
  size = "lg",
  className = "",
  showOrbitingBooks = true,
}: JupiterPlanetProps) {
  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      {/* Ambient soft pastel aura */}
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(230,166,200,0.45) 0%, rgba(185,161,230,0.35) 45%, rgba(255,255,255,0) 75%)",
        }}
      />

      {/* Tilted luminous outer orbital ring */}
      <div
        className="absolute w-[132%] h-[42%] rounded-[100%] border-2 border-[#B9A1E6]/45"
        style={{
          transform: "rotate(-16deg)",
          boxShadow:
            "0 0 28px rgba(185, 161, 230, 0.32), inset 0 0 18px rgba(230, 166, 200, 0.25)",
        }}
      />

      {/* Planet sphere with Jupiter atmospheric bands in light violet/lavender/rose */}
      <div
        className="relative w-[76%] h-[76%] rounded-full overflow-hidden shadow-[0_24px_60px_-15px_rgba(167,124,195,0.45)] border border-white/60"
        style={{
          background:
            "radial-gradient(circle at 30% 28%, #FFFFFF 0%, #F5ECFA 22%, #D8C4F2 48%, #B9A1E6 72%, #A77CC3 100%)",
        }}
      >
        {/* Atmospheric horizontal bands */}
        <svg
          viewBox="0 0 200 200"
          className="absolute inset-0 w-full h-full opacity-75 mix-blend-multiply"
        >
          <defs>
            <linearGradient id="jupBand1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E6A6C8" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#B9A1E6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#A77CC3" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id="jupBand2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#A77CC3" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#E6A6C8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#B9A1E6" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <path
            d="M-10,44 Q60,34 115,48 T215,42 L215,58 Q145,68 90,54 T-10,58 Z"
            fill="url(#jupBand1)"
          />
          <path
            d="M-10,76 Q55,88 120,72 T215,82 L215,96 Q135,104 75,90 T-10,94 Z"
            fill="url(#jupBand2)"
          />
          <path
            d="M-10,114 Q70,104 130,118 T215,112 L215,129 Q140,136 80,124 T-10,128 Z"
            fill="url(#jupBand1)"
          />
          <path
            d="M-10,148 Q65,156 125,144 T215,152 L215,164 Q130,170 65,158 T-10,162 Z"
            fill="url(#jupBand2)"
          />
          {/* Signature subtle rose Great Spot */}
          <ellipse
            cx="128"
            cy="122"
            rx="18"
            ry="10"
            fill="#E6A6C8"
            fillOpacity="0.58"
          />
        </svg>

        {/* Glassy highlight rim */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 55%)",
          }}
        />
      </div>

      {/* Front ring arc overlapping planet */}
      <div
        className="absolute w-[132%] h-[42%] rounded-[100%] border-b-2 border-[#E6A6C8]/75"
        style={{
          transform: "rotate(-16deg)",
          clipPath: "inset(50% 0 0 0)",
        }}
      />

      {/* Four-point star sparkle inspired by Bannier.jpeg */}
      <svg
        viewBox="0 0 32 32"
        className="absolute -top-1 right-4 w-7 h-7 text-[#A77CC3]/80 animate-pulse"
        fill="currentColor"
      >
        <path d="M16 0 L19 13 L32 16 L19 19 L16 32 L13 19 L0 16 L13 13 Z" />
      </svg>

      {showOrbitingBooks && (
        <div className="absolute inset-0 animate-slow-orbit">
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-5 h-7 rounded-sm bg-white/95 border border-[#B9A1E6]/50 shadow-md rotate-12" />
          <div className="absolute bottom-3 -left-1 w-4 h-6 rounded-sm bg-[#F5F4F8] border border-[#E6A6C8]/60 shadow-md -rotate-12" />
          <div className="absolute bottom-6 -right-1 w-5 h-7 rounded-sm bg-white/95 border border-[#A77CC3]/50 shadow-md rotate-6" />
        </div>
      )}
    </div>
  );
}
