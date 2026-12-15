"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { JupiterPlanet } from "./JupiterPlanet";
import { useStore } from "./providers/StoreProvider";

const INTRO_SEEN_KEY = "jupiter_intro_seen";

export function CinematicIntro() {
  const prefersReducedMotion = useReducedMotion();
  const { introReplayNonce } = useStore();
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }
    try {
      const seen = localStorage.getItem(INTRO_SEEN_KEY);
      if (!seen || introReplayNonce > 0) {
        setStep(1);
        setProgress(15);
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, [prefersReducedMotion, introReplayNonce]);

  useEffect(() => {
    if (!visible) return;

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        return Math.min(100, prev + 14);
      });
    }, 150);

    const t1 = setTimeout(() => setStep(2), 1150);
    const t2 = setTimeout(() => setStep(3), 2400);
    const t3 = setTimeout(() => setStep(4), 3900);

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
          key="jupiter-cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6"
          style={{
            background:
              "radial-gradient(circle at 50% 35%, #FFFFFF 0%, #FAF9FD 48%, #F2ECF9 100%)",
          }}
          role="dialog"
          aria-label="Introduction Maison d'Édition Jupiter"
        >
          {/* Skip button always visible */}
          <button
            type="button"
            onClick={dismissIntro}
            className="absolute top-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-medium text-[#24212B] border border-[#A77CC3]/25 shadow-sm hover:bg-white transition cursor-pointer"
          >
            Passer <X className="w-3.5 h-3.5" />
          </button>

          {/* Subtle ambient pastel planetary glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 80%, rgba(230,166,200,0.22), transparent 40%), radial-gradient(circle at 80% 20%, rgba(185,161,230,0.25), transparent 45%)",
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center max-w-2xl">
            {/* ÉTAPE 1 — ÉCRAN DE CHARGEMENT */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                <div className="relative flex items-center justify-center w-36 h-36 mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 5, ease: "linear" }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-[#B9A1E6]/70"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                    className="absolute inset-2 rounded-full border border-[#E6A6C8]/60"
                  />
                  <Image
                    src="/images/jupiter-monogram.png"
                    alt="Monogramme Jupiter"
                    width={92}
                    height={92}
                    priority
                    className="object-contain drop-shadow-md"
                  />
                </div>
                <p className="text-sm sm:text-base font-medium text-[#5F596E] mb-4">
                  Préparation de votre voyage dans l&apos;univers Jupiter...
                </p>
                <div className="w-60 h-1.5 rounded-full bg-[#E9E4F4] overflow-hidden">
                  <motion.div
                    className="h-full rounded-full jupiter-gradient-bg"
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.2 }}
                  />
                </div>
              </motion.div>
            )}

            {/* ÉTAPES 2, 3, 4 — NAISSANCE PLANÈTE -> RÉVÉLATION -> TRANSITION */}
            {step >= 2 && (
              <motion.div
                key="planet-reveal"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{
                  opacity: 1,
                  scale: step === 4 ? 1.06 : 1,
                }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <JupiterPlanet size="md" className="mb-6" />

                {step >= 3 && (
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="space-y-3"
                  >
                    <p className="text-xs tracking-[0.28em] uppercase font-semibold text-[#A77CC3]">
                      Maison d&apos;Édition
                    </p>
                    <h2 className="font-editorial text-4xl sm:text-6xl font-bold tracking-tight jupiter-gradient-text">
                      JUPITER
                    </h2>
                    <p className="text-sm sm:text-base italic tracking-wide text-[#5F596E]">
                      « Impact. Innovative. Intellectual. »
                    </p>
                    <p className="text-base sm:text-lg font-medium text-[#24212B] pt-1">
                      Chaque livre ouvre un nouvel univers.
                    </p>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55 }}
                    className="mt-8 flex flex-wrap items-center justify-center gap-3"
                  >
                    <button
                      type="button"
                      onClick={dismissIntro}
                      className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white jupiter-gradient-bg shadow-[0_14px_32px_-10px_rgba(167,124,195,0.75)] hover:opacity-95 transition cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      ENTRER DANS L&apos;UNIVERS JUPITER
                      <ArrowRight className="w-4 h-4" />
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
