"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading } from "@/components/ui";
import { runWebTool } from "@/lib/api-client";
import type { WebExtractResult } from "@/types/api";

const endpoints = [
  { name: "Scrape", description: "Extraire une page publique en Markdown propre.", icon: "document" as const, active: true },
  { name: "Map", description: "Découvrir les liens d’un domaine à partir d’une page.", icon: "grid" as const, active: true },
  { name: "Crawl", description: "Parcourir un site avec limites, délai et suivi de quota.", icon: "cloud" as const, active: false },
  { name: "Search", description: "Chercher sur le web et récupérer les sources.", icon: "search" as const, active: false },
  { name: "Extract", description: "Transformer des pages en données structurées.", icon: "spark" as const, active: false },
  { name: "Parse", description: "Nettoyer PDF, DOCX et fichiers privés.", icon: "file" as const, active: false },
  { name: "Interact", description: "Piloter une page dynamique dans un navigateur isolé.", icon: "agents" as const, active: false },
  { name: "Monitor", description: "Surveiller une URL et détecter ses changements.", icon: "activity" as const, active: false },
];

export default function ExplorerPage() {
  const [tool, setTool] = useState<"scrape" | "map">("scrape");
  const [url, setUrl] = useState("");
  const [result, setResult] = useState<WebExtractResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function run() {
    if (!url.trim() || busy) return;
    setBusy(true);
    setResult(null);
    setNotice(null);
    try { setResult(await runWebTool(tool, url.trim())); } catch (error) { setNotice(error instanceof Error ? error.message : "La collecte n’a pas pu démarrer."); } finally { setBusy(false); }
  }

  return (
    <PageFrame>
      <SectionHeading eyebrow="Playground" title="Explorer le web" description="Une console de collecte pensée pour les agents : contenu propre, sources lisibles et limites de sécurité visibles." action={<span className="inline-flex items-center gap-2 rounded-lg border border-[#2b6d49] bg-[#10261b] px-3 py-2 text-[11px] text-[#65c78d]"><Icon name="shield" size={14} /> SSRF guard actif</span>} />
      <section className="border-b border-[#292929] p-6 lg:p-8">
        <div className="grid gap-px overflow-hidden rounded-xl border border-[#292929] bg-[#292929] md:grid-cols-2 lg:grid-cols-4">{endpoints.map((endpoint) => <button key={endpoint.name} onClick={() => { if (endpoint.active) setTool(endpoint.name.toLowerCase() as "scrape" | "map"); else setNotice(`${endpoint.name} est prévu dans la prochaine version. Le bouton est actif pour afficher la roadmap, mais aucune requête n’est lancée.`); }} className={`group bg-[#111] p-4 text-left transition ${endpoint.active ? "hover:bg-[#181818]" : "opacity-55 hover:bg-[#181818]"}`}><div className="flex items-center justify-between"><Icon name={endpoint.icon} size={16} className={endpoint.active ? "text-[#ff6a32]" : "text-[#666]"} />{endpoint.active ? <span className="text-[9px] uppercase tracking-[.12em] text-[#61bf87]">Prêt</span> : <span className="text-[9px] uppercase tracking-[.12em] text-[#666]">Bientôt</span>}</div><p className="mt-6 text-xs font-medium text-[#e5e5e2]">{endpoint.name}</p><p className="mt-1 text-[10px] leading-5 text-[#707070]">{endpoint.description}</p></button>)}</div>{notice && <p className="mt-4 rounded-lg border border-[#5a431f] bg-[#2d2111] px-4 py-3 text-xs leading-5 text-[#e4bb78]">{notice}</p>}
      </section>
      <section className="grid xl:grid-cols-[1fr_380px]">
        <div className="border-b border-[#292929] p-6 lg:p-8 xl:border-b-0 xl:border-r"><div className="mb-5 flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#21150f] text-[#ff6a32]"><Icon name="cloud" size={15} /></span><div><h2 className="text-sm font-medium">{tool === "scrape" ? "Scrape une page" : "Cartographier une page"}</h2><p className="mt-1 text-[10px] text-[#6b6b6b]">Le serveur refuse les cibles privées et ne suit pas les redirections.</p></div></div><div className="flex flex-col gap-2 sm:flex-row"><input value={url} onChange={(event) => setUrl(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void run(); }} placeholder="https://exemple.com/documentation" className="min-w-0 flex-1 rounded-lg border border-[#343434] bg-[#151515] px-3 py-3 text-xs text-[#eee] outline-none placeholder:text-[#555] focus:border-[#704020]" /><button onClick={() => void run()} disabled={!url.trim() || busy} className="rounded-lg bg-[#ff5b1f] px-5 py-3 text-xs font-semibold text-[#210d06] transition hover:bg-[#ff7441] disabled:cursor-not-allowed disabled:opacity-40">{busy ? "Analyse…" : "Lancer"}</button></div>{result && <div className="mt-6 overflow-hidden rounded-xl border border-[#292929] bg-[#111]"><div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#292929] px-4 py-3"><div><p className="text-xs font-medium text-[#e8e8e4]">{result.title || result.url}</p><p className="mt-1 text-[10px] text-[#666]">{result.provider} · {result.elapsed_ms} ms · {result.links.length} liens</p></div><button onClick={() => navigator.clipboard?.writeText(result.markdown)} className="inline-flex items-center gap-1.5 rounded-md border border-[#343434] px-2.5 py-1.5 text-[10px] text-[#aaa] hover:bg-[#1a1a1a]"><Icon name="copy" size={12} /> Copier</button></div><pre className="max-h-[420px] overflow-auto whitespace-pre-wrap p-4 text-[11px] leading-6 text-[#aaa]">{result.markdown}</pre></div>}</div>
        <aside className="p-6 lg:p-8"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#666]">Contrat de confiance</p><div className="mt-4 space-y-3">{["Authentification du workspace", "Blocage des IP privées et localhost", "Réponse limitée à 2 Mo", "Pas d’exécution de JavaScript distant", "Sources et résultat copiables"].map((item) => <div key={item} className="flex items-center gap-2 text-xs text-[#aaa]"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#10261b] text-[#65c78d]"><Icon name="shield" size={11} /></span>{item}</div>)}</div><div className="mt-7 rounded-xl border border-[#292929] bg-[#111] p-4"><p className="text-xs text-[#dededb]">Crédits</p><p className="mt-2 text-[10px] leading-5 text-[#707070]">Scrape et Map consomment un crédit par page dans la version complète. Les actions non activées restent visibles pour rendre la roadmap lisible.</p></div></aside>
      </section>
    </PageFrame>
  );
}
