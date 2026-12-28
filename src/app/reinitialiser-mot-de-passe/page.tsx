"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";

function ResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setStatus("error");
      setMsg("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, confirmPassword }),
    });
    const data = (await res.json()) as { message?: string; error?: string };
    if (!res.ok) {
      setStatus("error");
      setMsg(data.error || "Impossible de réinitialiser le mot de passe.");
      return;
    }
    setStatus("done");
    setMsg(data.message || "Mot de passe réinitialisé.");
  };

  const inputClass =
    "w-full rounded-xl border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40";

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl bg-white border border-[#A77CC3]/20 p-8 shadow-sm space-y-5">
        <h1 className="font-editorial text-2xl font-bold text-[#24212B]">
          Nouveau mot de passe
        </h1>
        {status === "done" ? (
          <div className="space-y-4">
            <p className="text-sm text-emerald-700 font-medium">{msg}</p>
            <Link
              href="/connexion"
              className="inline-block rounded-full jupiter-gradient-bg px-6 py-2.5 text-sm font-semibold text-white"
            >
              Se connecter
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {status === "error" && (
              <p className="text-xs font-medium text-rose-600">{msg}</p>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Nouveau mot de passe (min. 8 caractères)
              </label>
              <PasswordInput
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                placeholder="Nouveau mot de passe"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
                Confirmer le nouveau mot de passe
              </label>
              <PasswordInput
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                leftIcon={<Lock className="w-4 h-4" />}
                placeholder="Retapez votre nouveau mot de passe"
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
                Boolean(confirmPassword) && password !== confirmPassword
              }
              className="w-full rounded-full jupiter-gradient-bg py-3 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              Enregistrer le mot de passe
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm">Chargement...</div>
      }
    >
      <ResetForm />
    </Suspense>
  );
}
