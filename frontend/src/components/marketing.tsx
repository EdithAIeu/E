import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";

import { CookiePreferencesButton } from "@/components/cookie-consent";

const links = [
  ["Fonctionnalités", "/fonctionnalites"],
  ["Sécurité", "/securite"],
  ["Tarifs", "/tarifs"],
  ["Documentation", "/docs"],
] as const;

export function MarketingHeader() {
  return <header className="sticky top-0 z-30 border-b border-[#292929] bg-[#0d0d0d]/90 backdrop-blur"><div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 lg:px-8"><Link href="/" className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ff5b1f]/[.08] shadow-[0_0_22px_rgba(255,91,31,.18)]"><Image src="/edithai-logo.png" alt="EdithAI" width={32} height={32} className="h-8 w-8 object-contain" priority /></span><span className="text-lg font-semibold tracking-[-.04em]">edithAI</span></Link><nav className="hidden items-center gap-6 md:flex">{links.map(([label, href]) => <Link key={href} href={href as Route} className="text-xs text-[#888] transition hover:text-[#eee]">{label}</Link>)}</nav><div className="flex items-center gap-2"><Link href="/connexion" className="hidden rounded-lg px-3 py-2 text-xs text-[#aaa] transition hover:text-white sm:inline-flex">Se connecter</Link><Link href="/inscription" className="rounded-lg bg-[#ff5b1f] px-3.5 py-2.5 text-xs font-semibold text-[#1e0b05] transition hover:bg-[#ff7441]">Commencer</Link></div></div></header>;
}

export function SiteFooter() {
  return <footer className="border-t border-[#292929] bg-[#0a0a0a]"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:grid-cols-2 lg:grid-cols-5 lg:px-8"><div className="lg:col-span-2"><div className="flex items-center gap-2"><Image src="/edithai-logo.png" alt="Logo EdithAI" width={28} height={28} className="h-7 w-7 object-contain" /><span className="font-semibold">edithAI</span></div><p className="mt-4 max-w-sm text-xs leading-6 text-[#707070]">Des agents IA qui travaillent avec vos données privées, dans un périmètre que vous contrôlez. Les réponses, les sources et les crédits restent visibles pour votre équipe.</p><p className="mt-5 text-[10px] text-[#555]">© 2026 EdithAI. Conçu en Europe.</p><CookiePreferencesButton className="mt-4 text-xs text-[#ff8b5a] underline underline-offset-4" /></div><FooterColumn title="Produit" items={[["Fonctionnalités", "/fonctionnalites"], ["Tarifs", "/tarifs"], ["Cas d’usage", "/cas-usage"], ["Documentation", "/docs"]]} /><FooterColumn title="Confiance" items={[["Sécurité", "/securite"], ["Confidentialité", "/politique-confidentialite"], ["Cookies", "/politique-cookies"], ["Sous-traitants", "/sous-traitants"]]} /><FooterColumn title="Entreprise" items={[["À propos", "/a-propos"], ["Contact", "/contact"], ["Demander une démo", "/demo"], ["Partenaires", "/partenaires"]]} /></div><div className="border-t border-[#1f1f1f]"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-4 text-[10px] text-[#555] sm:flex-row sm:items-center sm:justify-between lg:px-8"><span>Authentification séparée · Paiement hébergé · Pas de revente des données</span><span>Ollama local disponible · Groq uniquement sur activation explicite</span></div></div></footer>;
}

function FooterColumn({ title, items }: { title: string; items: readonly (readonly [string, string])[] }) {
  return <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#aaa]">{title}</p><div className="mt-4 space-y-3">{items.map(([label, href]) => <Link key={href} href={href as Route} className="block text-xs text-[#6f6f6f] transition hover:text-[#eee]">{label}</Link>)}</div></div>;
}

export function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#0d0d0d] text-[#f1f1ef]"><MarketingHeader />{children}<SiteFooter /></div>;
}
