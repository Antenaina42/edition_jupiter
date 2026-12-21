"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, Send } from "lucide-react";

interface NewsletterFormProps {
  title: string;
  subtitle: string;
}

export function NewsletterForm({ title, subtitle }: NewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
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
        body: JSON.stringify({ email, source: "home_newsletter_v2" }),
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
      <div className="mx-auto max-w-5xl rounded-[38px] jupiter-glass-card p-8 sm:p-14 text-center relative overflow-hidden">
        {/* Decorative luminous rings */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-28 w-72 h-72 rounded-full opacity-45 blur-3xl"
          style={{
            background: "radial-gradient(circle, #E6A6C8, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-28 w-72 h-72 rounded-full opacity-45 blur-3xl"
          style={{
            background: "radial-gradient(circle, #B9A1E6, transparent 70%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[30px] border border-[#A77CC3]/14"
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#6D478E] border border-[#A77CC3]/22 mb-5 shadow-2xs">
            <Mail className="w-3.5 h-3.5" />
            Infolettre Jupiter
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1C1824] mb-3 tracking-tight">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-[#625B70] mb-8">{subtitle}</p>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto p-1.5 rounded-3xl sm:rounded-full bg-white border border-[#A77CC3]/25 shadow-[0_14px_34px_-16px_rgba(109,71,142,0.28)]"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              aria-label="Adresse email pour la newsletter"
              className="flex-1 rounded-full bg-transparent px-5 py-3 text-sm text-[#1C1824] placeholder:text-[#625B70]/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex items-center justify-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
            >
              {status === "loading" ? "Inscription..." : "Rejoindre l'orbite"}
              <Send className="w-4 h-4" />
            </button>
          </form>

          {status === "success" && (
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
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
