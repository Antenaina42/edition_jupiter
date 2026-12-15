"use client";

import React, { useState } from "react";
import Link from "next/link";

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    setSent(true);
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl bg-white border border-[#A77CC3]/20 p-8 shadow-sm space-y-5">
        <h1 className="font-editorial text-2xl font-bold text-[#24212B]">
          Mot de passe oublié
        </h1>
        {sent ? (
          <p className="text-sm text-[#5F596E]">
            Si un compte correspond à cette adresse email, vous recevrez un lien de réinitialisation valable 1 heure.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-[#5F596E]">
              Saisissez votre adresse email pour recevoir un lien de réinitialisation sécurisé.
            </p>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              className="w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full jupiter-gradient-bg py-3 text-sm font-semibold text-white cursor-pointer"
            >
              {loading ? "Envoi..." : "Envoyer le lien"}
            </button>
          </form>
        )}
        <Link
          href="/connexion"
          className="block text-center text-xs font-semibold text-[#A77CC3] hover:underline"
        >
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
