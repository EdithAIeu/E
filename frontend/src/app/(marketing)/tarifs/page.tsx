import Link from "next/link";
import type { Route } from "next";

import { ContentPage, ContentSection } from "@/components/content-page";

const plans = [
  {
    code: "premium",
    name: "EdithAI Premium",
    price: "18,99 €",
    credits: "200 crédits par mois",
    description: "Le point de départ complet pour un workspace privé, ses documents et ses premiers agents.",
    trial: "30 jours offerts",
    multiplier: "2× Normal",
    features: ["Vault documentaire privé", "Agents RAG et sources citées", "200 crédits mensuels", "Essai sans prélèvement pendant 30 jours"],
  },
  {
    code: "extra",
    name: "EdithAI Extra",
    price: "34,99 €",
    credits: "300 crédits par mois",
    description: "Le palier logique pour une équipe qui a dépassé le démarrage : plus de volume, des modèles avancés et une file prioritaire.",
    trial: "Activation immédiate",
    multiplier: "3× Normal",
    features: ["Tout Premium", "300 crédits mensuels", "Modèles avancés selon disponibilité", "Traitement prioritaire des tâches"],
  },
  {
    code: "max",
    name: "EdithAI MAX",
    price: "79,99 €",
    credits: "2 000 crédits par mois",
    description: "La capacité maximale pour les gros corpus, les usages intensifs et les équipes qui veulent éviter les interruptions.",
    trial: "Activation immédiate",
    multiplier: "10× Premium",
    features: ["Tout Extra", "2 000 crédits mensuels", "Contexte étendu", "Support prioritaire et suivi d’usage"],
  },
] as const;

export default function PricingPage() {
  return (
    <ContentPage
      eyebrow="Tarifs"
      title="Un abonnement lisible, sans promesse cachée"
      intro="Premium est le seul parcours d’essai gratuit : 30 jours, puis 18,99 € par mois si vous continuez. Extra est un upgrade à 34,99 € pour les usages quotidiens, et MAX porte la capacité à 2 000 crédits pour les équipes intensives. Les crédits supplémentaires s’achètent séparément et ne remplacent jamais votre abonnement."
      cta={{ label: "Commencer avec Premium", href: "/inscription?plan=premium" }}
    >
      <div className="grid gap-px overflow-hidden rounded-xl border border-[#292929] bg-[#292929] lg:grid-cols-3">
        {plans.map((plan) => {
          const highlighted = plan.code === "premium";
          return (
            <article key={plan.code} className={`flex flex-col bg-[#111] p-6 ${highlighted ? "bg-[#17110e]" : ""}`}>
              <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#ff6a32]">{plan.multiplier}</p>
              <h2 className="mt-4 text-lg font-medium text-[#eee]">{plan.name}</h2>
              <p className="mt-3 text-3xl font-medium tracking-[-.06em]">{plan.price}<span className="text-xs text-[#777]"> / mois</span></p>
              <p className="mt-2 text-xs text-[#aaa]">{plan.credits}</p>
              <p className={`mt-3 inline-flex w-fit rounded-full border px-2 py-1 text-[10px] ${highlighted ? "border-[#6e351d] bg-[#2b160e] text-[#ff9b70]" : "border-[#343434] text-[#888]"}`}>{plan.trial}</p>
              <p className="mt-4 min-h-20 text-xs leading-5 text-[#777]">{plan.description}</p>
              <ul className="mt-5 flex-1 space-y-2 border-t border-[#292929] pt-5">
                {plan.features.map((feature) => <li key={feature} className="flex gap-2 text-xs leading-5 text-[#aaa]"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6a32]" />{feature}</li>)}
              </ul>
              <Link href={`/inscription?plan=${plan.code}` as Route} className={`mt-6 inline-flex w-full justify-center rounded-lg px-3 py-3 text-xs font-semibold transition ${highlighted ? "bg-[#ff5b1f] text-[#210d06] hover:bg-[#ff7441]" : "border border-[#3b3b3b] text-[#ddd] hover:bg-[#1b1b1b]"}`}>{highlighted ? "Essayer Premium" : `Choisir ${plan.name.replace("EdithAI ", "")}`}</Link>
            </article>
          );
        })}
      </div>

      <ContentSection title="Pourquoi Extra existe ?">
        <p>Extra ne prétend pas être un deuxième essai gratuit. C’est un upgrade clair : Premium couvre le démarrage avec 200 crédits, Extra passe à 300 crédits et ajoute les modèles avancés ainsi qu’une priorité de traitement. Le prix supérieur paie donc à la fois le volume et la capacité opérationnelle, au lieu d’afficher une différence incompréhensible.</p>
        <p>Si vous avez seulement besoin de quelques crédits supplémentaires, achetez un pack ponctuel. Si vous utilisez EdithAI chaque semaine avec plusieurs agents, Extra devient le palier adapté. MAX est réservé aux usages intensifs ; il ne doit pas être choisi pour une simple question occasionnelle.</p>
      </ContentSection>

      <ContentSection title="Crédits à la demande">
        <p>Les packs de lancement sont 100 crédits à 4,99 €, 500 crédits à 19,99 € et 1 500 crédits à 49,99 €. Un pack est un achat unique : il n’active pas d’abonnement et ne modifie pas votre formule. Les crédits sont ajoutés uniquement après confirmation d’un paiement Stripe vérifié par webhook signé.</p>
      </ContentSection>

      <ContentSection title="Ce qui se passe après le choix">
        <p>Le bouton mémorise la formule sélectionnée et vous envoie vers la création de compte. Après connexion, la page Facturation rappelle le choix avant d’ouvrir Checkout. Le serveur décide du prix à partir du code de la formule ; le navigateur ne peut pas remplacer 34,99 € par un autre montant. Si Stripe n’est pas configuré, EdithAI affiche une erreur explicite et ne simule aucun paiement.</p>
      </ContentSection>
    </ContentPage>
  );
}
