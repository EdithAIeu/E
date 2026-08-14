"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading } from "@/components/ui";

const integrations = [["Slack", "Recevoir une réponse d’agent dans un canal privé.", "Bientôt", "chat"], ["Microsoft Teams", "Connecter les équipes déjà présentes dans votre organisation.", "Bientôt", "agents"], ["Webhooks", "Livrer les résultats de crawl ou d’agent à votre backend.", "Disponible", "external"], ["Email", "Notifier un événement sans exposer les documents.", "Bientôt", "book"]] as const;

export default function IntegrationsPage() {
  const [message, setMessage] = useState<string | null>(null);
  return <PageFrame><SectionHeading eyebrow="Écosystème" title="Intégrations" description="Connectez EdithAI à vos outils, avec des permissions lisibles et des secrets qui restent côté serveur." /><div className="grid gap-px border-b border-[#292929] bg-[#292929] sm:grid-cols-2">{integrations.map(([name, description, status, icon]) => <article key={name} className="bg-[#111] p-6 lg:p-8"><div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center rounded-lg bg-[#1d1714] text-[#ff6a32]"><Icon name={icon as Parameters<typeof Icon>[0]["name"]} size={18} /></span><span className={`rounded-full border px-2 py-1 text-[9px] ${status === "Disponible" ? "border-[#2b6d49] bg-[#10261b] text-[#65c78d]" : "border-[#343434] text-[#777]"}`}>{status}</span></div><h2 className="mt-7 text-sm font-medium text-[#e8e8e4]">{name}</h2><p className="mt-2 max-w-sm text-xs leading-5 text-[#777]">{description}</p><button onClick={() => setMessage(status === "Disponible" ? `${name} est prêt à être configuré dans le backend.` : `${name} a été ajouté à votre liste d’intérêt. La connexion sera activée après configuration du provider.`)} className="mt-6 rounded-lg border border-[#3a3a3a] px-3 py-2 text-[10px] text-[#aaa] hover:bg-[#1a1a1a]">{status === "Disponible" ? "Configurer" : "Rejoindre la liste d’attente"}</button></article>)}</div>{message && <div className="mx-6 mt-5 rounded-lg border border-[#24563c] bg-[#10261b] px-4 py-3 text-xs text-[#65c78d] lg:mx-8">{message}</div>}</PageFrame>;
}
