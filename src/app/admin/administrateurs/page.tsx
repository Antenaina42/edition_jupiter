"use client";

import React, { useEffect, useState } from "react";
import { Shield, UserPlus } from "lucide-react";

interface AdminRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isActive: boolean;
  lastLoginAt: string | null;
  role: { code: string; name: string };
}

interface LogRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  createdAt: string;
  adminUser: { firstName: string; lastName: string; email: string } | null;
}

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [roleCode, setRoleCode] = useState<"SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE">(
    "ADMIN"
  );
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const load = async () => {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { admins: AdminRow[]; logs: LogRow[] };
      setAdmins(d.admins);
      setLogs(d.logs);
    } else if (res.status === 403) {
      setMsg("Section réservée exclusivement au rôle SUPER ADMIN.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ firstName, lastName, email, roleCode, password }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(d.error || "Impossible de créer l'administrateur.");
      return;
    }
    setFirstName("");
    setLastName("");
    setEmail("");
    setPassword("");
    await load();
  };

  const toggleActive = async (a: AdminRow) => {
    const res = await fetch(`/api/admin/users/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !a.isActive }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsg(d.error || "Erreur.");
      return;
    }
    await load();
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Sécurité & Permissions
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des administrateurs
        </h1>
      </div>

      {msg && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs font-semibold text-amber-800">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <h2 className="font-editorial text-lg font-bold text-[#24212B] flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-[#A77CC3]" /> Nouvel accès équipe
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            type="text"
            required
            placeholder="Prénom"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Nom"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email professionnel"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
          <select
            value={roleCode}
            onChange={(e) =>
              setRoleCode(e.target.value as "SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE")
            }
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          >
            <option value="ADMIN">ADMIN (Livres, commandes, clients, contenu)</option>
            <option value="GESTIONNAIRE">GESTIONNAIRE (Catalogue & stocks)</option>
            <option value="SUPER_ADMIN">SUPER ADMIN (Accès total)</option>
          </select>
          <input
            type="password"
            required
            minLength={8}
            placeholder="Mot de passe initial (min. 8 car.)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white cursor-pointer"
        >
          <Shield className="w-4 h-4" /> Créer le compte administrateur
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[#A77CC3]/15 font-editorial font-bold text-base">
            Équipe d&apos;administration
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF9FD] text-[#5F596E]">
              <tr>
                <th className="px-4 py-2.5">Nom</th>
                <th className="px-4 py-2.5">Rôle</th>
                <th className="px-4 py-2.5">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {admins.map((a) => (
                <tr key={a.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#24212B]">
                      {a.firstName} {a.lastName}
                    </p>
                    <p className="text-[#5F596E]">{a.email}</p>
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#A77CC3]">
                    {a.role.code}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(a)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        a.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-[#5F596E]"
                      }`}
                    >
                      {a.isActive ? "Actif" : "Désactivé"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#A77CC3]/15 font-editorial font-bold text-base">
            Journal d&apos;activité administrative
          </div>
          <div className="divide-y divide-[#A77CC3]/10 max-h-96 overflow-y-auto">
            {logs.map((l) => (
              <div key={l.id} className="px-4 py-3 text-xs space-y-0.5">
                <div className="flex justify-between font-semibold">
                  <span className="text-[#24212B]">{l.action}</span>
                  <span className="text-[#A77CC3]">{l.entityType}</span>
                </div>
                <p className="text-[#5F596E]">
                  Par : {l.adminUser ? `${l.adminUser.firstName} ${l.adminUser.lastName}` : "Système"}
                </p>
                <p className="text-[10px] text-[#5F596E]/80">
                  {new Date(l.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
