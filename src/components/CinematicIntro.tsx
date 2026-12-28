"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

const JupiterUniverse3D = dynamic(
  () =>
    import("@/components/three/JupiterUniverse3D").then(
      (mod) => mod.JupiterUniverse3D
    ),
  { ssr: false }
);

const INTRO_SEEN_KEY = "jupiter_v2_intro_seen";

export function CinematicIntro({ bookCovers = [] }: { bookCovers?: string[] }) {
  const prefersReducedMotion = useReducedMotion();
  const { introReplayNonce } = useStore();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [progress, setProgress] = useState(14);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }
    try {
      const seen = localStorage.getItem(INTRO_SEEN_KEY);
      if (!seen || introReplayNonce > 0) {
        setStep(1);
        setProgress(16);
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, [prefersReducedMotion, introReplayNonce]);

  useEffect(() => {
    if (!visible) return;

    const progressTimer = setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 100 : Math.min(100, prev + 16)));
    }, 130);

    const t1 = setTimeout(() => setStep(2), 1050);
    const t2 = setTimeout(() => setStep(3), 2150);
    const t3 = setTimeout(() => setStep(4), 3400);

    return () => {
      clearInterval(progressTimer);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [visible]);

  const dismissIntro = () => {
    try {
      localStorage.setItem(INTRO_SEEN_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="jupiter-v2-cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: "blur(10px)" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6"
          style={{
            background:
              "radial-gradient(circle at 50% 38%, #FFFFFF 0%, #FAF7FE 46%, #F1E9FA 100%)",
          }}
          role="dialog"
          aria-label="Introduction 3D Maison d'Édition Jupiter"
        >
          {/* Skip button always accessible */}
          <button
            type="button"
            onClick={dismissIntro}
            className="absolute top-6 right-6 z-30 inline-flex items-center gap-1.5 rounded-full jupiter-glass px-4 py-2 text-xs font-semibold text-[#1C1824] hover:bg-white transition cursor-pointer"
          >
            Passer <X className="w-3.5 h-3.5" />
          </button>

          {/* Subtle luminous light atmosphere */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 18% 82%, rgba(230,166,200,0.28), transparent 42%), radial-gradient(circle at 82% 18%, rgba(185,161,230,0.32), transparent 44%)",
            }}
          />

          {/* Fine architectural frame lines */}
          <div className="pointer-events-none absolute inset-5 sm:inset-8 rounded-[32px] border border-[#A77CC3]/16" />

          <div className="relative z-10 flex flex-col items-center text-center max-w-3xl w-full">
            {/* ÉTAPE 1 — CHARGEMENT ORBITAL */}
            {step === 1 && (
              <motion.div
                key="intro-step-1"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.45 }}
                className="flex flex-col items-center"
              >
                <div className="relative flex items-center justify-center w-40 h-40 mb-7">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                    className="absolute inset-0 rounded-full border border-dashed border-[#A77CC3]/65"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ repeat: Infinity, duration: 9, ease: "linear" }}
                    className="absolute inset-3 rounded-full border border-[#E6A6C8]/75"
                  />
                  <div className="w-24 h-24 rounded-full bg-white/90 shadow-[0_14px_34px_-10px_rgba(167,124,195,0.45)] flex items-center justify-center border border-white">
                    <Image
                      src="/images/jupiter-monogram.png"
                      alt="Monogramme Jupiter"
                      width={72}
                      height={72}
                      priority
                      className="object-contain"
                    />
                  </div>
                </div>

                <p className="text-xs uppercase tracking-[0.26em] font-semibold text-[#6D478E] mb-2">
                  Initialisation 3D
                </p>
                <p className="text-sm sm:text-base font-medium text-[#625B70] mb-5">
                  Préparation de votre voyage dans l&apos;univers Jupiter...
                </p>

                <div className="flex items-center gap-3">
                  <div className="w-56 h-1.5 rounded-full bg-[#E8E0F4] overflow-hidden">
                    <motion.div
                      className="h-full rounded-full jupiter-gradient-bg"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.18 }}
                    />
                  </div>
                  <span className="text-xs font-bold tabular-nums text-[#6D478E] w-9 text-right">
                    {progress}%
                  </span>
                </div>
              </motion.div>
            )}

            {/* ÉTAPES 2, 3, 4 — PLANÈTE 3D WEBGL + RÉVÉLATION ÉDITORIALE */}
            {step >= 2 && (
              <motion.div
                key="intro-planet-3d"
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center w-full"
              >
                <div className="w-full max-w-[420px] h-[270px] sm:h-[320px] relative mb-2">
                  <JupiterUniverse3D
                    className="w-full h-full"
                    bookCovers={bookCovers}
                    interactive={true}
                    cameraZoom={step === 4 ? 1.18 : 0.95}
                    variant="intro"
                  />
                </div>

                {step >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-2.5"
                  >
                    <p className="text-[11px] sm:text-xs tracking-[0.34em] uppercase font-bold text-[#8B61B0]">
                      Maison d&apos;Édition
                    </p>
                    <h2 className="font-editorial text-5xl sm:text-7xl font-bold tracking-tight jupiter-gradient-text leading-none">
                      JUPITER
                    </h2>
                    <p className="font-editorial italic text-base sm:text-lg text-[#625B70] pt-1">
                      « Impact. Innovative. Intellectual. »
                    </p>
                    <p className="text-sm sm:text-base font-medium text-[#1C1824]">
                      Chaque livre ouvre un nouvel univers.
                    </p>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55 }}
                    className="mt-7"
                  >
                    <button
                      type="button"
                      onClick={dismissIntro}
                      className="group relative inline-flex items-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold text-white jupiter-gradient-bg shadow-[0_18px_38px_-12px_rgba(152,107,189,0.78)] hover:shadow-[0_22px_46px_-10px_rgba(152,107,189,0.9)] hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>ENTRER DANS L&apos;UNIVERS JUPITER</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </motion.div>
                )}
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
