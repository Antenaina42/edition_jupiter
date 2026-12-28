"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Edit3,
  Eye,
  Lock,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { formatMGA, ORDER_STATUS_LABELS } from "@/lib/constants";
import {
  PasswordInput,
  PasswordMatchHint,
} from "@/components/ui/PasswordInput";

interface CustomerRow {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  isActive: boolean;
  hasGoogleAccount?: boolean;
  createdAt: string;
  ordersCount: number;
  totalSpentMinor: number;
  orders: {
    id: string;
    orderNumber: string;
    totalMinor: number;
    orderStatus: string;
    paymentStatus: string;
    createdAt: string;
  }[];
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const [msgError, setMsgError] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRow | null>(null);
  const [viewingOrders, setViewingOrders] = useState<CustomerRow | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/customers?q=${encodeURIComponent(q)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const d = (await res.json()) as { customers: CustomerRow[] };
      setCustomers(d.customers);
    }
  }, [q]);

  useEffect(() => {
    void load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setFirstName("");
    setLastName("");
    setEmail("");
    setPhone("");
    setIsActive(true);
    setPassword("");
    setConfirmPassword("");
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (c: CustomerRow) => {
    setEditing(c);
    setFirstName(c.firstName);
    setLastName(c.lastName);
    setEmail(c.email);
    setPhone(c.phone || "");
    setIsActive(c.isActive);
    setPassword("");
    setConfirmPassword("");
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!editing && password.length < 8) {
      setFormError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (password && password !== confirmPassword) {
      setFormError("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSaving(true);
    try {
      const payload = editing
        ? {
            firstName,
            lastName,
            email,
            phone: phone || null,
            isActive,
            ...(password ? { password, confirmPassword } : {}),
          }
        : {
            firstName,
            lastName,
            email,
            phone: phone || null,
            isActive,
            password,
            confirmPassword,
          };

      const res = await fetch(
        editing ? `/api/admin/customers/${editing.id}` : "/api/admin/customers",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const d = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFormError(d.error || "Erreur lors de l'enregistrement.");
        setSaving(false);
        return;
      }

      setModalOpen(false);
      setMsgError(false);
      setMsg(
        editing
          ? "Compte client mis à jour avec succès."
          : "Nouveau compte client créé avec succès."
      );
      await load();
    } catch {
      setFormError("Erreur réseau.");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (c: CustomerRow) => {
    setMsg("");
    const res = await fetch(`/api/admin/customers/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (!res.ok) {
      setMsgError(true);
      setMsg("Impossible de modifier le statut du client.");
      return;
    }
    await load();
  };

  const handleDelete = async (c: CustomerRow) => {
    if (
      !confirm(
        `Supprimer le client « ${c.firstName} ${c.lastName} » (${c.email}) ?`
      )
    ) {
      return;
    }
    setMsg("");
    const res = await fetch(`/api/admin/customers/${c.id}`, {
      method: "DELETE",
    });
    const d = (await res.json()) as { error?: string };
    if (!res.ok) {
      setMsgError(true);
      setMsg(d.error || "Erreur lors de la suppression.");
      return;
    }
    setMsgError(false);
    setMsg("Client supprimé.");
    await load();
  };

  const inputClass =
    "w-full rounded-xl border border-[#A77CC3]/25 px-3.5 py-2 text-sm text-[#24212B] focus:outline-none focus:border-[#A77CC3] focus:ring-2 focus:ring-[#B9A1E6]/40";

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A77CC3]">
            Base lecteurs &amp; Comptes clients
          </p>
          <h1 className="font-editorial text-3xl font-bold text-[#24212B]">
            Gestion des clients ({customers.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full jupiter-gradient-bg px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nouveau client
        </button>
      </div>

      {msg && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
            msgError
              ? "bg-rose-50 border-rose-200 text-rose-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {msg}
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-[#5F596E] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher par nom, email ou téléphone..."
          className="w-full rounded-full bg-white border border-[#A77CC3]/25 pl-10 pr-4 py-2 text-sm"
        />
      </div>

      <div className="rounded-2xl bg-white border border-[#A77CC3]/18 overflow-x-auto shadow-2xs">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#FAF9FD] text-xs uppercase text-[#5F596E] border-b border-[#A77CC3]/15">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Téléphone</th>
              <th className="px-4 py-3">Inscription</th>
              <th className="px-4 py-3">Commandes</th>
              <th className="px-4 py-3">CA généré</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#A77CC3]/10">
            {customers.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-10 text-center text-xs text-[#5F596E]"
                >
                  Aucun client trouvé.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF9FD]/60">
                  <td className="px-4 py-3 text-xs">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-[#24212B]">
                        {c.firstName} {c.lastName}
                      </p>
                      {c.hasGoogleAccount && (
                        <span className="rounded-full bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 text-[10px] font-semibold">
                          Google
                        </span>
                      )}
                    </div>
                    <p className="text-[#5F596E]">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5F596E]">
                    {c.phone || "-"}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#5F596E]">
                    {new Date(c.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {c.ordersCount}
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-[#A77CC3]">
                    {formatMGA(c.totalSpentMinor)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                        c.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-[#5F596E]"
                      }`}
                    >
                      {c.isActive ? "Actif" : "Désactivé"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setViewingOrders(c)}
                      title="Voir les commandes"
                      className="inline-flex items-center rounded-lg bg-[#FAF7FE] border border-[#A77CC3]/20 px-2.5 py-1.5 text-xs text-[#6D478E] hover:bg-[#F1E8FB] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      title="Modifier"
                      className="inline-flex items-center rounded-lg bg-[#F5F4F8] px-2.5 py-1.5 text-xs text-[#24212B] hover:bg-[#EAE5F5] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c)}
                      title="Supprimer"
                      className="inline-flex items-center rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Customer Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#24212B]/35 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#A77CC3]/25 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl font-bold text-[#24212B] flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#A77CC3]" />
                {editing ? "Modifier le client" : "Nouveau client"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-[#F5F4F8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-semibold text-rose-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    required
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
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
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
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="034 00 000 00"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#A77CC3]/15 space-y-3">
                <p className="text-xs font-bold text-[#24212B]">
                  {editing
                    ? "Changer le mot de passe (laisser vide pour conserver l'actuel)"
                    : "Mot de passe initial *"}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                      Mot de passe {!editing && "*"} (min. 8 car.)
                    </label>
                    <PasswordInput
                      required={!editing}
                      minLength={password ? 8 : undefined}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      placeholder="Mot de passe"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#5F596E] mb-1">
                      Confirmer le mot de passe {(!editing || Boolean(password)) && "*"}
                    </label>
                    <PasswordInput
                      required={!editing || Boolean(password)}
                      minLength={password ? 8 : undefined}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      leftIcon={<Lock className="w-4 h-4" />}
                      placeholder="Retapez le mot de passe"
                      className={inputClass}
                    />
                  </div>
                </div>
                <PasswordMatchHint
                  password={password}
                  confirmPassword={confirmPassword}
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#24212B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#A77CC3] w-4 h-4"
                />
                Compte client actif
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full bg-[#F5F4F8] px-5 py-2.5 text-xs font-semibold text-[#24212B] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={
                    saving ||
                    (Boolean(password || confirmPassword) &&
                      password !== confirmPassword)
                  }
                  className="rounded-full jupiter-gradient-bg px-6 py-2.5 text-xs font-semibold text-white disabled:opacity-60 cursor-pointer"
                >
                  {saving
                    ? "Enregistrement..."
                    : editing
                    ? "Mettre à jour"
                    : "Créer le client"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Orders History Modal */}
      {viewingOrders && (
        <div className="fixed inset-0 z-50 bg-[#24212B]/35 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-[#A77CC3]/25 w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-editorial text-xl font-bold text-[#24212B]">
                  Historique — {viewingOrders.firstName} {viewingOrders.lastName}
                </h2>
                <p className="text-xs text-[#5F596E]">{viewingOrders.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewingOrders(null)}
                className="p-2 rounded-full hover:bg-[#F5F4F8] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {viewingOrders.orders.length === 0 ? (
              <p className="text-xs text-[#5F596E] py-6 text-center">
                Ce client n&apos;a pas encore passé de commande.
              </p>
            ) : (
              <div className="divide-y divide-[#A77CC3]/12 border border-[#A77CC3]/15 rounded-2xl overflow-hidden">
                {viewingOrders.orders.map((o) => (
                  <div
                    key={o.id}
                    className="px-4 py-3 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#24212B]">{o.orderNumber}</p>
                      <p className="text-[#5F596E]">
                        {new Date(o.createdAt).toLocaleDateString("fr-FR")} ·{" "}
                        {ORDER_STATUS_LABELS[o.orderStatus] || o.orderStatus}
                      </p>
                    </div>
                    <span className="font-bold text-[#A77CC3]">
                      {formatMGA(o.totalMinor)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
