"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
  ChevronDown,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Percent,
  Settings,
  Shield,
  ShoppingCart,
  Truck,
  User as UserIcon,
  Users,
  X,
  FileEdit,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth";
import { PERMISSIONS, type PermissionCode } from "@/lib/constants";

interface AdminNavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: PermissionCode;
}

const ADMIN_NAV: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    permission: PERMISSIONS.DASHBOARD_VIEW,
  },
  {
    href: "/admin/livres",
    label: "Livres",
    icon: BookOpen,
    permission: PERMISSIONS.BOOKS_READ,
  },
  {
    href: "/admin/categories",
    label: "Collections",
    icon: FolderTree,
    permission: PERMISSIONS.CATEGORIES_MANAGE,
  },
  {
    href: "/admin/commandes",
    label: "Commandes",
    icon: ShoppingCart,
    permission: PERMISSIONS.ORDERS_READ,
  },
  {
    href: "/admin/stocks",
    label: "Stocks",
    icon: Boxes,
    permission: PERMISSIONS.STOCK_MANAGE,
  },
  {
    href: "/admin/clients",
    label: "Clients",
    icon: Users,
    permission: PERMISSIONS.CUSTOMERS_READ,
  },
  {
    href: "/admin/promotions",
    label: "Promotions",
    icon: Percent,
    permission: PERMISSIONS.PROMOTIONS_MANAGE,
  },
  {
    href: "/admin/livraisons",
    label: "Livraisons",
    icon: Truck,
    permission: PERMISSIONS.DELIVERY_MANAGE,
  },
  {
    href: "/admin/contenu",
    label: "Contenu & Messages",
    icon: FileEdit,
    permission: PERMISSIONS.CONTENT_MANAGE,
  },
  {
    href: "/admin/parametres",
    label: "Paramètres",
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_MANAGE,
  },
  {
    href: "/admin/administrateurs",
    label: "Administrateurs",
    icon: Shield,
    permission: PERMISSIONS.ADMINS_MANAGE,
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: AuthenticatedUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const allowedNav = ADMIN_NAV.filter(
    (item) =>
      user.roleCode === "SUPER_ADMIN" ||
      user.permissions.includes(item.permission)
  );

  const currentNav =
    allowedNav.find((item) =>
      item.href === "/admin"
        ? pathname === "/admin"
        : pathname?.startsWith(item.href)
    ) || allowedNav[0];

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenuOpen(false);
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    setUserMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/connexion");
  };

  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#A77CC3]/15">
      <div className="px-5 py-5 border-b border-[#A77CC3]/15 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Image
            src="/images/jupiter-monogram.png"
            alt="Jupiter"
            width={34}
            height={34}
            className="object-contain"
          />
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#5F596E]">
              Back-Office
            </p>
            <p className="font-editorial text-base font-bold jupiter-gradient-text">
              JUPITER
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#5F596E] hover:bg-[#F5F4F8]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {allowedNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-gradient-to-r from-[#E6A6C8]/25 to-[#B9A1E6]/25 text-[#24212B] font-semibold border border-[#A77CC3]/25"
                  : "text-[#5F596E] hover:bg-[#FAF9FD] hover:text-[#24212B]"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  active ? "text-[#A77CC3]" : "text-[#5F596E]"
                }`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#A77CC3]/15 bg-[#FAF9FD]">
        <Link
          href="/"
          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#A77CC3]/20 py-2 text-xs font-semibold text-[#24212B] hover:bg-[#F5F4F8] transition"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#A77CC3]" />
          Voir la boutique publique
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9FD] flex w-full">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {navContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#24212B]/30"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-full h-full">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content — Full Width */}
      <div className="flex-1 min-w-0 flex flex-col w-full">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#A77CC3]/15 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#24212B] hover:bg-[#F5F4F8] cursor-pointer"
              aria-label="Ouvrir le menu admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <BarChart3 className="w-4 h-4 text-[#A77CC3] shrink-0" />
              <span className="font-editorial text-base sm:text-lg font-bold text-[#24212B] truncate">
                {currentNav?.label || "Administration Jupiter"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#FAF7FE] border border-[#A77CC3]/25 px-3.5 py-1.5 text-xs font-semibold text-[#6D478E] hover:bg-[#F2E9FB] transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Boutique
            </Link>

            {/* Top-right Account Dropdown with Logout */}
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#FAF7FE] border border-[#A77CC3]/25 pl-1.5 pr-3 py-1 transition cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full jupiter-gradient-bg text-white flex items-center justify-center text-xs font-bold uppercase shrink-0">
                  {user.firstName[0]}
                  {user.lastName[0] || ""}
                </span>
                <span className="hidden sm:flex flex-col items-start leading-tight text-left">
                  <span className="text-xs font-bold text-[#24212B] max-w-[130px] truncate">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="text-[10px] font-semibold text-[#A77CC3]">
                    {user.roleName}
                  </span>
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#5F596E] transition-transform ${
                    userMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-[#A77CC3]/22 shadow-[0_24px_60px_-16px_rgba(36,24,62,0.25)] overflow-hidden z-50"
                >
                  <div className="px-4 py-3 bg-[#FAF9FD] border-b border-[#A77CC3]/15">
                    <p className="text-xs font-bold text-[#24212B] truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-[11px] text-[#5F596E] truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5 text-xs font-semibold">
                    <Link
                      href="/compte"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#24212B] hover:bg-[#FAF7FE] hover:text-[#6D478E]"
                    >
                      <UserIcon className="w-3.5 h-3.5 text-[#A77CC3]" />
                      Mon compte personnel
                    </Link>
                    <Link
                      href="/admin/parametres"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#24212B] hover:bg-[#FAF7FE] hover:text-[#6D478E]"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#A77CC3]" />
                      Paramètres système
                    </Link>
                    <Link
                      href="/"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[#24212B] hover:bg-[#FAF7FE] hover:text-[#6D478E]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#A77CC3]" />
                      Boutique publique
                    </Link>
                  </div>
                  <div className="p-1.5 border-t border-[#A77CC3]/15">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Déconnexion
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
