"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";

interface NewsletterFormProps {
  title: string;
  subtitle: string;
}

export function NewsletterForm({ title, subtitle }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "home_newsletter" }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Inscription impossible.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Inscription confirmée !");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl rounded-3xl bg-gradient-to-br from-[#FAF9FD] via-white to-[#F5ECFA] border border-[#A77CC3]/25 p-8 sm:p-14 shadow-[0_24px_60px_-20px_rgba(167,124,195,0.28)] text-center relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full opacity-35 blur-3xl"
          style={{ background: "radial-gradient(circle, #E6A6C8, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full opacity-35 blur-3xl"
          style={{ background: "radial-gradient(circle, #B9A1E6, transparent 70%)" }}
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#A77CC3] border border-[#A77CC3]/20 mb-4">
            <Mail className="w-3.5 h-3.5" />
            Infolettre Jupiter
          </div>
          <h2 className="font-editorial text-2xl sm:text-4xl font-bold text-[#24212B] mb-3">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#5F596E] mb-8">{subtitle}</p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              aria-label="Adresse email pour la newsletter"
              className="flex-1 rounded-full bg-white border border-[#A77CC3]/30 px-5 py-3.5 text-sm text-[#24212B] placeholder:text-[#5F596E]/60 focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
            >
              {status === "loading" ? "Inscription..." : "S'inscrire"}
              <Send className="w-4 h-4" />
            </button>
          </form>

          {status === "success" && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              {message}
            </p>
          )}
          {status === "error" && (
            <p className="mt-4 text-sm font-medium text-rose-600">{message}</p>
          )}
        </div>
      </div>
    </section>
  );
}
