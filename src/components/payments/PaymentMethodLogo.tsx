import React from "react";
import Image from "next/image";
import { PAYMENT_METHOD_LABELS } from "@/lib/constants";

export type KnownPaymentMethod =
  | "MVOLA"
  | "ORANGE_MONEY"
  | "AIRTEL_MONEY"
  | "CARD_HOSTED"
  | "STRIPE_CARD"
  | string;

const LOGO_ASSETS: Record<
  string,
  { src: string; alt: string; selfCard?: boolean }
> = {
  MVOLA: {
    src: "/images/payments/mvola.png",
    alt: "MVola Mobile Money",
    selfCard: true,
  },
  ORANGE_MONEY: {
    src: "/images/payments/orange-money.png",
    alt: "Orange Money",
  },
  AIRTEL_MONEY: {
    src: "/images/payments/airtel-money.png",
    alt: "Airtel Money",
  },
  CARD_HOSTED: {
    src: "/images/payments/visa-mastercard.png",
    alt: "Visa / MasterCard",
  },
  STRIPE_CARD: {
    src: "/images/payments/visa-mastercard.png",
    alt: "Visa / MasterCard (Stripe)",
  },
};

const SIZE_CLASSES = {
  xs: "w-14 h-7 px-1.5 py-1",
  sm: "w-[76px] h-[34px] px-2 py-1",
  md: "w-[92px] h-[40px] px-2 py-1.5",
  lg: "w-[110px] h-[46px] px-2.5 py-1.5",
} as const;

export function PaymentMethodLogo({
  method,
  size = "md",
  showLabel = false,
  className = "",
}: {
  method: KnownPaymentMethod;
  size?: keyof typeof SIZE_CLASSES;
  showLabel?: boolean;
  className?: string;
}) {
  const asset = LOGO_ASSETS[method];
  const label = PAYMENT_METHOD_LABELS[method] || method;

  if (!asset) {
    return (
      <span className={`inline-flex items-center font-semibold ${className}`}>
        {label}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
      <span
        className={`inline-flex items-center justify-center overflow-hidden rounded-lg bg-white border border-[#A77CC3]/18 shrink-0 shadow-[0_2px_8px_-3px_rgba(36,33,43,0.12)] ${SIZE_CLASSES[size]} ${
          asset.selfCard ? "!p-0.5" : ""
        }`}
        title={asset.alt}
      >
        <Image
          src={asset.src}
          alt={asset.alt}
          width={140}
          height={56}
          unoptimized
          className="max-h-full max-w-full w-auto h-auto object-contain"
        />
      </span>
      {showLabel && <span>{label}</span>}
    </span>
  );
}
