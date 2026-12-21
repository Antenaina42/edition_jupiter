"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { RotateCcw } from "lucide-react";

interface Book3DViewerProps {
  coverImageUrl: string;
  title: string;
  authorName: string;
  categoryName: string;
  className?: string;
}

function createPagesEdgeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FCF8F0";
  ctx.fillRect(0, 0, 128, 512);
  for (let x = 0; x < 128; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "#E6DEC9" : "#F4EFE3";
    ctx.fillRect(x, 0, 1.6, 512);
  }
  // Subtle depth shadow near cover hinges
  const edgeGrad = ctx.createLinearGradient(0, 0, 128, 0);
  edgeGrad.addColorStop(0, "rgba(60, 45, 85, 0.16)");
  edgeGrad.addColorStop(0.12, "rgba(60, 45, 85, 0)");
  edgeGrad.addColorStop(0.88, "rgba(60, 45, 85, 0)");
  edgeGrad.addColorStop(1, "rgba(60, 45, 85, 0.16)");
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, 128, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpineTexture(title: string, authorName: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 128, 768);
  grad.addColorStop(0, "#B99DE5");
  grad.addColorStop(0.5, "#A77CC3");
  grad.addColorStop(1, "#C992C2");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 768);

  // Specular spine curve highlight
  const spec = ctx.createLinearGradient(0, 0, 128, 0);
  spec.addColorStop(0, "rgba(255,255,255,0.28)");
  spec.addColorStop(0.2, "rgba(255,255,255,0.06)");
  spec.addColorStop(0.82, "rgba(28,24,36,0.12)");
  spec.addColorStop(1, "rgba(28,24,36,0.28)");
  ctx.fillStyle = spec;
  ctx.fillRect(0, 0, 128, 768);

  // Subtle decorative gold-white lines
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.fillRect(24, 54, 80, 2);
  ctx.fillRect(24, 670, 80, 2);

  // Vertical title along spine
  ctx.save();
  ctx.translate(64, 360);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const shortTitle = title.length > 34 ? `${title.slice(0, 33)}…` : title;
  ctx.fillText(shortTitle, 0, -4);
  ctx.font = "500 13px Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.82)";
  const shortAuthor =
    authorName.length > 28 ? `${authorName.slice(0, 27)}…` : authorName;
  ctx.fillText(shortAuthor.toUpperCase(), 0, 22);
  ctx.restore();

  // Bottom Jupiter imprint mark
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 13px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("JUPITER", 64, 718);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackCoverTexture(
  title: string,
  authorName: string,
  categoryName: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, 512, 768);
  bg.addColorStop(0, "#FAF7FE");
  bg.addColorStop(0.55, "#F3ECFA");
  bg.addColorStop(1, "#F8ECF5");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = "rgba(167, 124, 195, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 456, 712);

  ctx.fillStyle = "#8C63AD";
  ctx.font = "700 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(categoryName.toUpperCase(), 256, 118);

  ctx.fillStyle = "#1C1824";
  ctx.font = "700 28px Georgia, serif";
  const words = title.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (cand.length <= 22) cur = cand;
    else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  lines.slice(0, 4).forEach((l, idx) => {
    ctx.fillText(l, 256, 220 + idx * 38);
  });

  ctx.fillStyle = "#625B70";
  ctx.font = "italic 18px Georgia, serif";
  ctx.fillText(`Par ${authorName}`, 256, 405);

  ctx.fillStyle = "rgba(167, 124, 195, 0.4)";
  ctx.fillRect(196, 460, 120, 1.5);

  // Subtle Jupiter orbit emblem
  ctx.save();
  ctx.translate(256, 555);
  ctx.strokeStyle = "#A77CC3";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 14, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#1C1824";
  ctx.font = "700 14px Arial, sans-serif";
  ctx.fillText("MAISON D'ÉDITION JUPITER", 256, 650);
  ctx.fillStyle = "#8C63AD";
  ctx.font = "500 12px Arial, sans-serif";
  ctx.fillText("Impact. Innovative. Intellectual.", 256, 678);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, "rgba(44, 28, 70, 0.24)");
  grad.addColorStop(0.55, "rgba(109, 71, 142, 0.10)");
  grad.addColorStop(1, "rgba(109, 71, 142, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export function Book3DViewer({
  coverImageUrl,
  title,
  authorName,
  categoryName,
  className = "",
}: Book3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const resetSignalRef = useRef(0);
  const [fallback, setFallback] = useState(false);

  const handleReset = () => {
    resetSignalRef.current += 1;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0.08, 4.9);

    // Gallery lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xeee6fa, 1.38);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffcf8, 1.15);
    key.position.set(3.5, 4.2, 5.2);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe6a6c8, 0.85);
    rim.position.set(-4.0, 2.0, -3.5);
    scene.add(rim);

    const fill = new THREE.DirectionalLight(0xb9a1e6, 0.65);
    fill.position.set(-3.0, -2.5, 3.0);
    scene.add(fill);

    const disposables: { dispose: () => void }[] = [];

    const pagesTex = createPagesEdgeTexture();
    const spineTex = createSpineTexture(title, authorName);
    const backTex = createBackCoverTexture(title, authorName, categoryName);
    const shadowTex = createGroundShadowTexture();
    disposables.push(pagesTex, spineTex, backTex, shadowTex);

    const frontMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.34,
      metalness: 0.04,
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: backTex,
      roughness: 0.45,
      metalness: 0.04,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.42,
      metalness: 0.06,
    });
    const pagesMat = new THREE.MeshStandardMaterial({
      map: pagesTex,
      roughness: 0.82,
      metalness: 0.0,
    });

    const loader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    loader.load(
      coverImageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(12, maxAniso);
        frontMat.map = tex;
        frontMat.needsUpdate = true;
        disposables.push(tex);
      },
      undefined,
      () => {
        frontMat.color.set("#EFE8FA");
      }
    );

    const bookGeo = new THREE.BoxGeometry(1.66, 2.38, 0.24);
    const bookMesh = new THREE.Mesh(bookGeo, [
      pagesMat, // +X right paper edge
      spineMat, // -X bound spine
      pagesMat, // +Y top paper edge
      pagesMat, // -Y bottom paper edge
      frontMat, // +Z front cover
      backMat, // -Z back cover
    ]);
    scene.add(bookMesh);
    disposables.push(bookGeo, frontMat, backMat, spineMat, pagesMat);

    // Soft floating studio floor shadow
    const shadowGeo = new THREE.PlaneGeometry(2.5, 1.35);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.42;
    scene.add(shadowPlane);
    disposables.push(shadowGeo, shadowMat);

    // Interactive pointer rotation
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetYaw = -0.34;
    let targetPitch = 0.06;
    let currentYaw = -0.34;
    let currentPitch = 0.06;
    let seenReset = resetSignalRef.current;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw += dx * 0.011;
      targetPitch = Math.max(-0.55, Math.min(0.55, targetPitch + dy * 0.008));
    };

    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerUp);

    const handleResize = () => {
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      if (seenReset !== resetSignalRef.current) {
        seenReset = resetSignalRef.current;
        targetYaw = -0.34;
        targetPitch = 0.06;
      }

      if (!dragging && !prefersReduced) {
        targetYaw += 0.0022;
      }

      currentYaw += (targetYaw - currentYaw) * 0.09;
      currentPitch += (targetPitch - currentPitch) * 0.09;

      bookMesh.rotation.y = currentYaw;
      bookMesh.rotation.x = currentPitch;
      bookMesh.position.y = prefersReduced ? 0 : Math.sin(t * 1.45) * 0.055;

      const sScale = 1 - bookMesh.position.y * 0.4;
      shadowPlane.scale.set(sScale, sScale, 1);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerUp);
      for (const d of disposables) d.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [coverImageUrl, title, authorName, categoryName]);

  if (fallback) {
    return (
      <div
        className={`relative flex items-center justify-center p-10 jupiter-studio-stage ${className}`}
      >
        <div className="book-3d-scene">
          <div className="book-3d-object relative w-56 aspect-[3/4] rounded-r-md overflow-hidden bg-white">
            <Image
              src={coverImageUrl}
              alt={title}
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full select-none ${className}`}>
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        aria-label={`Aperçu 3D interactif de ${title}`}
      />
      <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#A77CC3]/25 px-3 py-1 text-[11px] font-medium text-[#625B70] shadow-xs">
          Glissez pour pivoter à 360°
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md border border-[#A77CC3]/25 px-3 py-1 text-[11px] font-semibold text-[#6D478E] hover:bg-white transition cursor-pointer shadow-xs"
        >
          <RotateCcw className="w-3 h-3" /> Réinitialiser
        </button>
      </div>
    </div>
  );
}
