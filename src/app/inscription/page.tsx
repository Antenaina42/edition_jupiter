"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";
import {
  GoogleAuthButton,
  getGoogleOAuthErrorMessage,
} from "@/components/auth/GoogleAuthButton";

function InscriptionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useStore();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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
    setError("");

    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone,
          password,
          confirmPassword,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Inscription impossible.");
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push(nextPath);
    } catch {
      setError("Erreur réseau.");
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition";

  return (
    <div className="relative overflow-hidden py-14 sm:py-20 px-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(230,166,200,0.34), rgba(185,161,230,0.36) 50%, transparent 74%)",
        }}
      />

      <div className="relative mx-auto max-w-lg rounded-[32px] jupiter-glass-card p-8 sm:p-10 shadow-[0_32px_70px_-28px_rgba(109,71,142,0.3)]">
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
            Créer un compte
          </h1>
          <p className="text-sm text-[#625B70] mt-1.5">
            Rejoignez l&apos;univers Maison d&apos;Édition Jupiter
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-4 mb-5">
          <GoogleAuthButton
            mode="signup"
            nextPath={nextPath}
            fromPath="/inscription"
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Prénom *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Nom *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
              Adresse email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
              Téléphone *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="034 00 000 00"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
              Mot de passe * (8 caractères min.)
            </label>
            <PasswordInput
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
              Confirmer le mot de passe *
            </label>
            <PasswordInput
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="Retapez votre mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              className={inputClass}
            />
            <PasswordMatchHint
              password={password}
              confirmPassword={confirmPassword}
            />
          </div>

          <button
            type="submit"
            disabled={
              loading ||
              (Boolean(confirmPassword) && password !== confirmPassword)
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.85)] hover:opacity-95 disabled:opacity-60 transition cursor-pointer mt-2"
          >
            {loading ? "Création en cours..." : "Créer mon compte"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-[#625B70]">
          Déjà inscrit ?{" "}
          <Link
            href={
              nextPath !== "/compte"
                ? `/connexion?next=${encodeURIComponent(nextPath)}`
                : "/connexion"
            }
            className="font-semibold text-[#8B61B0] hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function InscriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="py-20 text-center text-sm text-[#625B70]">
          Chargement...
        </div>
      }
    >
      <InscriptionForm />
    </Suspense>
  );
}
