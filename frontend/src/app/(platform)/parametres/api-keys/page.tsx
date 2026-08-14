"use client";

import { useState } from "react";

import { SettingsCard, SettingsFrame } from "@/components/settings-nav";

export default function ApiKeysSettingsPage() {
  const [message, setMessage] = useState<string | null>(null);

  function explainConfiguration() {
    setMessage("La gestion des clés API est désactivée tant que le stockage serveur des hashes et la révocation n’ont pas été configurés. Aucune fausse clé n’est générée.");
  }

  return <SettingsFrame title="Clés API" description="Les clés servent à appeler EdithAI depuis un backend que vous contrôlez. Elles ne sont jamais affichées une deuxième fois."><SettingsCard title="Création sécurisée" description="Cette version refuse de générer une fausse clé locale. Une vraie clé doit être créée, hashée, affichée une seule fois et révocable côté serveur."><div className="rounded-lg border border-[#343434] bg-[#151515] px-3 py-3 text-xs text-[#aaa]">Aucune clé API active</div><button onClick={explainConfiguration} className="mt-4 rounded-lg border border-[#454545] px-4 py-2.5 text-xs text-[#ddd] hover:bg-[#1a1a1a]">Voir la configuration requise</button>{message && <p className="mt-3 rounded-lg border border-[#5a431f] bg-[#2d2111] px-3 py-3 text-xs leading-5 text-[#e4bb78]">{message}</p>}</SettingsCard><SettingsCard title="Bonnes pratiques"><ul className="list-disc space-y-2 pl-5 text-xs leading-5 text-[#888]"><li>Stockez la clé dans un secret manager, jamais dans le frontend.</li><li>Donnez seulement les permissions nécessaires.</li><li>Révoquez-la dès qu’elle apparaît dans un log ou un dépôt.</li><li>En production, affichez le secret une seule fois et conservez uniquement son hash.</li></ul></SettingsCard></SettingsFrame>;
}
