"use client";

import { useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading } from "@/components/ui";
import { sendMessage } from "@/lib/api-client";
import type { Message } from "@/types/api";

const suggestions = ["Résume les points clés du guide onboarding", "Quelle est notre procédure de conformité ?", "Prépare une checklist pour demain"];

function Composer({ prompt, setPrompt, busy, onSubmit, centered = false }: { prompt: string; setPrompt: (value: string) => void; busy: boolean; onSubmit: (event: React.FormEvent) => void; centered?: boolean }) {
  return <form onSubmit={onSubmit} className={centered ? "mt-8 flex w-full items-center gap-2 rounded-full border border-[#4a392f] bg-[#171311] p-2 shadow-[0_0_36px_rgba(255,91,31,.10)] focus-within:border-[#ff5b1f]" : "border-t border-[#292929] p-4 lg:p-6"}><div className={centered ? "flex w-full items-center gap-2" : "mx-auto flex max-w-3xl items-center gap-2 rounded-full border border-[#383838] bg-[#151515] p-2 focus-within:border-[#704020]"}><textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} placeholder="Posez votre question à EdithAI…" rows={1} className="min-h-[42px] flex-1 resize-none bg-transparent px-4 py-3 text-xs leading-5 text-[#eee] outline-none placeholder:text-[#666]" /><button type="submit" disabled={!prompt.trim() || busy} aria-label="Envoyer" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ff5b1f] text-[#1e0b05] transition hover:bg-[#ff7441] disabled:cursor-not-allowed disabled:opacity-40"><Icon name="send" size={15} /></button></div>{!centered && <p className="sr-only">Les réponses peuvent être vérifiées dans les sources et la trace de l’agent.</p>}</form>;
}

export default function AssistantPage() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [selectedMode, setSelectedMode] = useState("Documents privés");

  async function ask(content = prompt) {
    const clean = content.trim();
    if (!clean || busy) return;
    setPrompt("");
    setBusy(true);
    setMessages((current) => [...current, { id: `user-${Date.now()}`, conversation_id: "assistant", role: "user", content: clean, sources_used: [], reasoning_trace: [], created_at: new Date().toISOString() }]);
    try {
      const answer = await sendMessage("agent-ops", clean);
      setMessages((current) => [...current, answer]);
    } catch (error) {
      setMessages((current) => [...current, { id: `error-${Date.now()}`, conversation_id: "assistant", role: "assistant", content: error instanceof Error ? error.message : "EdithAI n’a pas pu répondre.", sources_used: [], reasoning_trace: [], model_used: "error", created_at: new Date().toISOString() }]);
    } finally {
      setBusy(false);
    }
  }

  return <PageFrame><SectionHeading eyebrow="EdithAI" title="Discuter avec EdithAI" description="Posez une question générale ou demandez à EdithAI de travailler avec vos documents privés." action={<span className="inline-flex items-center gap-2 rounded-lg border border-[#2b6d49] bg-[#10261b] px-3 py-2 text-[11px] text-[#65c78d]"><Icon name="shield" size={14} /> Périmètre privé</span>} /><div className="grid min-h-[calc(100vh-220px)] xl:grid-cols-[280px_1fr]"><aside className="border-b border-[#292929] p-5 xl:border-b-0 xl:border-r lg:p-6"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#666]">Mode de travail</p><div className="mt-4 space-y-2">{["Documents privés", "Synthèse exécutive", "Préparer une réponse"].map((mode) => <button key={mode} onClick={() => setSelectedMode(mode)} className={`w-full rounded-xl border p-3 text-left transition ${selectedMode === mode ? "border-[#6e351d] bg-[#1d130e]" : "border-[#292929] bg-[#111] hover:bg-[#181818]"}`}><span className="block text-xs text-[#dededb]">{mode}</span></button>)}</div><div className="mt-8 rounded-xl border border-[#292929] bg-[#111] p-4"><div className="flex items-center gap-2 text-xs text-[#d8d8d4]"><Icon name="spark" size={14} className="text-[#ff6a32]" /> EdithAI raisonne</div><p className="mt-2 text-[10px] leading-5 text-[#707070]">Les documents pertinents sont cités ; les questions générales passent par le modèle configuré.</p></div></aside><section className="flex min-h-[580px] flex-col bg-[#0f0f0f]"><div className="flex-1 space-y-5 overflow-y-auto p-5 lg:p-8">{messages.length === 0 && <div className="mx-auto flex max-w-3xl flex-col items-center justify-center py-16 text-center"><div className="grid h-14 w-14 place-items-center rounded-2xl border border-[#4a281a] bg-[#24140d] text-[#ff6a32]"><Icon name="spark" size={24} /></div><h2 className="mt-5 text-xl font-medium tracking-[-.04em] text-[#eee]">Que voulez-vous savoir ?</h2><p className="mt-2 max-w-md text-xs leading-5 text-[#777]">Posez n’importe quelle question à EdithAI.</p><div className="mt-6 flex flex-wrap justify-center gap-2">{suggestions.map((suggestion) => <button key={suggestion} onClick={() => void ask(suggestion)} className="rounded-full border border-[#303030] px-3 py-2 text-[10px] text-[#aaa] transition hover:border-[#704020] hover:text-[#eee]">{suggestion}</button>)}</div><Composer prompt={prompt} setPrompt={setPrompt} busy={busy} onSubmit={(event) => { event.preventDefault(); void ask(); }} centered /></div>}{messages.map((message) => <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-2xl rounded-2xl border px-4 py-3 ${message.role === "user" ? "border-[#5d2e19] bg-[#2a160e] text-[#eadbd4]" : "border-[#292929] bg-[#151515] text-[#d4d4d0]"}`}><p className="whitespace-pre-wrap text-xs leading-6">{message.content}</p>{message.sources_used.length > 0 && <div className="mt-4 border-t border-[#303030] pt-3"><p className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#ff814d]">Sources utilisées</p>{message.sources_used.map((source) => <p key={source.chunk_id} className="mt-2 text-[10px] leading-5 text-[#888]">{source.excerpt}</p>)}</div>}{message.reasoning_trace.length > 0 && <details className="mt-3 border-t border-[#303030] pt-3"><summary className="cursor-pointer text-[10px] text-[#777]">Voir la trace de raisonnement</summary><div className="mt-2 space-y-1">{message.reasoning_trace.map((step) => <p key={step.step} className="text-[10px] text-[#777]"><span className="text-[#b9b9b4]">{step.step}</span> · {step.detail}</p>)}</div></details>}</div></div>)}{busy && <div className="flex items-center gap-2 text-xs text-[#777]"><span className="h-2 w-2 animate-pulse rounded-full bg-[#ff6a32]" /> EdithAI réfléchit…</div>}</div>{messages.length > 0 && <Composer prompt={prompt} setPrompt={setPrompt} busy={busy} onSubmit={(event) => { event.preventDefault(); void ask(); }} />}</section></div></PageFrame>;
}
