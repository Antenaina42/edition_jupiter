"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  Lock,
  Shield,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";

interface AdminRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  role: { code: "SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE"; name: string };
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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [roleCode, setRoleCode] = useState<
    "SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE"
  >("ADMIN");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [msgError, setMsgError] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/users", { cache: "no-store" });
    if (res.ok) {
      const d = (await res.json()) as { admins: AdminRow[]; logs: LogRow[] };
      setAdmins(d.admins);
      setLogs(d.logs);
    } else if (res.status === 403) {
      setMsgError(true);
      setMsg("Section réservée exclusivement au rôle SUPER ADMIN.");
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setRoleCode("ADMIN");
    setPassword("");
    setConfirmPassword("");
  };

  const handleEdit = (a: AdminRow) => {
    setEditingId(a.id);
    setFirstName(a.firstName);
    setLastName(a.lastName);
    setEmail(a.email);
    setPhone(a.phone || "");
    setRoleCode(a.role.code);
    setPassword("");
    setConfirmPassword("");
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setMsgError(false);

    if (!editingId && password.length < 8) {
      setMsgError(true);
      setMsg("Le mot de passe initial doit contenir au moins 8 caractères.");
      return;
    }
    if ((password || confirmPassword) && password !== confirmPassword) {
      setMsgError(true);
      setMsg("Les deux mots de passe ne correspondent pas.");
      return;
    }

    const payload = editingId
      ? {
          firstName,
          lastName,
          email,
          phone: phone || null,
          roleCode,
          ...(password ? { password, confirmPassword } : {}),
        }
      : {
          firstName,
          lastName,
          email,
          phone: phone || null,
          roleCode,
          password,
          confirmPassword,
        };

    const res = await fetch(
      editingId ? `/api/admin/users/${editingId}` : "/api/admin/users",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsgError(true);
      setMsg(d.error || "Impossible d'enregistrer l'administrateur.");
      return;
    }
    setMsgError(false);
    setMsg(
      editingId
        ? "Compte administrateur mis à jour avec succès."
        : "Nouveau compte administrateur créé avec succès."
    );
    resetForm();
    await load();
  };

  const toggleActive = async (a: AdminRow) => {
    setMsg("");
    const res = await fetch(`/api/admin/users/${a.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !a.isActive }),
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsgError(true);
      setMsg(d.error || "Erreur.");
      return;
    }
    await load();
  };

  const handleDelete = async (a: AdminRow) => {
    if (
      !confirm(
        `Supprimer le compte administrateur « ${a.firstName} ${a.lastName} » (${a.email}) ?`
      )
    ) {
      return;
    }
    setMsg("");
    const res = await fetch(`/api/admin/users/${a.id}`, {
      method: "DELETE",
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsgError(true);
      setMsg(d.error || "Impossible de supprimer cet administrateur.");
      return;
    }
    setMsgError(false);
    setMsg("Administrateur supprimé.");
    if (editingId === a.id) resetForm();
    await load();
  };

  const inputClass =
    "w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm text-[#24212B] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40";

  return (
    <div className="space-y-8 w-full">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
          Sécurité &amp; Permissions
        </p>
        <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
          Gestion des administrateurs
        </h1>
      </div>

      {msg && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
            msgError
              ? "bg-amber-50 border-amber-200 text-amber-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {msg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#A77CC3]/18 p-6 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-editorial text-lg font-bold text-[#24212B] flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#A77CC3]" />
            {editingId
              ? "Modifier l'accès administrateur"
              : "Nouvel accès équipe"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-full bg-[#F5F4F8] px-3.5 py-1.5 text-xs font-semibold text-[#24212B] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Annuler la modification
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Prénom *
            </label>
            <input
              type="text"
              required
              placeholder="Prénom"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Nom *
            </label>
            <input
              type="text"
              required
              placeholder="Nom"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Email professionnel *
            </label>
            <input
              type="email"
              required
              placeholder="Email professionnel"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Téléphone
            </label>
            <input
              type="tel"
              placeholder="034 00 000 00"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Rôle *
            </label>
            <select
              value={roleCode}
              onChange={(e) =>
                setRoleCode(
                  e.target.value as "SUPER_ADMIN" | "ADMIN" | "GESTIONNAIRE"
                )
              }
              className={inputClass}
            >
              <option value="ADMIN">
                ADMIN (Livres, commandes, clients, contenu)
              </option>
              <option value="GESTIONNAIRE">
                GESTIONNAIRE (Catalogue &amp; stocks)
              </option>
              <option value="SUPER_ADMIN">SUPER ADMIN (Accès total)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#A77CC3]/15">
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              {editingId
                ? "Nouveau mot de passe (optionnel, min. 8 car.)"
                : "Mot de passe initial * (min. 8 car.)"}
            </label>
            <PasswordInput
              required={!editingId}
              minLength={password ? 8 : undefined}
              autoComplete="new-password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5F596E] mb-1">
              Confirmer le mot de passe {(!editingId || Boolean(password)) && "*"}
            </label>
            <PasswordInput
              required={!editingId || Boolean(password)}
              minLength={password ? 8 : undefined}
              autoComplete="new-password"
              placeholder="Retapez le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              leftIcon={<Lock className="w-4 h-4" />}
              className={inputClass}
            />
            <PasswordMatchHint
              password={password}
              confirmPassword={confirmPassword}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={
            Boolean(password || confirmPassword) && password !== confirmPassword
          }
          className="inline-flex items-center gap-1.5 rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
        >
          <Shield className="w-4 h-4" />
          {editingId
            ? "Enregistrer les modifications"
            : "Créer le compte administrateur"}
        </button>
      </form>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto">
          <div className="px-5 py-3.5 border-b border-[#A77CC3]/15 font-editorial font-bold text-base">
            Équipe d&apos;administration ({admins.length})
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-[#FAF9FD] text-[#5F596E]">
              <tr>
                <th className="px-4 py-2.5">Nom &amp; Email</th>
                <th className="px-4 py-2.5">Rôle</th>
                <th className="px-4 py-2.5">Statut</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#A77CC3]/10">
              {admins.map((a) => (
                <tr key={a.id} className="hover:bg-[#FAF9FD]/60">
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
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleEdit(a)}
                      title="Modifier"
                      className="inline-flex items-center rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs text-[#24212B] hover:bg-[#EAE5F5] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(a)}
                      title="Supprimer"
                      className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="xl:col-span-5 rounded-2xl bg-white border border-[#A77CC3]/18 overflow-hidden">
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
                  Par :{" "}
                  {l.adminUser
                    ? `${l.adminUser.firstName} ${l.adminUser.lastName}`
                    : "Système"}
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
