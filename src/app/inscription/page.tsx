"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export default function InscriptionPage() {
  const router = useRouter();
  const { refreshUser } = useStore();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, phone, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Inscription impossible.");
        setLoading(false);
        return;
      }
      await refreshUser();
      router.push("/compte");
    } catch {
      setError("Erreur réseau.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-14">
      <div className="rounded-3xl bg-white border border-[#A77CC3]/20 p-8 shadow-[0_24px_60px_-20px_rgba(167,124,195,0.22)]">
        <div className="text-center mb-8">
          <Image
            src="/images/jupiter-monogram.png"
            alt="Jupiter"
            width={56}
            height={56}
            className="mx-auto mb-3"
          />
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Créer un compte
          </h1>
          <p className="text-sm text-[#5F596E] mt-1">
            Rejoignez l&apos;univers Maison d&apos;Édition Jupiter
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                Prénom *
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                Nom *
              </label>
              <input
                type="text"
                required
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Adresse email *
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Téléphone *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="034 00 000 00"
              className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Mot de passe * (8 caractères min.)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg py-3 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Création en cours..." : "Créer mon compte"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-[#5F596E]">
          Déjà inscrit ?{" "}
          <Link
            href="/connexion"
            className="font-semibold text-[#A77CC3] hover:underline"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </div>
  );
}
