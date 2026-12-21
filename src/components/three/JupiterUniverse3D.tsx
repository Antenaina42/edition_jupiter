"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface JupiterUniverse3DProps {
  className?: string;
  bookCovers?: string[];
  interactive?: boolean;
  cameraZoom?: number;
  variant?: "hero" | "intro" | "compact";
}

// Seamless periodic 2D hash + smooth value noise for tileable planetary bands
function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function periodicNoise(u: number, v: number, freqX: number, freqY: number): number {
  const x = u * freqX;
  const y = v * freqY;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const x0 = ((ix % freqX) + freqX) % freqX;
  const x1 = (x0 + 1) % freqX;
  const y0 = iy;
  const y1 = iy + 1;

  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);

  return (a * (1 - sx) + b * sx) * (1 - sy) + (c * (1 - sx) + d * sx) * sy;
}

function fbmPeriodic(u: number, v: number): number {
  let val = 0;
  let amp = 0.52;
  let fx = 6;
  let fy = 4;
  for (let o = 0; o < 4; o += 1) {
    val += periodicNoise(u, v, fx, fy) * amp;
    fx *= 2;
    fy *= 2;
    amp *= 0.48;
  }
  return val;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleSculpturalPalette(t: number): [number, number, number] {
  // High-fashion porcelain light Jupiter palette:
  // Porcelain White -> Lilac Quartz -> Iris Violet -> Rose Quartz -> Deep Amethyst Accent -> Champagne Pearl
  const stops: { p: number; c: [number, number, number] }[] = [
    { p: 0.0, c: [255, 253, 255] }, // Silk Porcelain
    { p: 0.16, c: [232, 219, 250] }, // Soft Lilac
    { p: 0.3, c: [167, 124, 195] }, // Jupiter Violet
    { p: 0.43, c: [248, 224, 238] }, // Pearl Rose
    { p: 0.56, c: [130, 88, 172] }, // Deep Amethyst Depth
    { p: 0.7, c: [236, 174, 208] }, // Rose Quartz
    { p: 0.84, c: [246, 232, 209] }, // Warm Champagne Silk
    { p: 1.0, c: [255, 252, 255] }, // Porcelain Glow
  ];

  const clamped = ((t % 1) + 1) % 1;
  for (let i = 0; i < stops.length - 1; i += 1) {
    const s0 = stops[i];
    const s1 = stops[i + 1];
    if (clamped >= s0.p && clamped <= s1.p) {
      const local = (clamped - s0.p) / (s1.p - s0.p);
      const smooth = local * local * (3 - 2 * local);
      return [
        lerp(s0.c[0], s1.c[0], smooth),
        lerp(s0.c[1], s1.c[1], smooth),
        lerp(s0.c[2], s1.c[2], smooth),
      ];
    }
  }
  return [255, 253, 255];
}

function createSculpturalJupiterTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  // Fast seamless domain-warped fluid generation at 512x256, then upscaled + gilded on 1024x512
  const nw = 512;
  const nh = 256;
  const baseCanvas = document.createElement("canvas");
  baseCanvas.width = nw;
  baseCanvas.height = nh;
  const baseCtx = baseCanvas.getContext("2d")!;
  const img = baseCtx.createImageData(nw, nh);

  const bumpSmall = document.createElement("canvas");
  bumpSmall.width = nw;
  bumpSmall.height = nh;
  const bumpSmallCtx = bumpSmall.getContext("2d")!;
  const bumpImg = bumpSmallCtx.createImageData(nw, nh);

  const roughSmall = document.createElement("canvas");
  roughSmall.width = nw;
  roughSmall.height = nh;
  const roughSmallCtx = roughSmall.getContext("2d")!;
  const roughImg = roughSmallCtx.createImageData(nw, nh);

  const data = img.data;
  const bData = bumpImg.data;
  const rData = roughImg.data;

  for (let y = 0; y < nh; y += 1) {
    const v = y / nh;
    // Polar serenity: calm pearl-lavender caps near poles
    const polarWeight = Math.pow(Math.abs(v - 0.5) * 2, 2.3);

    for (let x = 0; x < nw; x += 1) {
      const u = x / nw;

      // Domain-warped fluid jetstreams
      const n1 = fbmPeriodic(u, v * 1.4);
      const warpU = u + (n1 - 0.5) * 0.14;
      const warpV = v + (fbmPeriodic(u + 0.37, v * 1.8) - 0.5) * 0.095;
      const swirl = fbmPeriodic(warpU, warpV * 2.2);

      // Sculptural banded zonal wave + Kelvin-Helmholtz fluid curl
      const bandPhase =
        v * 3.15 +
        Math.sin(v * Math.PI * 6.0 + n1 * 3.6) * 0.11 +
        (swirl - 0.5) * 0.34;

      const [r0, g0, b0] = sampleSculpturalPalette(bandPhase);

      // Subtle rose-champagne shimmer along turbulent ridges
      const ridge = Math.max(0, 1 - Math.abs(swirl - 0.52) * 14);
      let r = lerp(r0, 250, polarWeight * 0.42) + ridge * 16;
      let g = lerp(g0, 244, polarWeight * 0.42) + ridge * 11;
      let b = lerp(b0, 255, polarWeight * 0.32) - ridge * 4;

      // Soft sculpted Great Rose-Pearl Vortex around (u=0.62, v=0.60)
      const dxRaw = u - 0.62;
      const dx = dxRaw > 0.5 ? dxRaw - 1 : dxRaw < -0.5 ? dxRaw + 1 : dxRaw;
      const dy = v - 0.6;
      const ellDist = Math.sqrt((dx * 5.8) ** 2 + (dy * 11.2) ** 2);
      if (ellDist < 1.0) {
        const ang = Math.atan2(dy * 11.2, dx * 5.8) + (1 - ellDist) * 3.4;
        const spiralRing = 0.5 + 0.5 * Math.sin(ellDist * 10.5 + ang * 1.5);
        const mask = Math.pow(1 - ellDist, 1.5);
        const vr = lerp(236, 255, spiralRing * 0.72);
        const vg = lerp(162, 232, spiralRing * 0.72);
        const vb = lerp(206, 245, spiralRing * 0.72);
        r = lerp(r, vr, mask * 0.88);
        g = lerp(g, vg, mask * 0.88);
        b = lerp(b, vb, mask * 0.88);
      }

      const idx = (y * nw + x) * 4;
      data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      data[idx + 3] = 255;

      // Tactile bump height driven by swirl & ridge
      const hVal = Math.min(
        255,
        Math.max(0, Math.round(128 + (swirl - 0.5) * 145 + ridge * 55))
      );
      bData[idx] = hVal;
      bData[idx + 1] = hVal;
      bData[idx + 2] = hVal;
      bData[idx + 3] = 255;

      // Roughness map: bright porcelain & gold filaments are glossy (low roughness ~75),
      // deeper amethyst bands are velvety satin (~165)
      const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
      const roughVal = Math.min(
        220,
        Math.max(55, Math.round(lerp(178, 72, Math.min(1, lum * 1.05)) - ridge * 30))
      );
      rData[idx] = roughVal;
      rData[idx + 1] = roughVal;
      rData[idx + 2] = roughVal;
      rData[idx + 3] = 255;
    }
  }

  baseCtx.putImageData(img, 0, 0);
  bumpSmallCtx.putImageData(bumpImg, 0, 0);
  roughSmallCtx.putImageData(roughImg, 0, 0);

  // Upscale smoothly onto crisp 1024x512 canvas + delicate champagne-gold filigree veins
  const width = 1024;
  const height = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext("2d")!;
  cCtx.imageSmoothingEnabled = true;
  cCtx.imageSmoothingQuality = "high";
  cCtx.drawImage(baseCanvas, 0, 0, width, height);

  // Delicate sculpted champagne-gold & pearl kintsugi-inspired atmospheric silk lines
  const veins = [
    { y: 126, amp: 14, freq: 2, color: "rgba(244, 217, 168, 0.55)", w: 2.2 },
    { y: 205, amp: 18, freq: 3, color: "rgba(255, 255, 255, 0.65)", w: 2.8 },
    { y: 274, amp: 12, freq: 2, color: "rgba(238, 206, 152, 0.5)", w: 1.8 },
    { y: 348, amp: 15, freq: 3, color: "rgba(255, 248, 254, 0.58)", w: 2.2 },
    { y: 404, amp: 10, freq: 2, color: "rgba(234, 196, 146, 0.42)", w: 1.6 },
  ];

  for (const vein of veins) {
    cCtx.beginPath();
    for (let x = 0; x <= width; x += 6) {
      const th = (x / width) * Math.PI * 2 * vein.freq;
      const yy =
        vein.y +
        Math.sin(th) * vein.amp +
        Math.cos(th * 2 + vein.y * 0.04) * (vein.amp * 0.35);
      if (x === 0) cCtx.moveTo(x, yy);
      else cCtx.lineTo(x, yy);
    }
    cCtx.strokeStyle = vein.color;
    cCtx.lineWidth = vein.w;
    cCtx.stroke();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpSmall);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughSmall);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { colorMap, bumpMap, roughnessMap };
}

function createCrystallineRingTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 16;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, width, 0);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 0)");
  grad.addColorStop(0.08, "rgba(244, 217, 168, 0.38)");
  grad.addColorStop(0.18, "rgba(255, 255, 255, 0.72)");
  grad.addColorStop(0.28, "rgba(230, 166, 200, 0.44)");
  grad.addColorStop(0.38, "rgba(185, 161, 230, 0.08)"); // Fine Cassini division
  grad.addColorStop(0.45, "rgba(185, 161, 230, 0.56)");
  grad.addColorStop(0.58, "rgba(255, 252, 255, 0.64)");
  grad.addColorStop(0.68, "rgba(230, 166, 200, 0.36)");
  grad.addColorStop(0.76, "rgba(244, 217, 168, 0.22)");
  grad.addColorStop(0.86, "rgba(167, 124, 195, 0.34)");
  grad.addColorStop(1.0, "rgba(185, 161, 230, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
  grad.addColorStop(0.0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.28, "rgba(255, 250, 255, 0.88)");
  grad.addColorStop(0.58, "rgba(235, 215, 250, 0.32)");
  grad.addColorStop(1.0, "rgba(235, 215, 250, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBackBloomTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0.0, "rgba(255, 250, 255, 0.85)");
  grad.addColorStop(0.38, "rgba(230, 166, 200, 0.28)");
  grad.addColorStop(0.66, "rgba(185, 161, 230, 0.14)");
  grad.addColorStop(1.0, "rgba(185, 161, 230, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFloorShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 118);
  grad.addColorStop(0.0, "rgba(110, 72, 148, 0.2)");
  grad.addColorStop(0.52, "rgba(167, 124, 195, 0.08)");
  grad.addColorStop(1.0, "rgba(167, 124, 195, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

function createPagesTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FAF6EE";
  ctx.fillRect(0, 0, 64, 128);
  for (let x = 0; x < 64; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? "#E6DEC8" : "#F3EDE1";
    ctx.fillRect(x, 0, 1.5, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioEnvironment(
  renderer: THREE.WebGLRenderer
): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#F7F2FC");

  const panelGeo = new THREE.PlaneGeometry(8, 8);
  const topMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 2.35, 2.48),
    side: THREE.DoubleSide,
  });
  const topPanel = new THREE.Mesh(panelGeo, topMat);
  topPanel.position.set(0, 6, 1);
  topPanel.rotation.x = Math.PI / 2;
  studio.add(topPanel);

  const warmMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.2, 1.98, 1.72),
    side: THREE.DoubleSide,
  });
  const warmPanel = new THREE.Mesh(panelGeo, warmMat);
  warmPanel.position.set(6, 2.5, 4);
  warmPanel.lookAt(0, 0, 0);
  studio.add(warmPanel);

  const roseMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.95, 1.48, 1.78),
    side: THREE.DoubleSide,
  });
  const rosePanel = new THREE.Mesh(panelGeo, roseMat);
  rosePanel.position.set(-6, -1.5, 3);
  rosePanel.lookAt(0, 0, 0);
  studio.add(rosePanel);

  const lavMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.62, 1.48, 2.15),
    side: THREE.DoubleSide,
  });
  const lavPanel = new THREE.Mesh(panelGeo, lavMat);
  lavPanel.position.set(0, -5.5, -2);
  lavPanel.lookAt(0, 0, 0);
  studio.add(lavPanel);

  const envRT = pmrem.fromScene(studio, 0.04);

  panelGeo.dispose();
  topMat.dispose();
  warmMat.dispose();
  roseMat.dispose();
  lavMat.dispose();
  pmrem.dispose();

  return envRT;
}

