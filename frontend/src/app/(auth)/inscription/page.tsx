"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { signInWithOAuth, signUpWithPassword } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState<"google" | "apple" | "password" | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<"premium" | "extra" | "max">("premium");

  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get("plan");
    if (plan === "premium" || plan === "extra" || plan === "max") setSelectedPlan(plan);
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    if (!accepted) {
      setError("Acceptez les conditions pour continuer.");
      return;
    }
    setLoading("password");
    const result = await signUpWithPassword(email, password, username);
    if (result.error) setError(result.error.message);
    else if (result.needsEmailConfirmation) setNotice("Vérifiez votre boîte email pour confirmer le compte.");
    else router.push(`/facturation?plan=${selectedPlan}`);
    setLoading(null);
  }

  async function oauth(provider: "google" | "apple") {
    setError(null);
    setLoading(provider);
    const result = await signInWithOAuth(provider);
    if (result.error) setError(result.error.message);
    else router.push("/tableau-de-bord");
    setLoading(null);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#0d0d0d] px-6 py-10">
      <div className="w-full max-w-[430px]">
        <div className="mb-8 flex items-center justify-center gap-3"><Image src="/edithai-logo.png" alt="EdithAI" width={44} height={44} className="h-10 w-10 object-contain" priority /><span className="text-xl font-semibold tracking-[-.04em]">EdithAI</span></div>
        <div className="rounded-[14px] border border-[#2d2d2d] bg-[#121212] p-7 shadow-2xl">
          <h1 className="text-xl font-semibold">Créer votre workspace.</h1>
          <p className="mt-2 text-[13px] text-[#777]">{selectedPlan === "premium" ? "Un mois gratuit, vos données restent dans votre périmètre." : `Vous avez choisi EdithAI ${selectedPlan === "extra" ? "Extra" : "MAX"}. Le paiement sera présenté après la création du compte.`}</p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button onClick={() => void oauth("google")} disabled={loading !== null} className="flex items-center justify-center gap-2 rounded-lg border border-[#353535] bg-[#171717] py-3 text-[11px] font-medium text-[#ddd] transition hover:bg-[#202020] disabled:opacity-50"><span className="text-[15px] font-bold text-[#4285f4]">G</span>Google</button>
            <button onClick={() => void oauth("apple")} disabled={loading !== null} className="flex items-center justify-center gap-2 rounded-lg border border-[#353535] bg-[#171717] py-3 text-[11px] font-medium text-[#ddd] transition hover:bg-[#202020] disabled:opacity-50"><span className="text-[16px] text-white">●</span>Apple</button>
          </div>
          {error && <p role="alert" className="mt-3 rounded-lg border border-[#5c2922] bg-[#2c1411] px-3 py-2 text-[11px] leading-4 text-[#ed9a84]">{error}</p>}
          {notice && <p className="mt-3 rounded-lg border border-[#24563c] bg-[#10261b] px-3 py-2 text-[11px] leading-4 text-[#65c78d]">{notice}</p>}
          <div className="my-6 flex items-center gap-3 text-[10px] text-[#555]"><span className="h-px flex-1 bg-[#2c2c2c]" />ou par email<span className="h-px flex-1 bg-[#2c2c2c]" /></div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-[11px] text-[#aaa]">Username<input required minLength={2} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="votre-pseudo" className="mt-2 w-full rounded-lg border border-[#343434] bg-[#0d0d0d] px-3 py-3 text-[13px] outline-none placeholder:text-[#505050] focus:border-[#ff5b1f]" /></label>
            <label className="block text-[11px] text-[#aaa]">Adresse e-mail<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="vous@entreprise.eu" className="mt-2 w-full rounded-lg border border-[#343434] bg-[#0d0d0d] px-3 py-3 text-[13px] outline-none placeholder:text-[#505050] focus:border-[#ff5b1f]" /></label>
            <label className="block text-[11px] text-[#aaa]">Mot de passe<input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="8 caractères minimum" className="mt-2 w-full rounded-lg border border-[#343434] bg-[#0d0d0d] px-3 py-3 text-[13px] outline-none placeholder:text-[#505050] focus:border-[#ff5b1f]" /></label>
            <label className="flex items-start gap-2 text-[10px] leading-4 text-[#777]"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} className="mt-0.5 accent-[#ff5b1f]" /> J’accepte les <Link href="/cgu" className="text-[#ff8b5a] underline">conditions</Link> et la <Link href="/politique-confidentialite" className="text-[#ff8b5a] underline">politique de confidentialité</Link>.</label>
            <button type="submit" disabled={loading !== null} className="block w-full rounded-lg bg-[#ff5b1f] py-3 text-center text-xs font-semibold text-[#1a0b05] disabled:opacity-50">{loading === "password" ? "Création…" : "Créer le compte"}</button>
          </form>
        </div>
        <p className="mt-5 text-center text-[12px] text-[#676767]">Déjà membre ? <Link href="/connexion" className="text-[#ff6a32] hover:underline">Se connecter</Link></p>
      </div>
    </main>
  );
}
