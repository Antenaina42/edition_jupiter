"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Boxes,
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

  const allowedNav = ADMIN_NAV.filter(
    (item) =>
      user.roleCode === "SUPER_ADMIN" ||
      user.permissions.includes(item.permission)
  );

  const handleLogout = async () => {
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

      <div className="p-4 border-t border-[#A77CC3]/15 space-y-3 bg-[#FAF9FD]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full jupiter-gradient-bg text-white flex items-center justify-center text-xs font-bold">
            {user.firstName[0]}
            {user.lastName[0]}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#24212B] truncate">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[10px] font-semibold text-[#A77CC3] truncate">
              {user.roleName}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-[#A77CC3]/20 py-1.5 text-[11px] font-semibold text-[#24212B] hover:bg-[#F5F4F8]"
          >
            <ExternalLink className="w-3 h-3" /> Boutique
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-white border border-[#A77CC3]/20 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="w-3 h-3" /> Sortir
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9FD] flex">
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

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-[#A77CC3]/15 px-4 h-14 flex items-center justify-between no-print">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-[#24212B] hover:bg-[#F5F4F8]"
            aria-label="Ouvrir le menu admin"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-editorial text-base font-bold jupiter-gradient-text flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-[#A77CC3]" /> Administration Jupiter
          </span>
          <Link href="/" className="text-xs font-semibold text-[#A77CC3]">
            Boutique
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
