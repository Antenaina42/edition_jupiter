"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatMGA } from "@/lib/constants";

interface SiteHeaderProps {
  shopName: string;
  logoUrl: string;
}

interface QuickBookResult {
  id: string;
  slug: string;
  title: string;
  coverImageUrl: string;
  priceMinor: number | null;
  author: { name: string };
  category: { name: string };
}

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/boutique?catalogType=JUPITER_EDITION", label: "Éditions Jupiter" },
  { href: "/boutique?catalogType=LIBRARY_SELECTION", label: "Librairie" },
  { href: "/collections", label: "Collections" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ shopName, logoUrl }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, openCart, logout } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quickResults, setQuickResults] = useState<QuickBookResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeCatalogParam, setActiveCatalogParam] = useState<string | null>(null);

  useEffect(() => {
    const syncSearch = () => {
      if (typeof window === "undefined") return;
      const sp = new URLSearchParams(window.location.search);
      setActiveCatalogParam(sp.get("catalogType"));
    };
    syncSearch();
    window.addEventListener("popstate", syncSearch);
    return () => window.removeEventListener("popstate", syncSearch);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
        setAccountMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    setAccountMenuOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const q = searchQuery.trim();
    if (q.length < 2) {
      setQuickResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/books?q=${encodeURIComponent(q)}&limit=5`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = (await res.json()) as { items?: QuickBookResult[] };
          setQuickResults(data.items || []);
        }
      } catch {
        // ignore
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchOpen, searchQuery]);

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
    <>
      <header
        className={`sticky top-0 z-40 w-full transition-all duration-300 no-print ${
          scrolled ? "py-2.5" : "py-3.5"
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className={`flex items-center justify-between gap-3 rounded-full px-4 sm:px-5 h-15 sm:h-16 transition-all duration-300 ${
              scrolled
                ? "jupiter-glass shadow-[0_14px_40px_-14px_rgba(82,54,118,0.2)]"
                : "bg-white/82 backdrop-blur-xl border border-[#A77CC3]/16 shadow-[0_8px_28px_-14px_rgba(36,33,43,0.1)]"
            }`}
          >
            {/* Brand Lockup */}
            <Link
              href="/"
              className="flex items-center gap-2.5 group shrink-0"
              aria-label={shopName}
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-white to-[#F4EEFB] border border-[#A77CC3]/20 flex items-center justify-center shadow-xs transition-transform duration-300 group-hover:scale-105">
                <Image
                  src={logoUrl || "/images/jupiter-monogram.png"}
                  alt={shopName}
                  width={34}
                  height={34}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[9px] uppercase tracking-[0.24em] text-[#625B70] font-semibold">
                  Maison d&apos;édition
                </span>
                <span className="font-editorial text-lg sm:text-xl font-bold tracking-tight jupiter-gradient-text">
                  JUPITER
                </span>
              </div>
            </Link>

            {/* Centered Pill Navigation */}
            <nav
              className="hidden lg:flex items-center gap-1 rounded-full bg-[#F6F2FB]/80 border border-[#A77CC3]/12 p-1"
              aria-label="Navigation principale"
            >
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : link.href.includes("catalogType=JUPITER_EDITION")
                    ? pathname === "/boutique" &&
                      activeCatalogParam === "JUPITER_EDITION"
                    : link.href.includes("catalogType=LIBRARY_SELECTION")
                    ? pathname === "/boutique" &&
                      activeCatalogParam !== "JUPITER_EDITION"
                    : pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => {
                      if (link.href.includes("catalogType=JUPITER_EDITION")) {
                        setActiveCatalogParam("JUPITER_EDITION");
                      } else if (link.href.includes("catalogType=LIBRARY_SELECTION")) {
                        setActiveCatalogParam("LIBRARY_SELECTION");
                      } else {
                        setActiveCatalogParam(null);
                      }
                    }}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-colors whitespace-nowrap ${
                      active
                        ? "text-[#6D478E]"
                        : "text-[#474156] hover:text-[#6D478E]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="v2-nav-active-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-white shadow-[0_4px_14px_-4px_rgba(109,71,142,0.25)] border border-[#A77CC3]/18"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex items-center gap-2 rounded-full bg-[#F6F2FB]/90 hover:bg-[#EFE8F9] border border-[#A77CC3]/15 px-3 py-2 text-xs font-medium text-[#625B70] hover:text-[#1C1824] transition cursor-pointer"
                aria-label="Rechercher un livre"
              >
                <Search className="w-4 h-4 text-[#8B61B0]" />
                <span className="hidden xl:inline">Rechercher...</span>
              </button>

              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#FAF6FE] border border-[#A77CC3]/30 px-3 py-1.5 text-xs font-semibold text-[#6D478E] hover:bg-[#F2E9FB] transition"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}

              {user ? (
                <div ref={accountMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountMenuOpen((v) => !v)}
                    aria-expanded={accountMenuOpen}
                    aria-haspopup="menu"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6FE] hover:bg-[#F1E8FB] border border-[#A77CC3]/25 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-[#1C1824] hover:text-[#6D478E] transition cursor-pointer"
                    aria-label="Menu de mon compte"
                  >
                    <span className="w-6 h-6 rounded-full jupiter-gradient-bg text-white flex items-center justify-center text-[10px] font-bold uppercase shrink-0">
                      {user.firstName[0]}
                      {user.lastName[0] || ""}
                    </span>
                    <span className="hidden md:inline max-w-[96px] truncate">
                      {user.firstName}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#6D478E] transition-transform ${
                        accountMenuOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {accountMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.96 }}
                        transition={{ duration: 0.16 }}
                        role="menu"
                        className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white/98 backdrop-blur-xl border border-[#A77CC3]/22 shadow-[0_24px_60px_-16px_rgba(36,24,62,0.28)] overflow-hidden z-50"
                      >
                        <div className="px-4 py-3 bg-[#FAF7FE] border-b border-[#A77CC3]/14">
                          <p className="text-xs font-bold text-[#1C1824] truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-[11px] text-[#625B70] truncate">
                            {user.email}
                          </p>
                        </div>

                        <div className="p-1.5 space-y-0.5 text-xs font-semibold">
                          <Link
                            href="/compte"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#1C1824] hover:bg-[#F5F0FC] hover:text-[#6D478E] transition"
                          >
                            <User className="w-3.5 h-3.5 text-[#8B61B0]" />
                            Mon espace client
                          </Link>
                          <Link
                            href="/compte?tab=orders"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#1C1824] hover:bg-[#F5F0FC] hover:text-[#6D478E] transition"
                          >
                            <Package className="w-3.5 h-3.5 text-[#8B61B0]" />
                            Mes commandes
                          </Link>
                          <Link
                            href="/compte?tab=favorites"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#1C1824] hover:bg-[#F5F0FC] hover:text-[#6D478E] transition"
                          >
                            <Heart className="w-3.5 h-3.5 text-[#8B61B0]" />
                            Mes favoris
                          </Link>
                          {isAdmin && (
                            <Link
                              href="/admin"
                              onClick={() => setAccountMenuOpen(false)}
                              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#6D478E] bg-[#FAF6FE] hover:bg-[#F1E8FB] transition"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Back-Office Admin
                            </Link>
                          )}
                        </div>

                        <div className="p-1.5 border-t border-[#A77CC3]/14">
                          <button
                            type="button"
                            onClick={async () => {
                              setAccountMenuOpen(false);
                              await logout();
                              router.push("/");
                            }}
                            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Déconnexion
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/connexion"
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-2 text-xs font-semibold text-[#1C1824] hover:bg-[#F6F2FB] hover:text-[#6D478E] transition"
                  aria-label="Mon compte"
                >
                  <User className="w-4 h-4 text-[#6D478E]" />
                  <span className="hidden md:inline">Connexion</span>
                </Link>
              )}

              <button
                type="button"
                onClick={openCart}
                className="relative inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-3.5 py-2 text-white shadow-[0_8px_22px_-8px_rgba(152,107,189,0.75)] hover:opacity-95 transition cursor-pointer"
                aria-label="Ouvrir le panier"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="text-xs font-bold tabular-nums">{cartCount}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="lg:hidden p-2 rounded-full text-[#1C1824] hover:bg-[#F6F2FB] transition cursor-pointer"
                aria-label="Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Glass Drawer */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.22 }}
                className="lg:hidden mt-2.5 rounded-3xl jupiter-glass p-4 space-y-2"
              >
                {NAV_LINKS.map((link) => {
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname?.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? "bg-[#F4EEFB] text-[#6D478E]"
                          : "text-[#1C1824] hover:bg-white/70"
                      }`}
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-50" />
                    </Link>
                  );
                })}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-2xl bg-[#FAF6FE] border border-[#A77CC3]/25 px-4 py-3 text-sm font-semibold text-[#6D478E]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Espace Administrateur
                  </Link>
                )}
                {user && (
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileOpen(false);
                      await logout();
                      router.push("/");
                    }}
                    className="w-full flex items-center gap-2 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-600 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Déconnexion ({user.firstName})
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Spotlight Glass Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#1C1824]/25 backdrop-blur-md px-4 pt-20 sm:pt-28"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-white/95 backdrop-blur-2xl border border-[#A77CC3]/25 shadow-[0_32px_90px_-24px_rgba(36,24,62,0.34)] overflow-hidden"
            >
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-3 px-5 py-4 border-b border-[#A77CC3]/15"
              >
                <Search className="w-5 h-5 text-[#8B61B0] shrink-0" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un livre, un auteur, une collection..."
                  className="flex-1 bg-transparent text-base text-[#1C1824] placeholder:text-[#625B70]/60 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full jupiter-gradient-bg px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  Chercher
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 rounded-full text-[#625B70] hover:bg-[#F5F2FA] cursor-pointer"
                  aria-label="Fermer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>

              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {searchQuery.trim().length < 2 ? (
                  <div className="py-6 text-center space-y-3">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6FE] border border-[#A77CC3]/20 px-3.5 py-1 text-xs font-semibold text-[#6D478E]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Recherches populaires
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      {[
                        "Lisy",
                        "Atomic Habits",
                        "Coréen",
                        "Auditorium",
                        "Père riche",
                        "Rainbow Seven",
                      ].map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setSearchQuery(term)}
                          className="rounded-full bg-[#F5F2FA] hover:bg-[#EAE1F7] px-3.5 py-1.5 text-xs font-medium text-[#1C1824] transition cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : searching ? (
                  <p className="py-6 text-center text-xs text-[#625B70]">
                    Recherche dans le catalogue Jupiter...
                  </p>
                ) : quickResults.length === 0 ? (
                  <p className="py-6 text-center text-sm text-[#625B70]">
                    Aucun résultat immédiat pour « {searchQuery} ».
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {quickResults.map((item) => (
                      <Link
                        key={item.id}
                        href={`/livres/${item.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3.5 rounded-2xl p-2.5 hover:bg-[#FAF6FE] transition group"
                      >
                        <div className="relative w-11 h-15 rounded-lg overflow-hidden bg-[#F5F2FA] shrink-0 shadow-xs">
                          <Image
                            src={item.coverImageUrl}
                            alt={item.title}
                            fill
                            unoptimized
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-[#1C1824] group-hover:text-[#6D478E] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#625B70] truncate">
                            {item.author.name} · {item.category.name}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-[#6D478E] shrink-0">
                          {formatMGA(item.priceMinor)}
                        </span>
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleSearch}
                      className="w-full mt-2 rounded-2xl bg-[#F6F2FB] hover:bg-[#EDE4F8] py-2.5 text-xs font-semibold text-[#6D478E] transition cursor-pointer"
                    >
                      Voir tous les résultats pour « {searchQuery} » →
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
