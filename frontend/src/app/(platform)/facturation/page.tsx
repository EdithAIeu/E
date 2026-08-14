"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { PageFrame, SectionHeading } from "@/components/ui";
import { createCheckout, getCreditBalance, getCreditPacks, getPlans } from "@/lib/api-client";
import type { CreditBalance, CreditPack, Plan } from "@/types/api";

function price(cents: number) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export default function BillingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [packs, setPacks] = useState<CreditPack[]>([]);
  const [balance, setBalance] = useState<CreditBalance | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "demo") {
      const product = params.get("product") ?? "votre formule";
      setMessage(`Mode démo : le parcours ${product} est validé localement. Stripe Checkout sera utilisé dès que les clés serveur seront ajoutées.`);
    } else if (params.get("checkout") === "success") {
      setMessage("Paiement confirmé par Stripe. Les crédits ou l’abonnement seront activés après réception du webhook signé.");
    } else if (params.get("checkout") === "cancelled") {
      setMessage("Paiement annulé. Aucun crédit n’a été débité.");
    }
    void Promise.all([getPlans(), getCreditPacks(), getCreditBalance()]).then(([loadedPlans, loadedPacks, loadedBalance]) => {
      setPlans(loadedPlans);
      setPacks(loadedPacks);
      setBalance(loadedBalance);
    });
  }, []);

  async function checkout(type: "subscription" | "payment", code: string) {
    setBusy(code);
    setMessage(null);
    try {
      const session = await createCheckout(type, code);
      window.location.assign(session.checkout_url);
    } catch {
      setMessage("Impossible d’ouvrir le paiement. Vérifiez la configuration Stripe côté serveur et réessayez.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <PageFrame>
      <SectionHeading
        eyebrow="Compte"
        title="Facturation & crédits"
        description="Premium inclut un mois offert ; Extra et MAX sont activés immédiatement. Les crédits supplémentaires restent disponibles quand votre équipe accélère."
        action={<div className="flex items-center gap-2 rounded-lg border border-[#2b6d49] bg-[#10261b] px-3 py-2 text-[11px] text-[#65c78d]"><Icon name="shield" size={14} /> Paiement hébergé et sécurisé</div>}
      />

      {message && <div className="mx-6 mt-5 rounded-lg border border-[#5a431f] bg-[#2d2111] px-4 py-3 text-xs text-[#e4bb78] lg:mx-8">{message}</div>}

      <section className="border-b border-[#292929] px-6 py-7 lg:px-8">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#ff6a32]">30 jours gratuits</p><h2 className="mt-2 text-xl font-medium tracking-[-.04em]">Choisissez la puissance d’EdithAI</h2></div>
          <p className="text-xs text-[#777]">Aucun prélèvement pendant l’essai Premium</p>
        </div>
        <div className="grid gap-px overflow-hidden rounded-xl border border-[#292929] bg-[#292929] lg:grid-cols-3">
          {plans.map((plan) => {
            const highlighted = plan.code === "premium";
            return <article key={plan.code} className={`relative flex flex-col bg-[#111] p-5 ${highlighted ? "bg-[#17110e]" : ""}`}>
              {highlighted && <span className="absolute right-5 top-5 rounded-full border border-[#6e351d] bg-[#2b160e] px-2 py-1 text-[9px] font-semibold uppercase tracking-[.12em] text-[#ff8c5b]">Le plus choisi</span>}
              <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#ff6a32]">{plan.multiplier}</p>
              <h3 className="mt-3 text-lg font-medium text-[#f0efeb]">{plan.name}</h3>
              <p className="mt-2 min-h-10 text-xs leading-5 text-[#777]">{plan.description}</p>
              <div className="mt-5 flex items-baseline gap-1"><strong className="text-3xl font-medium tracking-[-.06em]">{price(plan.price_cents)}</strong><span className="text-xs text-[#777]">/ mois</span></div>
              <p className="mt-2 text-[11px] text-[#bbb]">{plan.monthly_credits.toLocaleString("fr-FR")} crédits mensuels</p>
              <p className={`mt-3 inline-flex w-fit rounded-full border px-2 py-1 text-[10px] ${plan.trial_days > 0 ? "border-[#6e351d] bg-[#2b160e] text-[#ff9b70]" : "border-[#343434] text-[#888]"}`}>{plan.trial_days > 0 ? `${plan.trial_days} jours offerts` : "Sans essai gratuit"}</p>
              <div className="my-5 h-px bg-[#292929]" />
              <ul className="flex-1 space-y-3">{plan.features.map((feature) => <li key={feature} className="flex gap-2 text-xs text-[#aaa]"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6a32]" />{feature}</li>)}</ul>
              <button onClick={() => void checkout("subscription", plan.code)} disabled={busy !== null} className={`mt-6 w-full rounded-lg px-3 py-3 text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60 ${highlighted ? "bg-[#ff5b1f] text-[#210d06] hover:bg-[#ff7441]" : "border border-[#3a3a3a] text-[#ddd] hover:bg-[#1b1b1b]"}`}>{busy === plan.code ? "Ouverture…" : plan.trial_days > 0 ? "Commencer l’essai gratuit" : "Choisir cette formule"}</button>
            </article>;
          })}
        </div>
      </section>

      <section className="grid border-b border-[#292929] xl:grid-cols-[1fr_340px]">
        <div className="border-b border-[#292929] p-6 lg:p-8 xl:border-b-0 xl:border-r">
          <div className="mb-5 flex items-center justify-between"><div><p className="text-sm font-medium">Acheter des crédits</p><p className="mt-1 text-xs text-[#6b6b6b]">Un achat unique, sans modifier votre abonnement.</p></div><Icon name="key" size={18} className="text-[#ff6a32]" /></div>
          <div className="grid gap-3 sm:grid-cols-3">{packs.map((pack) => <button key={pack.code} onClick={() => void checkout("payment", pack.code)} disabled={busy !== null} className="rounded-xl border border-[#292929] bg-[#121212] p-4 text-left transition hover:border-[#6e351d] hover:bg-[#18120f] disabled:opacity-60"><p className="text-lg font-medium text-[#eee]">{pack.credits.toLocaleString("fr-FR")}</p><p className="mt-1 text-[10px] uppercase tracking-[.12em] text-[#777]">crédits</p><div className="mt-4 flex items-center justify-between"><span className="text-xs text-[#ff8b5a]">{price(pack.price_cents)}</span><Icon name="arrow" size={14} className="text-[#777]" /></div></button>)}</div>
        </div>
        <aside className="p-6 lg:p-8"><div className="flex items-center justify-between"><div><p className="text-sm font-medium">Votre solde</p><p className="mt-1 text-xs text-[#6b6b6b]">Actualisé en temps réel</p></div><span className="grid h-8 w-8 place-items-center rounded-lg bg-[#21150f] text-[#ff6a32]"><Icon name="activity" size={15} /></span></div><div className="mt-5 rounded-xl border border-[#303030] bg-[#151515] p-5"><p className="text-[10px] uppercase tracking-[.14em] text-[#666]">Crédits disponibles</p><p className="mt-2 text-4xl font-medium tracking-[-.07em] text-[#f1f1ee]">{balance ? balance.unlimited ? "∞" : balance.balance.toLocaleString("fr-FR") : "—"}</p><p className="mt-1 text-[10px] text-[#777]">{balance?.plan_name ?? "Chargement du workspace"}</p></div><p className="mt-4 text-[10px] leading-5 text-[#777]">{balance?.unlimited ? "Le compte administrateur dispose de crédits illimités. Les opérations restent journalisées." : "Chaque interaction avec un agent consomme un crédit. Le ledger conserve le détail des mouvements."}</p></aside>
      </section>
    </PageFrame>
  );
}
