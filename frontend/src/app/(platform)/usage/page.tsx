"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { MetricCard, PageFrame, SectionHeading } from "@/components/ui";
import { getUsage } from "@/lib/api-client";
import type { Usage } from "@/types/api";

function formatStorage(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function UsagePage() {
  const [usage, setUsage] = useState<Usage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getUsage().then(setUsage).catch((reason) => setError(reason instanceof Error ? reason.message : "Usage indisponible."));
  }, []);

  const metrics = usage
    ? [["Crédits utilisés", usage.credits_used.toLocaleString("fr-FR"), "depuis le serveur", "key"], ["Interactions", usage.interactions.toLocaleString("fr-FR"), "agents du workspace", "chat"], ["Documents", usage.documents.toLocaleString("fr-FR"), `${usage.agents} agents`, "document"], ["Stockage", formatStorage(usage.storage_bytes), "fichiers persistés", "cloud"]] as const
    : [["Crédits utilisés", "—", "chargement", "key"], ["Interactions", "—", "chargement", "chat"], ["Documents", "—", "chargement", "document"], ["Stockage", "—", "chargement", "cloud"]] as const;

  return <PageFrame><SectionHeading eyebrow="Compte" title="Usage" description="Les compteurs sont calculés côté serveur à partir de votre workspace." action={<Link href="/facturation" className="rounded-lg bg-[#ff5b1f] px-4 py-2.5 text-[11px] font-semibold text-[#210d06]">Gérer les crédits</Link>} />{error && <p className="mx-6 mt-5 rounded-lg border border-[#5c2922] bg-[#2c1411] px-4 py-3 text-xs text-[#ed9a84] lg:mx-8">{error}</p>}<div className="grid border-b border-[#292929] sm:grid-cols-2 lg:grid-cols-4">{metrics.map(([label, value, trend, icon]) => <MetricCard key={label} label={label} value={value} trend={trend} icon={icon} />)}</div><div className="grid gap-4 p-6 lg:grid-cols-2 lg:p-8"><section className="rounded-xl border border-[#292929] bg-[#111] p-5"><div className="flex items-center justify-between"><div><h2 className="text-sm font-medium">Consommation enregistrée</h2><p className="mt-1 text-xs text-[#707070]">Source : ledger du workspace</p></div><Icon name="activity" size={16} className="text-[#ff6a32]" /></div><div className="mt-6 space-y-4"><div><div className="flex justify-between text-xs"><span className="text-[#aaa]">Crédits consommés</span><span className="text-[#777]">{usage?.credits_used.toLocaleString("fr-FR") ?? "—"}</span></div><div className="mt-2 h-1.5 rounded-full bg-[#292929]"><div className="h-full w-1/3 rounded-full bg-[#ff5b1f]" /></div></div><div><div className="flex justify-between text-xs"><span className="text-[#aaa]">Entrées auditées</span><span className="text-[#777]">{usage?.ledger_entries.toLocaleString("fr-FR") ?? "—"}</span></div><div className="mt-2 h-1.5 rounded-full bg-[#292929]"><div className="h-full w-1/2 rounded-full bg-[#ff5b1f]" /></div></div></div></section><section className="rounded-xl border border-[#292929] bg-[#111] p-5"><h2 className="text-sm font-medium">Source de vérité</h2><p className="mt-1 text-xs leading-5 text-[#707070]">Le navigateur ne peut pas augmenter les crédits ni les interactions. Les écritures sont effectuées par le backend et restent rattachées à l’organisation.</p><div className="mt-5 rounded-lg border border-[#24563c] bg-[#10261b] px-3 py-3 text-xs text-[#65c78d]">{usage ? `${usage.ledger_entries} mouvement(s) de crédit conservé(s).` : "Lecture du ledger en cours…"}</div></section></div></PageFrame>;
}