export function JupiterUniverse3D({
  className = "",
  bookCovers = [],
  interactive = true,
  cameraZoom = 1,
  variant = "hero",
}: JupiterUniverse3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const zoomTargetRef = useRef(cameraZoom);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    zoomTargetRef.current = cameraZoom;
  }, [cameraZoom]);

  const coversKey = bookCovers.slice(0, 5).join("|");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const envRT = createStudioEnvironment(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    const baseZ = variant === "compact" ? 6.6 : variant === "intro" ? 7.2 : 7.1;
    camera.position.set(0, 0.18, baseZ);

    // Sculptural Gallery Lighting (warm champagne key + luminous porcelain hemi + rose/iris rim)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xeee4fa, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.55);
    keyLight.position.set(5.2, 4.8, 5.6);
    scene.add(keyLight);

    const roseRimLight = new THREE.DirectionalLight(0xf0b2d4, 1.05);
    roseRimLight.position.set(-5.4, -1.8, -3.2);
    scene.add(roseRimLight);

    const violetFillLight = new THREE.PointLight(0xb9a1e6, 0.95, 20);
    violetFillLight.position.set(-3.8, 3.2, 4.2);
    scene.add(violetFillLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const sculptureGroup = new THREE.Group();
    rootGroup.add(sculptureGroup);

    const disposables: { dispose: () => void }[] = [envRT];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const planetRadius = variant === "compact" ? 1.16 : 1.24;

    // 0. Soft Volumetric Studio Bloom Behind Globe (zero hard circular boundary)
    const backBloomTex = createBackBloomTexture();
    const backBloomMat = new THREE.SpriteMaterial({
      map: backBloomTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });
    const backBloom = new THREE.Sprite(backBloomMat);
    backBloom.scale.set(planetRadius * 4.4, planetRadius * 4.4, 1);
    backBloom.position.set(0, 0, -1.6);
    rootGroup.add(backBloom);
    disposables.push(backBloomTex, backBloomMat);

    // 1. Sculptural Porcelain-Marble & Champagne-Veined Jupiter Sphere
    const { colorMap, bumpMap, roughnessMap } =
      createSculpturalJupiterTextures();
    colorMap.anisotropy = Math.min(8, maxAniso);
    disposables.push(colorMap, bumpMap, roughnessMap);

    const planetGeo = new THREE.SphereGeometry(planetRadius, 72, 72);
    const planetMat = new THREE.MeshPhysicalMaterial({
      map: colorMap,
      bumpMap,
      bumpScale: 0.024,
      roughnessMap,
      roughness: 0.42,
      metalness: 0.06,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      sheen: 0.85,
      sheenRoughness: 0.38,
      sheenColor: new THREE.Color("#F7C6E2"),
      envMapIntensity: 1.15,
    });
    const planetMesh = new THREE.Mesh(planetGeo, planetMat);
    planetMesh.rotation.z = 0.16;
    sculptureGroup.add(planetMesh);
    disposables.push(planetGeo, planetMat);

    // 2. Optical Inner Pearlescent Atmospheric Veil (FrontSide Fresnel — ZERO harsh border!)
    const veilGeo = new THREE.SphereGeometry(planetRadius * 1.016, 64, 64);
    const veilMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      uniforms: {
        uTopColor: { value: new THREE.Color("#FFF7FC") },
        uMidColor: { value: new THREE.Color("#D4BAFA") },
        uRimColor: { value: new THREE.Color("#F3B4D6") },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uRimColor;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float ndv = clamp(dot(vViewDir, normalize(vNormal)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndv, 3.1);
          vec3 tint = mix(uMidColor, uRimColor, clamp(-vNormal.y * 0.5 + 0.5, 0.0, 1.0));
          tint = mix(tint, uTopColor, clamp(vNormal.y * 0.6 + 0.3, 0.0, 1.0) * 0.55);
          gl_FragColor = vec4(tint, fresnel * 0.44);
        }
      `,
    });
    const veilMesh = new THREE.Mesh(veilGeo, veilMat);
    sculptureGroup.add(veilMesh);
    disposables.push(veilGeo, veilMat);

    // 3. Gossamer Crystalline Equatorial Ring Disk (fits completely inside viewport)
    const ringTex = createCrystallineRingTexture();
    disposables.push(ringTex);

    const innerR = planetRadius * 1.38;
    const outerR = planetRadius * 1.96;
    const ringGeo = new THREE.RingGeometry(innerR, outerR, 144, 1);
    const posAttr = ringGeo.attributes.position;
    const uvAttr = ringGeo.attributes.uv;
    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const r = Math.sqrt(x * x + y * y);
      const u = (r - innerR) / (outerR - innerR);
      uvAttr.setXY(i, u, 0.5);
    }

    const ringMat = new THREE.MeshPhysicalMaterial({
      map: ringTex,
      transparent: true,
      opacity: 0.88,
      roughness: 0.28,
      metalness: 0.14,
      clearcoat: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.39;
    ringMesh.rotation.y = -0.22;
    sculptureGroup.add(ringMesh);
    disposables.push(ringGeo, ringMat);

    // 4. Sculptural Haute-Joaillerie Armillary Precision Rings (Champagne Gold + Iridescent Violet Platinum)
    const champagneGoldMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#E8CFA0"),
      metalness: 0.84,
      roughness: 0.2,
      clearcoat: 0.85,
      envMapIntensity: 1.4,
    });

    const lavenderChromeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#B894DE"),
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 0.8,
      envMapIntensity: 1.35,
    });

    const rosePearlMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#F4C4DF"),
      metalness: 0.32,
      roughness: 0.16,
      clearcoat: 1.0,
      sheen: 0.6,
      envMapIntensity: 1.3,
    });

    // Primary Champagne Gold Celestial Orbit Ring
    const goldOrbitGroup = new THREE.Group();
    goldOrbitGroup.rotation.set(1.16, 0.44, -0.18);
    const goldRingRadius = planetRadius * 1.54;
    const goldRingGeo = new THREE.TorusGeometry(goldRingRadius, 0.015, 24, 160);
    const goldRingMesh = new THREE.Mesh(goldRingGeo, champagneGoldMat);
    goldOrbitGroup.add(goldRingMesh);

    // Delicate inner champagne accent thread
    const innerGoldGeo = new THREE.TorusGeometry(
      planetRadius * 1.29,
      0.0055,
      16,
      140
    );
    const innerGoldMesh = new THREE.Mesh(innerGoldGeo, champagneGoldMat);
    innerGoldMesh.rotation.x = Math.PI * 0.39;
    innerGoldMesh.rotation.y = -0.22;
    sculptureGroup.add(innerGoldMesh);
    sculptureGroup.add(goldOrbitGroup);

    // Secondary Violet-Platinum Meridian Astrolabe Ring
    const platinumOrbitGroup = new THREE.Group();
    platinumOrbitGroup.rotation.set(0.46, -0.62, 0.32);
    const platinumRingRadius = planetRadius * 1.78;
    const platinumRingGeo = new THREE.TorusGeometry(
      platinumRingRadius,
      0.009,
      20,
      160
    );
    const platinumRingMesh = new THREE.Mesh(platinumRingGeo, lavenderChromeMat);
    platinumOrbitGroup.add(platinumRingMesh);
    sculptureGroup.add(platinumOrbitGroup);

    // 5. Three Sculpted Galilean Moon Satellites Gliding Along the Armillary Tracks
    const glowDotTex = createGlowDotTexture();
    disposables.push(
      champagneGoldMat,
      lavenderChromeMat,
      rosePearlMat,
      goldRingGeo,
      innerGoldGeo,
      platinumRingGeo,
      glowDotTex
    );

    const moonGeoA = new THREE.SphereGeometry(0.082, 32, 32);
    const moonA = new THREE.Mesh(moonGeoA, rosePearlMat);
    const moonAGlowMat = new THREE.SpriteMaterial({
      map: glowDotTex,
      color: new THREE.Color("#F5C3E0"),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const moonAGlow = new THREE.Sprite(moonAGlowMat);
    moonAGlow.scale.set(0.36, 0.36, 1);
    moonA.add(moonAGlow);
    goldOrbitGroup.add(moonA);

    const moonGeoB = new THREE.SphereGeometry(0.062, 28, 28);
    const moonB = new THREE.Mesh(moonGeoB, champagneGoldMat);
    const moonBGlowMat = new THREE.SpriteMaterial({
      map: glowDotTex,
      color: new THREE.Color("#F6DEB2"),
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const moonBGlow = new THREE.Sprite(moonBGlowMat);
    moonBGlow.scale.set(0.28, 0.28, 1);
    moonB.add(moonBGlow);
    platinumOrbitGroup.add(moonB);

    const moonGeoC = new THREE.SphereGeometry(0.048, 24, 24);
    const moonC = new THREE.Mesh(moonGeoC, lavenderChromeMat);
    platinumOrbitGroup.add(moonC);

    disposables.push(
      moonGeoA,
      moonGeoB,
      moonGeoC,
      moonAGlowMat,
      moonBGlowMat
    );

    // 6. Circular Glowing Soft Stardust Particles (ZERO square pixels!)
    const particleCount = variant === "compact" ? 42 : 76;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const starPalette = [
      new THREE.Color("#E8CFA0"), // Warm Champagne
      new THREE.Color("#B9A1E6"), // Lavande
      new THREE.Color("#E6A6C8"), // Rose Pastel
      new THREE.Color("#A77CC3"), // Jupiter Violet
    ];

    for (let i = 0; i < particleCount; i += 1) {
      const angle = (i / particleCount) * Math.PI * 2 + (i % 7) * 0.43;
      const rad = planetRadius * (1.42 + ((i * 37) % 100) / 115);
      const ySpread = (((i * 29) % 100) / 100 - 0.5) * 2.1;
      pPositions[i * 3] = Math.cos(angle) * rad;
      pPositions[i * 3 + 1] = ySpread;
      pPositions[i * 3 + 2] = Math.sin(angle) * rad;

      const c = starPalette[i % starPalette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.11,
      map: glowDotTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      alphaTest: 0.01,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(pGeo, pMat);
    sculptureGroup.add(particles);
    disposables.push(pGeo, pMat);

    // 7. Subtle Floating Studio Floor Shadow
    const floorShadowTex = createFloorShadowTexture();
    const floorShadowGeo = new THREE.PlaneGeometry(3.2, 1.35);
    const floorShadowMat = new THREE.MeshBasicMaterial({
      map: floorShadowTex,
      transparent: true,
      depthWrite: false,
    });
    const floorShadow = new THREE.Mesh(floorShadowGeo, floorShadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -planetRadius * 1.48;
    rootGroup.add(floorShadow);
    disposables.push(floorShadowTex, floorShadowGeo, floorShadowMat);

    // 8. Graceful Orbiting 3D Miniature Hardcover Books (cleanly clear of rings)
    const covers = coversKey ? coversKey.split("|").filter(Boolean) : [];
    const orbitingBooks: {
      mesh: THREE.Mesh;
      angle: number;
      radius: number;
      speed: number;
      yBase: number;
      yAmp: number;
    }[] = [];

    if (covers.length > 0 && variant !== "compact") {
      const loader = new THREE.TextureLoader();
      const pagesTex = createPagesTexture();
      disposables.push(pagesTex);

      const pagesMat = new THREE.MeshStandardMaterial({
        map: pagesTex,
        roughness: 0.82,
      });
      const spineMat = new THREE.MeshStandardMaterial({
        color: 0x9b72bf,
        roughness: 0.4,
        metalness: 0.1,
      });
      const backMat = new THREE.MeshStandardMaterial({
        color: 0xf7f2fc,
        roughness: 0.5,
      });
      const bookGeo = new THREE.BoxGeometry(0.4, 0.56, 0.068);
      disposables.push(pagesMat, spineMat, backMat, bookGeo);

      covers.slice(0, 4).forEach((url, idx) => {
        const frontMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.3,
          metalness: 0.04,
        });
        disposables.push(frontMat);

        loader.load(
          url,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = Math.min(8, maxAniso);
            frontMat.map = tex;
            frontMat.needsUpdate = true;
            disposables.push(tex);
          },
          undefined,
          () => {
            frontMat.color.set("#EFE7FA");
          }
        );

        const mesh = new THREE.Mesh(bookGeo, [
          pagesMat,
          spineMat,
          pagesMat,
          pagesMat,
          frontMat,
          backMat,
        ]);

        const startAngle = (idx / Math.min(covers.length, 4)) * Math.PI * 2 + 0.55;
        const orbitRadius = planetRadius * (1.88 + (idx % 2) * 0.14);
        const yBase = (idx % 2 === 0 ? 1 : -1) * (0.48 + (idx % 3) * 0.16);

        mesh.position.set(
          Math.cos(startAngle) * orbitRadius,
          yBase,
          Math.sin(startAngle) * orbitRadius
        );
        sculptureGroup.add(mesh);

        orbitingBooks.push({
          mesh,
          angle: startAngle,
          radius: orbitRadius,
          speed: 0.18 + (idx % 2) * 0.04,
          yBase,
          yAmp: 0.11 + (idx % 3) * 0.03,
        });
      });
    }

    // Interactive 360° Drag-to-Rotate + Hover Parallax
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let hoverYaw = 0;
    let hoverPitch = 0.05;
    let currentYaw = 0;
    let currentPitch = 0.05;

    const handlePointerDown = (e: PointerEvent) => {
      if (!interactive || prefersReduced) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      container.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!interactive || prefersReduced) return;
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        dragYaw += dx * 0.0085;
        dragPitch = Math.max(-0.52, Math.min(0.52, dragPitch + dy * 0.0065));
        return;
      }
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      hoverYaw = nx * 0.24;
      hoverPitch = 0.05 + ny * 0.16;
    };

    const handlePointerUp = (e: PointerEvent) => {
      dragging = false;
      container.releasePointerCapture?.(e.pointerId);
    };

    const handlePointerLeave = () => {
      dragging = false;
      hoverYaw = 0;
      hoverPitch = 0.05;
    };

    if (interactive) {
      container.addEventListener("pointerdown", handlePointerDown);
      container.addEventListener("pointermove", handlePointerMove);
      container.addEventListener("pointerup", handlePointerUp);
      container.addEventListener("pointercancel", handlePointerUp);
      container.addEventListener("pointerleave", handlePointerLeave);
    }

    const handleResize = () => {
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      if (!prefersReduced) {
        // Gentle levitation of entire sculptural globe
        const floatY = Math.sin(elapsed * 1.15) * 0.055;
        sculptureGroup.position.y = floatY;
        const shadowScale = 1 - floatY * 0.55;
        floorShadow.scale.set(shadowScale, shadowScale, 1);

        planetMesh.rotation.y = elapsed * 0.16;
        ringMesh.rotation.z = -elapsed * 0.045;
        innerGoldMesh.rotation.z = elapsed * 0.03;

        // Subtle precession of armillary rings
        goldOrbitGroup.rotation.z = -0.18 + Math.sin(elapsed * 0.35) * 0.05;
        platinumOrbitGroup.rotation.z = 0.32 + Math.cos(elapsed * 0.3) * 0.05;

        // Moons gliding cleanly along the champagne & violet-platinum tracks
        const ma = elapsed * 0.55 + 0.6;
        moonA.position.set(
          Math.cos(ma) * goldRingRadius,
          Math.sin(ma) * goldRingRadius,
          0
        );

        const mb = -elapsed * 0.42 + 2.1;
        moonB.position.set(
          Math.cos(mb) * platinumRingRadius,
          Math.sin(mb) * platinumRingRadius,
          0
        );

        const mc = -elapsed * 0.42 + 5.25;
        moonC.position.set(
          Math.cos(mc) * platinumRingRadius,
          Math.sin(mc) * platinumRingRadius,
          0
        );

        particles.rotation.y = elapsed * 0.035;

        for (const item of orbitingBooks) {
          const a = item.angle + elapsed * item.speed;
          item.mesh.position.x = Math.cos(a) * item.radius;
          item.mesh.position.z = Math.sin(a) * item.radius;
          item.mesh.position.y =
            item.yBase + Math.sin(elapsed * 1.05 + item.angle) * item.yAmp;
          item.mesh.rotation.y = -a + Math.PI * 0.4;
          item.mesh.rotation.x = Math.sin(elapsed * 0.85 + item.angle) * 0.08;
        }
      }

      const targetYaw = dragYaw + hoverYaw;
      const targetPitch = dragPitch + hoverPitch;
      currentYaw += (targetYaw - currentYaw) * 0.08;
      currentPitch += (targetPitch - currentPitch) * 0.08;
      sculptureGroup.rotation.y = currentYaw;
      sculptureGroup.rotation.x = currentPitch;

      const desiredZ = baseZ / Math.max(0.6, zoomTargetRef.current);
      camera.position.z += (desiredZ - camera.position.z) * 0.07;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      if (interactive) {
        container.removeEventListener("pointerdown", handlePointerDown);
        container.removeEventListener("pointermove", handlePointerMove);
        container.removeEventListener("pointerup", handlePointerUp);
        container.removeEventListener("pointercancel", handlePointerUp);
        container.removeEventListener("pointerleave", handlePointerLeave);
      }
      for (const d of disposables) {
        d.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [coversKey, interactive, variant]);

  if (webglFallback) {
    return (
      <div
        className={`relative flex items-center justify-center ${className}`}
        aria-hidden="true"
      >
        <div
          className="w-64 h-64 sm:w-80 sm:h-80 rounded-full shadow-[0_32px_70px_-18px_rgba(140,94,186,0.42)]"
          style={{
            background:
              "radial-gradient(circle at 30% 26%, #FFFFFF 0%, #F5ECF9 24%, #CBB2EC 54%, #9E6EC4 82%, #E6A6C8 100%)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none touch-none ${
        interactive ? "cursor-grab active:cursor-grabbing" : ""
      } ${className}`}
      aria-label="Globe céleste Jupiter en 3D interactive"
    />
  );
}
