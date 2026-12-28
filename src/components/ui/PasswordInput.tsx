"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  leftIcon?: React.ReactNode;
  wrapperClassName?: string;
}

export function PasswordInput({
  leftIcon,
  className = "",
  wrapperClassName = "",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={`relative ${wrapperClassName}`}>
      {leftIcon && (
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B61B0] flex items-center">
          {leftIcon}
        </span>
      )}
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`${className} ${leftIcon ? "pl-11" : ""} pr-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={
          visible
            ? "Masquer le mot de passe"
            : "Afficher le mot de passe"
        }
        title={visible ? "Masquer" : "Afficher"}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-[#625B70] hover:text-[#6D478E] hover:bg-[#F5F0FC] transition cursor-pointer"
      >
        {visible ? (
          <EyeOff className="w-4 h-4" />
        ) : (
          <Eye className="w-4 h-4" />
        )}
      </button>
    </div>
  );
}

export function PasswordMatchHint({
  password,
  confirmPassword,
  minLength = 8,
}: {
  password: string;
  confirmPassword: string;
  minLength?: number;
}) {
  if (!confirmPassword) return null;

  const matches = password === confirmPassword;
  const longEnough = password.length >= minLength;

  if (!matches) {
    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-rose-600">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Les deux mots de passe ne correspondent pas.
      </p>
    );
  }

  if (!longEnough) {
    return (
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-amber-700">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Minimum {minLength} caractères requis.
      </p>
    );
  }

  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      Les mots de passe correspondent.
    </p>
  );
}
