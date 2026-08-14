import Link from "next/link";
import type { Route } from "next";

import { Icon } from "@/components/icons";
import { SettingsFrame } from "@/components/settings-nav";

const cards = [["Profil", "Identité, langue et fuseau horaire.", "/parametres/profil", "user"], ["Équipe", "Invitations, rôles et membres.", "/parametres/equipe", "agents"], ["Clés API", "Accès développeur et permissions.", "/parametres/api-keys", "key"], ["Modèles IA", "Provider local, modèle et fallback.", "/parametres/modeles-ia", "spark"], ["Souveraineté", "Région, rétention et transferts.", "/parametres/souverainete", "shield"], ["Notifications", "Alertes et événements importants.", "/parametres/notifications", "activity"], ["Sécurité", "Sessions, OAuth et audit.", "/parametres/securite", "lock"]] as const;

export default function SettingsPage() { return <SettingsFrame title="Paramètres" description="Configurez votre workspace sans perdre la visibilité sur les données qui entrent, sortent ou restent dans votre périmètre."><div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">{cards.map(([title, description, href, icon]) => <Link key={href} href={href as Route} className="group rounded-xl border border-[#292929] bg-[#111] p-5 transition hover:border-[#604020] hover:bg-[#17120f]"><div className="flex items-start justify-between"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#1d1714] text-[#ff6a32]"><Icon name={icon as Parameters<typeof Icon>[0]["name"]} size={16} /></span><Icon name="arrow" size={15} className="text-[#555] transition group-hover:translate-x-1 group-hover:text-[#ff6a32]" /></div><h2 className="mt-6 text-sm font-medium text-[#e8e8e4]">{title}</h2><p className="mt-2 text-xs leading-5 text-[#737373]">{description}</p></Link>)}</div></SettingsFrame>; }
