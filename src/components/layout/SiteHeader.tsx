"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

interface SiteHeaderProps {
  shopName: string;
  logoUrl: string;
}

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/boutique", label: "Boutique" },
  { href: "/collections", label: "Nos collections" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ shopName, logoUrl }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, openCart } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isAdmin =
    user?.roleCode === "SUPER_ADMIN" ||
    user?.roleCode === "ADMIN" ||
    user?.roleCode === "GESTIONNAIRE";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/boutique?q=${encodeURIComponent(q)}` : "/boutique");
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/92 backdrop-blur-md border-b border-[#A77CC3]/15 no-print">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group shrink-0"
          aria-label={shopName}
        >
          <div className="relative w-10 h-10 flex items-center justify-center">
            <Image
              src={logoUrl || "/images/jupiter-monogram.png"}
              alt={shopName}
              width={40}
              height={40}
              className="object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#5F596E] font-medium">
              Maison d&apos;édition
            </span>
            <span className="font-editorial text-lg sm:text-xl font-bold tracking-tight jupiter-gradient-text">
              JUPITER
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Navigation principale">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  active
                    ? "text-[#A77CC3]"
                    : "text-[#24212B] hover:text-[#A77CC3]"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full jupiter-gradient-bg" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="p-2 rounded-full text-[#24212B] hover:bg-[#F5F4F8] hover:text-[#A77CC3] transition cursor-pointer"
            aria-label="Rechercher un livre"
          >
            <Search className="w-5 h-5" />
          </button>

          {isAdmin && (
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] border border-[#A77CC3]/25 px-3 py-1.5 text-xs font-semibold text-[#A77CC3] hover:bg-[#EEEAF7] transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/compte" : "/connexion"}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium text-[#24212B] hover:bg-[#F5F4F8] hover:text-[#A77CC3] transition"
            aria-label="Mon compte"
          >
            <User className="w-5 h-5" />
            <span className="hidden md:inline max-w-[110px] truncate text-xs font-medium">
              {user ? user.firstName : "Compte"}
            </span>
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] hover:bg-[#EDE9F6] px-3 py-2 text-[#24212B] transition cursor-pointer"
            aria-label="Ouvrir le panier"
          >
            <ShoppingBag className="w-5 h-5 text-[#A77CC3]" />
            <span className="text-xs font-bold tabular-nums">{cartCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-full text-[#24212B] hover:bg-[#F5F4F8] cursor-pointer"
            aria-label="Menu mobile"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Search Bar Dropdown */}
      {searchOpen && (
        <div className="border-t border-[#A77CC3]/15 bg-[#FAF9FD] py-3 px-4">
          <form
            onSubmit={handleSearch}
            className="mx-auto max-w-3xl flex items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher par titre, auteur ou ISBN..."
                autoFocus
                className="w-full rounded-full bg-white border border-[#A77CC3]/30 pl-10 pr-4 py-2.5 text-sm text-[#24212B] placeholder:text-[#5F596E]/60 focus:outline-none focus:ring-2 focus:ring-[#B9A1E6]"
              />
            </div>
            <button
              type="submit"
              className="rounded-full jupiter-gradient-bg px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition cursor-pointer"
            >
              Rechercher
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#A77CC3]/15 bg-white px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block rounded-xl px-4 py-2.5 text-sm font-medium ${
                pathname === link.href
                  ? "bg-[#F5F4F8] text-[#A77CC3]"
                  : "text-[#24212B] hover:bg-[#FAF9FD]"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-[#A77CC3]/10 flex flex-wrap gap-2">
            <Link
              href={user ? "/compte" : "/connexion"}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F4F8] px-4 py-2 text-xs font-semibold text-[#24212B]"
            >
              <User className="w-3.5 h-3.5 text-[#A77CC3]" />
              {user ? `Mon compte (${user.firstName})` : "Se connecter"}
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-4 py-2 text-xs font-semibold text-white"
              >
                <Sparkles className="w-3.5 h-3.5" /> Back-Office Admin
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
