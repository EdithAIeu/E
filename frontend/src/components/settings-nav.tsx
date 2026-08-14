import Link from "next/link";
import type { Route } from "next";

const items = [["Profil", "/parametres/profil"], ["Équipe", "/parametres/equipe"], ["Clés API", "/parametres/api-keys"], ["Modèles IA", "/parametres/modeles-ia"], ["Souveraineté", "/parametres/souverainete"], ["Notifications", "/parametres/notifications"], ["Sécurité", "/parametres/securite"]] as const;

export function SettingsNav() { return <nav className="flex gap-2 overflow-x-auto border-b border-[#292929] px-6 py-3 lg:px-8">{items.map(([label, href]) => <Link key={href} href={href as Route} className="whitespace-nowrap rounded-lg px-3 py-2 text-[11px] text-[#888] transition hover:bg-[#191919] hover:text-[#eee]">{label}</Link>)}</nav>; }

export function SettingsCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) { return <section className="rounded-xl border border-[#292929] bg-[#111] p-5 lg:p-6"><h2 className="text-sm font-medium text-[#eee]">{title}</h2>{description && <p className="mt-1 text-xs leading-5 text-[#707070]">{description}</p>}<div className="mt-5">{children}</div></section>; }

export function SettingsFrame({ title, description, children }: { title: string; description: string; children: React.ReactNode }) { return <div className="min-h-[calc(100vh-72px)] bg-[#0d0d0d]"><div className="border-b border-[#292929] px-6 py-7 lg:px-8"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#ff6a32]">Configuration</p><h1 className="mt-2 text-2xl font-semibold tracking-[-.05em]">{title}</h1><p className="mt-2 max-w-2xl text-xs leading-5 text-[#777]">{description}</p></div><SettingsNav /><div className="grid gap-4 p-6 lg:grid-cols-2 lg:p-8">{children}</div></div>; }
