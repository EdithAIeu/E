"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading, StatusBadge } from "@/components/ui";

const events = [["Question traitée par Ops & conformité", "Chat RAG", "Il y a 28 min", "active", "chat"], ["Guide onboarding vectorisé", "Coffre-fort", "Il y a 12 min", "vectorized", "document"], ["Scan PII terminé", "Privacy scanner", "Il y a 1 h", "internal", "shield"], ["Agent Assistant RH activé", "Agents", "Hier à 17:43", "active", "agents"]] as const;

export default function ActivityPage() {
  const [message, setMessage] = useState<string | null>(null);
  function exportActivity() {
    const blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), events }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = "edithai-activite-demo.json"; anchor.click(); URL.revokeObjectURL(url);
    setMessage("Export JSON préparé. En production, l’export sera filtré par organisation et soumis aux droits d’accès.");
  }
  return <PageFrame><SectionHeading eyebrow="Observabilité" title="Activité" description="Une trace simple de ce qui se passe dans votre workspace." /><div className="mx-auto max-w-[1050px] px-6 py-8 lg:px-8"><div className="rounded-[10px] border border-[#292929] bg-[#101010]"><div className="flex items-center justify-between border-b border-[#292929] px-5 py-4"><div><h2 className="text-[14px] font-medium">Journal du workspace</h2><p className="mt-1 text-[11px] text-[#686868]">Les événements utiles, sans bruit.</p></div><button onClick={exportActivity} className="flex items-center gap-2 rounded-[7px] border border-[#303030] px-3 py-2 text-[10px] text-[#999] hover:bg-[#191919]"><Icon name="download" size={13} /> Exporter</button></div>{message && <p className="border-b border-[#292929] bg-[#10261b] px-5 py-3 text-xs text-[#65c78d]">{message}</p>}<div className="divide-y divide-[#292929]">{events.map(([title, scope, date, status, icon]) => <div className="flex items-center gap-3 px-5 py-4" key={title}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] bg-[#1c1714] text-[#d96631]"><Icon name={icon as "chat" | "document" | "shield" | "agents"} size={15} /></span><div className="flex-1"><p className="text-[12px] text-[#d4d4d1]">{title}</p><p className="mt-1 text-[10px] text-[#686868]">{scope} · {date}</p></div><StatusBadge status={status} /></div>)}</div></div></div></PageFrame>;
}
