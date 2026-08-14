"use client";

import { useState } from "react";

import { SettingsCard, SettingsFrame } from "@/components/settings-nav";

export default function SecuritySettingsPage() {
  const [message, setMessage] = useState<string | null>(null);
  return <SettingsFrame title="Sécurité" description="Contrôlez les sessions, les méthodes de connexion et les traces d’accès au workspace."><SettingsCard title="Authentification"><div className="space-y-3 text-xs"><div className="flex justify-between border-b border-[#292929] pb-3"><span className="text-[#888]">Google OAuth</span><span className="text-[#65c78d]">Prêt après configuration Supabase</span></div><div className="flex justify-between border-b border-[#292929] pb-3"><span className="text-[#888]">Apple OAuth</span><span className="text-[#65c78d]">Prêt après configuration Supabase</span></div><div className="flex justify-between"><span className="text-[#888]">Session backend</span><span className="text-[#ddd]">JWT vérifié côté serveur</span></div></div></SettingsCard><SettingsCard title="Sessions actives"><p className="text-xs leading-5 text-[#777]">La révocation complète des sessions est pilotée par Supabase. En cas de doute, changez le mot de passe, révoquez les providers OAuth et faites tourner les clés serveur. En mode démo, l’action ci-dessous confirme seulement le parcours local.</p><button onClick={() => setMessage("Parcours de révocation enregistré. En production, Supabase invalidera les sessions côté serveur.")} className="mt-4 rounded-lg border border-[#5c2922] px-3 py-2 text-xs text-[#ed9a84] hover:bg-[#2c1411]">Révoquer les autres sessions</button>{message && <p className="mt-3 rounded-lg border border-[#24563c] bg-[#10261b] px-3 py-2 text-xs text-[#65c78d]">{message}</p>}</SettingsCard></SettingsFrame>;
}
