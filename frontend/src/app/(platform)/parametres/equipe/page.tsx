"use client";

import { useState } from "react";

import { SettingsCard, SettingsFrame } from "@/components/settings-nav";

export default function TeamSettingsPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function invite(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim() || !email.includes("@")) { setMessage("Saisissez une adresse email valide."); return; }
    setMessage(`Invitation préparée pour ${email.trim()}. En production, Supabase Auth enverra le message après configuration SMTP.`);
    setEmail("");
  }

  return <SettingsFrame title="Équipe" description="Invitez des collaborateurs et limitez leurs droits au workspace dont ils ont besoin."><SettingsCard title="Inviter un membre" description="L’invitation réelle sera envoyée par Supabase Auth une fois l’email configuré."><form onSubmit={invite} className="flex flex-col gap-2 sm:flex-row"><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="collaborateur@entreprise.eu" className="flex-1 rounded-lg border border-[#343434] bg-[#151515] px-3 py-3 text-xs text-[#eee] outline-none focus:border-[#704020]" /><button className="rounded-lg border border-[#454545] px-4 py-3 text-xs text-[#ddd] hover:bg-[#1a1a1a]">Préparer l’invitation</button></form>{message && <p className="mt-3 rounded-lg border border-[#24563c] bg-[#10261b] px-3 py-3 text-xs leading-5 text-[#65c78d]">{message}</p>}</SettingsCard><SettingsCard title="Membres actuels"><div className="space-y-3"><div className="flex items-center justify-between rounded-lg border border-[#292929] bg-[#151515] p-3"><div><p className="text-xs text-[#ddd]">Jean Dupont</p><p className="mt-1 text-[10px] text-[#666]">Administrateur du workspace</p></div><span className="rounded-full border border-[#2b6d49] bg-[#10261b] px-2 py-1 text-[10px] text-[#65c78d]">Owner</span></div><p className="text-[10px] leading-5 text-[#666]">Les rôles sont vérifiés côté serveur. Une invitation ne donne jamais accès aux autres organisations.</p></div></SettingsCard></SettingsFrame>;
}
