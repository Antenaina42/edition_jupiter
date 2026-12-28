"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { PasswordInput } from "@/components/ui/PasswordInput";
import {
  GoogleAuthButton,
  getGoogleOAuthErrorMessage,
} from "@/components/auth/GoogleAuthButton";

function ConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const rawNext = searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/compte";

  useEffect(() => {
    const gErr = getGoogleOAuthErrorMessage(searchParams.get("google_error"));
    if (gErr) setError(gErr);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: { roleCode: string };
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Connexion impossible.");
        setLoading(false);
        return;
      }

      await refreshUser();
      if (rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")) {
        router.push(rawNext);
      } else if (
        data.user?.roleCode === "SUPER_ADMIN" ||
        data.user?.roleCode === "ADMIN" ||
        data.user?.roleCode === "GESTIONNAIRE"
      ) {
        router.push("/admin");
      } else {
        router.push("/compte");
      }
    } catch {
      setError("Erreur réseau.");
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden py-16 sm:py-24 px-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(185,161,230,0.42), rgba(230,166,200,0.28) 48%, transparent 72%)",
        }}
      />

      <div className="relative mx-auto max-w-md rounded-[32px] jupiter-glass-card p-8 sm:p-10 shadow-[0_32px_70px_-28px_rgba(109,71,142,0.3)]">
        <div className="text-center mb-7">
          <div className="w-16 h-16 rounded-2xl bg-white border border-[#A77CC3]/25 flex items-center justify-center mx-auto mb-4 shadow-xs">
            <Image
              src="/images/jupiter-monogram.png"
              alt="Jupiter"
              width={46}
              height={46}
            />
          </div>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1824]">
            Connexion
          </h1>
          <p className="text-sm text-[#625B70] mt-1.5">
            Accédez à votre espace Maison d&apos;Édition Jupiter
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-5">
          <GoogleAuthButton
            mode="login"
            nextPath={nextPath}
            fromPath="/connexion"
            onUnavailableMessage={(msg) => setError(msg)}
          />
          <div className="relative flex items-center gap-3">
            <div className="h-px flex-1 bg-[#A77CC3]/20" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#625B70]">
              ou par email
            </span>
            <div className="h-px flex-1 bg-[#A77CC3]/20" />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
              Adresse email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#8B61B0] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 pl-11 pr-4 py-3 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#625B70]">
                Mot de passe
              </label>
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs font-medium text-[#8B61B0] hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <PasswordInput
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 py-3 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] hover:opacity-95 disabled:opacity-60 transition cursor-pointer mt-2"
          >
            {loading ? "Connexion..." : "Se connecter"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-[#625B70]">
          Pas encore de compte ?{" "}
          <Link
            href={
              rawNext
                ? `/inscription?next=${encodeURIComponent(nextPath)}`
                : "/inscription"
            }
            className="font-semibold text-[#8B61B0] hover:underline"
          >
            Créer un compte client
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function ConnexionPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-[#625B70]">
          Chargement...
        </div>
      }
    >
      <ConnexionForm />
    </Suspense>
  );
}
