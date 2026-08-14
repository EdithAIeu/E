import Link from "next/link";
import type { Route } from "next";

import { MarketingLayout } from "@/components/marketing";

export function ContentPage({ eyebrow, title, intro, children, cta }: { eyebrow: string; title: string; intro: string; children: React.ReactNode; cta?: { label: string; href: string } }) {
  return <MarketingLayout><main className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-24"><div className="max-w-3xl"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#ff6a32]">{eyebrow}</p><h1 className="mt-4 text-4xl font-semibold tracking-[-.06em] text-[#f4f2ee] sm:text-6xl">{title}</h1><p className="mt-5 text-base leading-7 text-[#888]">{intro}</p>{cta && <Link href={cta.href as Route} className="mt-7 inline-flex rounded-lg bg-[#ff5b1f] px-4 py-3 text-xs font-semibold text-[#210d06] transition hover:bg-[#ff7441]">{cta.label}</Link>}</div><div className="mt-14 grid gap-4 lg:grid-cols-[1fr_300px]"><article className="space-y-4">{children}</article><aside className="h-fit rounded-xl border border-[#292929] bg-[#111] p-5"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#666]">EdithAI</p><p className="mt-3 text-sm font-medium text-[#ddd]">Un système lisible par conception</p><p className="mt-2 text-xs leading-5 text-[#707070]">Chaque fonctionnalité indique ses données d’entrée, son niveau de confidentialité et le chemin de vérification.</p></aside></div></main></MarketingLayout>;
}

export function ContentSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-xl border border-[#292929] bg-[#111] p-6 lg:p-8"><h2 className="text-lg font-medium tracking-[-.03em] text-[#eee]">{title}</h2><div className="mt-3 space-y-3 text-sm leading-7 text-[#888]">{children}</div></section>;
}

export function FeatureGrid({ items }: { items: { title: string; description: string; tag: string }[] }) {
  return <div className="grid gap-px overflow-hidden rounded-xl border border-[#292929] bg-[#292929] sm:grid-cols-2">{items.map((item) => <div key={item.title} className="bg-[#111] p-5"><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#ff6a32]">{item.tag}</p><h3 className="mt-3 text-sm font-medium text-[#e7e7e3]">{item.title}</h3><p className="mt-2 text-xs leading-5 text-[#777]">{item.description}</p></div>)}</div>;
}
