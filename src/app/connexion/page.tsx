"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

function ConnexionForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshUser } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      const next = searchParams.get("next");
      if (next && next.startsWith("/")) {
        router.push(next);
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
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl bg-white border border-[#A77CC3]/20 p-8 shadow-[0_24px_60px_-20px_rgba(167,124,195,0.22)]">
        <div className="text-center mb-8">
          <Image
            src="/images/jupiter-monogram.png"
            alt="Jupiter"
            width={58}
            height={58}
            className="mx-auto mb-3"
          />
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Connexion
          </h1>
          <p className="text-sm text-[#5F596E] mt-1">
            Accédez à votre espace Maison d&apos;Édition Jupiter
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1.5">
              Adresse email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A77CC3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#A77CC3]/25 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#5F596E]">
                Mot de passe
              </label>
              <Link
                href="/mot-de-passe-oublie"
                className="text-xs font-medium text-[#A77CC3] hover:underline"
              >
                Mot de passe oublié ?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A77CC3] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-[#A77CC3]/25 pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Connexion..." : "Se connecter"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5F596E]">
          Pas encore de compte ?{" "}
          <Link
            href="/inscription"
            className="font-semibold text-[#A77CC3] hover:underline"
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
    <Suspense fallback={<div className="py-20 text-center text-sm">Chargement...</div>}>
      <ConnexionForm />
    </Suspense>
  );
}
