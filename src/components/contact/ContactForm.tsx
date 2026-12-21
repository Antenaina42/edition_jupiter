"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Erreur lors de l'envoi.");
        return;
      }
      setStatus("sent");
      setFeedback(data.message || "Message envoyé !");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus("error");
      setFeedback("Erreur réseau.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[28px] jupiter-glass-card p-6 sm:p-8 space-y-5"
    >
      <div>
        <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1C1824]">
          Envoyez-nous un message
        </h2>
        <p className="text-xs sm:text-sm text-[#625B70] mt-1">
          Tous les champs marqués d&apos;un astérisque (*) sont obligatoires.
        </p>
      </div>

      {status === "sent" && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-2.5 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {feedback}
        </div>
      )}
      {status === "error" && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
            Nom complet *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
          />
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
            className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
            Téléphone
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
            Sujet *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-2.5 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[#625B70] mb-1.5">
          Votre message *
        </label>
        <textarea
          rows={5}
          required
          minLength={10}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-2xl bg-white/95 border border-[#A77CC3]/25 px-4 py-3 text-sm text-[#1C1824] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40 transition"
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(152,107,189,0.8)] hover:opacity-95 disabled:opacity-60 transition cursor-pointer"
      >
        {status === "loading" ? "Envoi en cours..." : "Envoyer le message"}
        <Send className="w-4 h-4" />
      </button>
    </form>
  );
}
