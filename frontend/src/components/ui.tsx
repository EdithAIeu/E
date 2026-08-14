import Link from "next/link";
import type { Route } from "next";

import { Icon } from "@/components/icons";

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-[#ff6a32]">{children}</p>;
}

export function SectionHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) {
  return <div className="flex flex-col justify-between gap-4 border-b border-[#292929] px-6 py-7 sm:flex-row sm:items-end lg:px-8">
    <div>{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}<h1 className="text-[25px] font-semibold tracking-[-.045em] text-[#f1f1ef] sm:text-[29px]">{title}</h1>{description && <p className="mt-2 max-w-[650px] text-[13px] leading-6 text-[#7e7e7e]">{description}</p>}</div>
    {action}
  </div>;
}

export function StatusBadge({ status }: { status: string }) {
  const labels: Record<string, string> = { vectorized: "Vectorisé", processing: "Traitement", uploaded: "Importé", active: "Actif", draft: "Brouillon", paused: "En pause", error: "Erreur", restricted: "Restreint", confidential: "Confidentiel", internal: "Interne", public: "Public", unknown: "À vérifier" };
  const isGood = status === "vectorized" || status === "active" || status === "internal" || status === "public";
  const isWarn = status === "processing" || status === "unknown" || status === "confidential";
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium ${isGood ? "border-[#24563c] bg-[#10261b] text-[#64c58c]" : isWarn ? "border-[#5a431f] bg-[#2d2111] text-[#d6a354]" : "border-[#5c2922] bg-[#2c1411] text-[#ed7759]"}`}><span className={`h-1.5 w-1.5 rounded-full ${isGood ? "bg-[#55c781]" : isWarn ? "bg-[#d49f4c]" : "bg-[#ef6a51]"}`} />{labels[status] ?? status}</span>;
}

export function MetricCard({ label, value, trend, icon }: { label: string; value: string; trend: string; icon: Parameters<typeof Icon>[0]["name"] }) {
  return <div className="group relative overflow-hidden border-r border-[#292929] bg-[#101010] px-5 py-5 last:border-r-0 hover:bg-[#141414] sm:px-6"><div className="mb-4 flex items-center justify-between"><span className="text-[11px] text-[#777]">{label}</span><span className="grid h-7 w-7 place-items-center rounded-[7px] bg-[#1c1715] text-[#ed6e35]"><Icon name={icon} size={14} /></span></div><div className="flex items-end justify-between"><strong className="text-[29px] font-medium tracking-[-.05em] text-[#f0f0ed]">{value}</strong><span className="mb-1 text-[10px] text-[#62b980]">{trend}</span></div><div className="absolute -bottom-8 -right-8 h-20 w-20 rounded-full bg-[#ff5b1f]/[.04] blur-2xl transition group-hover:bg-[#ff5b1f]/[.1]" /></div>;
}

export function EmptyState({ icon, title, description, href, action }: { icon: Parameters<typeof Icon>[0]["name"]; title: string; description: string; href?: string; action?: string }) {
  return <div className="flex min-h-[250px] flex-col items-center justify-center border border-dashed border-[#303030] bg-[#111] px-6 text-center"><span className="mb-4 grid h-12 w-12 place-items-center rounded-[13px] border border-[#303030] bg-[#191919] text-[#8a8a8a]"><Icon name={icon} size={21} /></span><h3 className="text-[14px] font-medium text-[#e5e5e2]">{title}</h3><p className="mt-2 max-w-[350px] text-[12px] leading-5 text-[#717171]">{description}</p>{href && action && <Link href={href as Route} className="mt-5 rounded-[7px] bg-[#ff5b1f] px-3.5 py-2 text-[11px] font-semibold text-[#1b0d07]">{action}</Link>}</div>;
}

export function PageFrame({ children }: { children: React.ReactNode }) { return <div className="min-h-[calc(100vh-72px)] bg-[#0d0d0d]">{children}</div>; }
