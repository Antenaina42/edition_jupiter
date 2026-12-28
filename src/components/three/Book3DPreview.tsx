"use client";

import React from "react";
import Image from "next/image";

interface Book3DPreviewProps {
  title: string;
  authorName?: string;
  coverImageUrl: string;
  spineImageUrl?: string | null;
  backCoverImageUrl?: string | null;
  size?: "sm" | "md" | "lg";
  flipped?: boolean;
  interactiveHover?: boolean;
  className?: string;
}

const DIMENSIONS = {
  sm: { width: 88, height: 126, depth: 18 },
  md: { width: 144, height: 206, depth: 24 },
  lg: { width: 176, height: 252, depth: 28 },
} as const;

export function Book3DPreview({
  title,
  authorName,
  coverImageUrl,
  spineImageUrl,
  backCoverImageUrl,
  size = "md",
  flipped = false,
  interactiveHover = true,
  className = "",
}: Book3DPreviewProps) {
  const { width, height, depth } = DIMENSIONS[size];
  const halfDepth = depth / 2;
  const pageDepth = Math.max(10, depth - 4);
  const pageHeight = height - 6;

  // Positive rotateY swings the LEFT spine (-X) forward toward the viewer so both
  // Front Cover and real Spine are clearly visible in true 3D.
  const restTransform = flipped
    ? "rotateY(152deg) rotateX(4deg)"
    : "rotateY(26deg) rotateX(5deg)";

  return (
    <div
      className={`relative flex flex-col items-center justify-center select-none ${className}`}
      style={{ perspective: "1200px" }}
    >
      <div
        className={`relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          interactiveHover && !flipped
            ? "group-hover:[transform:rotateY(35deg)_rotateX(3deg)_translateY(-6px)]"
            : ""
        }`}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transformStyle: "preserve-3d",
          transform: restTransform,
        }}
      >
        {/* 1. FRONT COVER (+Z) */}
        <div
          className="absolute inset-0 overflow-hidden rounded-r-[5px] rounded-l-[2px] bg-white border border-white/80"
          style={{
            transform: `translateZ(${halfDepth}px)`,
            backfaceVisibility: "hidden",
            boxShadow:
              "inset 5px 0 10px rgba(25,18,40,0.16), 0 14px 32px -12px rgba(36,24,58,0.34)",
          }}
        >
          <Image
            src={coverImageUrl}
            alt={title}
            fill
            unoptimized
            sizes={`${width + 30}px`}
            className="object-cover"
          />
          {/* Subtle laminated spine crease & gallery gloss */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.28) 0%, rgba(0,0,0,0.14) 2.5%, rgba(255,255,255,0.18) 5.5%, rgba(255,255,255,0) 14%, rgba(255,255,255,0.06) 72%, rgba(255,255,255,0.16) 100%)",
            }}
          />
        </div>

        {/* 2. REAL 3D SPINE / TRANCHE (-X, left side) */}
        <div
          className="absolute top-0 left-0 overflow-hidden rounded-l-[2px]"
          style={{
            width: `${depth}px`,
            height: `${height}px`,
            transform: `translateX(${-halfDepth}px) rotateY(-90deg)`,
            backfaceVisibility: "hidden",
            background:
              "linear-gradient(180deg, #B99CE4 0%, #9E72BF 52%, #C991C2 100%)",
            boxShadow:
              "inset 0 0 6px rgba(28,20,44,0.22), inset 2px 0 4px rgba(255,255,255,0.28)",
          }}
        >
          {spineImageUrl ? (
            <div className="relative w-full h-full">
              <Image
                src={spineImageUrl}
                alt={`Tranche de ${title}`}
                fill
                unoptimized
                sizes="40px"
                className="object-cover"
              />
              {/* Cylindrical soft highlight on spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.22) 25%, rgba(255,255,255,0.04) 70%, rgba(0,0,0,0.22) 100%)",
                }}
              />
            </div>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-between py-2.5 px-0.5 text-white/95">
              <span className="w-2.5 h-[1px] bg-white/60" />
              <span
                className="text-[7px] font-bold tracking-wider uppercase truncate max-h-[72%]"
                style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
              >
                {title.slice(0, 26)}
              </span>
              <span className="text-[6px] font-extrabold tracking-widest opacity-85">
                JT
              </span>
            </div>
          )}
        </div>

        {/* 3. REAL 3D BACK COVER / 4e DE COUVERTURE (-Z) */}
        <div
          className="absolute inset-0 overflow-hidden rounded-l-[5px] rounded-r-[2px] border border-[#A77CC3]/25"
          style={{
            transform: `rotateY(180deg) translateZ(${halfDepth}px)`,
            backfaceVisibility: "hidden",
            background:
              "linear-gradient(155deg, #FAF7FE 0%, #F1E9FA 55%, #F8ECF5 100%)",
            boxShadow: "0 14px 32px -12px rgba(36,24,58,0.28)",
          }}
        >
          {backCoverImageUrl ? (
            <Image
              src={backCoverImageUrl}
              alt={`4e de couverture de ${title}`}
              fill
              unoptimized
              sizes={`${width + 30}px`}
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full p-3.5 flex flex-col items-center justify-between text-center">
              <span className="text-[7px] font-bold uppercase tracking-[0.2em] text-[#8B61B0]">
                Maison d&apos;Édition Jupiter
              </span>
              <div className="space-y-1.5 px-1">
                <p className="font-editorial text-[11px] font-bold text-[#1C1824] line-clamp-3 leading-snug">
                  {title}
                </p>
                {authorName && (
                  <p className="text-[9px] italic text-[#625B70] line-clamp-1">
                    {authorName}
                  </p>
                )}
              </div>
              <div className="space-y-1">
                <div className="w-8 h-[1px] bg-[#A77CC3]/45 mx-auto" />
                <p className="text-[7px] font-semibold tracking-wider text-[#8B61B0]">
                  Impact. Innovative. Intellectual.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 4. RIGHT CREAM PAPER PAGES EDGE (+X) */}
        <div
          aria-hidden="true"
          className="absolute right-0"
          style={{
            top: "3px",
            width: `${pageDepth}px`,
            height: `${pageHeight}px`,
            transform: `translateX(${pageDepth / 2 - 2}px) rotateY(90deg)`,
            backfaceVisibility: "hidden",
            background:
              "repeating-linear-gradient(90deg, #FDFBF5 0px, #FDFBF5 1.5px, #E9E2D1 2px, #F5EFE2 3.5px)",
            boxShadow: "inset 0 0 5px rgba(56,42,78,0.18)",
          }}
        />

        {/* 5. TOP PAPER PAGES EDGE (-Y) */}
        <div
          aria-hidden="true"
          className="absolute top-0"
          style={{
            left: "2px",
            width: `${width - 4}px`,
            height: `${pageDepth}px`,
            transform: `translateY(${-pageDepth / 2 + 2}px) rotateX(90deg)`,
            backfaceVisibility: "hidden",
            background:
              "repeating-linear-gradient(180deg, #FDFBF5 0px, #FDFBF5 1.5px, #EBE4D4 2.5px)",
          }}
        />

        {/* 6. BOTTOM PAPER PAGES EDGE (+Y) */}
        <div
          aria-hidden="true"
          className="absolute bottom-0"
          style={{
            left: "2px",
            width: `${width - 4}px`,
            height: `${pageDepth}px`,
            transform: `translateY(${pageDepth / 2 - 2}px) rotateX(-90deg)`,
            backfaceVisibility: "hidden",
            background: "#ECE5D7",
          }}
        />
      </div>

      {/* Soft Sculptural Studio Contact Shadow & Marble Plinth */}
      <div
        aria-hidden="true"
        className="mt-3 rounded-full transition-transform duration-500 group-hover:scale-x-95"
        style={{
          width: `${Math.round(width * 1.12)}px`,
          height: size === "sm" ? "8px" : "12px",
          background:
            "radial-gradient(ellipse at center, rgba(48,30,78,0.28) 0%, rgba(139,97,176,0.14) 50%, rgba(255,255,255,0) 76%)",
        }}
      />
    </div>
  );
}
