"use client";

import React, { useEffect, useState } from "react";

interface GoogleAuthButtonProps {
  mode?: "signup" | "login";
  nextPath?: string;
  fromPath?: string;
  onUnavailableMessage?: (msg: string) => void;
}

export function GoogleAuthButton({
  mode = "signup",
  nextPath = "/compte",
  fromPath = "/inscription",
  onUnavailableMessage,
}: GoogleAuthButtonProps) {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/google/status", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d: { enabled?: boolean }) => {
        if (active) setConfigured(Boolean(d.enabled));
      })
      .catch(() => {
        if (active) setConfigured(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleClick = () => {
    if (configured === false) {
      if (onUnavailableMessage) {
        onUnavailableMessage(
          "La connexion Google n'est pas encore activée par l'administrateur (Paramètres > Connexion Google OAuth). Utilisez le formulaire email ci-dessous."
        );
      }
      return;
    }
    setRedirecting(true);
    const params = new URLSearchParams({
      next: nextPath,
      from: fromPath,
    });
    window.location.href = `/api/auth/google?${params.toString()}`;
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={redirecting}
      className="w-full inline-flex items-center justify-center gap-3 rounded-full bg-white hover:bg-[#FAF7FE] border border-[#A77CC3]/30 px-5 py-3 text-sm font-semibold text-[#1C1824] shadow-[0_8px_22px_-12px_rgba(36,24,62,0.22)] hover:border-[#A77CC3]/60 transition cursor-pointer disabled:opacity-60"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          fill="#EA4335"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          fill="#4285F4"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          fill="#FBBC05"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          fill="#34A853"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      <span>
        {redirecting
          ? "Redirection vers Google..."
          : mode === "signup"
          ? "S'inscrire avec Google"
          : "Continuer avec Google"}
      </span>
    </button>
  );
}

export function getGoogleOAuthErrorMessage(code: string | null): string {
  switch (code) {
    case "not_configured":
      return "La connexion Google n'est pas encore configurée dans le back-office (Paramètres > Connexion Google OAuth).";
    case "cancelled":
      return "Connexion avec Google annulée.";
    case "email_unverified":
      return "Votre adresse email Google doit être vérifiée pour créer un compte.";
    case "account_disabled":
      return "Ce compte est désactivé. Contactez Maison d'Édition Jupiter.";
    case "invalid_state":
    case "token_exchange_failed":
    case "profile_fetch_failed":
    case "oauth_error":
      return "Impossible de finaliser la connexion Google. Veuillez réessayer.";
    default:
      return "";
  }
}
