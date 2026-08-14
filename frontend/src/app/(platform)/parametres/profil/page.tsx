"use client";

import { useState } from "react";

import { SettingsCard, SettingsFrame } from "@/components/settings-nav";

export default function ProfileSettingsPage() {
  const [name, setName] = useState("Jean Dupont");
  const [message, setMessage] = useState<string | null>(null);
  return <SettingsFrame title="Profil" description="Les informations qui identifient votre session dans le workspace."><SettingsCard title="Identité" description="Ces informations sont rattachées à votre compte Supabase."><form onSubmit={(event) => { event.preventDefault(); setMessage("Profil enregistré dans le workspace de démonstration."); }}><div className="grid gap-3 sm:grid-cols-2"><label className="text-xs text-[#aaa]">Nom affiché<input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-[#343434] bg-[#151515] px-3 py-3 text-xs text-[#eee] outline-none focus:border-[#704020]" /></label><label className="text-xs text-[#aaa]">Email<input defaultValue="Compte authentifié" readOnly className="mt-2 w-full rounded-lg border border-[#343434] bg-[#151515] px-3 py-3 text-xs text-[#777] outline-none" /></label></div><button className="mt-4 rounded-lg bg-[#ff5b1f] px-4 py-2.5 text-xs font-semibold text-[#210d06]">Enregistrer le profil</button></form>{message && <p className="mt-3 rounded-lg border border-[#24563c] bg-[#10261b] px-3 py-3 text-xs text-[#65c78d]">{message}</p>}</SettingsCard><SettingsCard title="Préférences" description="Le français est l’interface principale d’EdithAI."><div className="space-y-3 text-xs text-[#aaa]"><div className="flex items-center justify-between border-b border-[#292929] pb-3"><span>Langue</span><span className="text-[#ddd]">Français</span></div><div className="flex items-center justify-between"><span>Fuseau horaire</span><span className="text-[#ddd]">Europe/Paris</span></div></div></SettingsCard></SettingsFrame>;
}
