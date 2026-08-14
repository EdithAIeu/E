"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading } from "@/components/ui";
import { getAdminOverview } from "@/lib/api-client";
import type { AdminOverview } from "@/types/api";

export default function AdminPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { void getAdminOverview().then(setOverview).catch(() => setError("Cette zone est réservée au compte administrateur EdithAI.")); }, []);

  return <PageFrame><SectionHeading eyebrow="Control plane" title="Administration EdithAI" description="Supervision de la plateforme, sans accès au système d’exploitation ni aux fichiers personnels de l’administrateur." action={<span className="inline-flex items-center gap-2 rounded-lg border border-[#6e351d] bg-[#24130d] px-3 py-2 text-[11px] text-[#ff9b70]"><Icon name="shield" size={14} /> Admin sécurisé</span>} />
    {error ? <div className="mx-6 mt-8 rounded-xl border border-[#5c2922] bg-[#2c1411] p-5 text-xs text-[#ed9a84] lg:mx-8">{error}</div> : <div className="p-6 lg:p-8"><div className="grid gap-px overflow-hidden rounded-xl border border-[#292929] bg-[#292929] sm:grid-cols-2 lg:grid-cols-4">{[["Documents", overview?.documents ?? "—"], ["Agents", overview?.agents ?? "—"], ["Conversations", overview?.conversations ?? "—"], ["Messages", overview?.messages ?? "—"]].map(([label, value]) => <div key={label} className="bg-[#111] p-5"><p className="text-[10px] uppercase tracking-[.14em] text-[#666]">{label}</p><p className="mt-3 text-3xl font-medium tracking-[-.06em] text-[#eee]">{value}</p></div>)}</div><div className="mt-5 grid gap-4 lg:grid-cols-2"><div className="rounded-xl border border-[#292929] bg-[#111] p-5"><p className="text-sm font-medium">Droits de ce compte</p><div className="mt-4 space-y-3 text-xs text-[#aaa]"><p className="flex items-center gap-2"><Icon name="key" size={14} className="text-[#ff6a32]" /> Crédits illimités dans EdithAI</p><p className="flex items-center gap-2"><Icon name="agents" size={14} className="text-[#ff6a32]" /> Accès au contrôle de la plateforme</p><p className="flex items-center gap-2"><Icon name="lock" size={14} className="text-[#65c78d]" /> Accès PC, terminal et fichiers personnels : interdit par conception</p></div></div><div className="rounded-xl border border-[#292929] bg-[#111] p-5"><p className="text-sm font-medium">Configuration</p><p className="mt-2 text-xs leading-5 text-[#777]">Ajoutez l’email administrateur dans `ADMIN_EMAILS` côté serveur. Le rôle est déterminé après validation du JWT Supabase, jamais par un champ envoyé par le navigateur.</p><p className="mt-4 rounded-lg border border-[#343434] bg-[#151515] px-3 py-2 font-mono text-[10px] text-[#bdb5af]">ADMIN_EMAILS=votre-email@domaine.tld</p></div></div></div>}
  </PageFrame>;
}
