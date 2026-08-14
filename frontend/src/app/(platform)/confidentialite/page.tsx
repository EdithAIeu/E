import { PageFrame, SectionHeading } from "@/components/ui";
import { CookiePreferencesButton } from "@/components/cookie-consent";

export default function PrivacyPage() {
  return (
    <PageFrame>
      <SectionHeading eyebrow="EdithAI" title="Confidentialité" description="Les règles simples qui encadrent vos données, vos cookies et vos documents." />
      <div className="mx-auto max-w-4xl space-y-4 px-6 py-8 lg:px-8">
        <section className="rounded-xl border border-[#292929] bg-[#111] p-5">
          <h2 className="text-sm font-medium text-[#eee]">Cookies</h2>
          <p className="mt-2 text-xs leading-6 text-[#8b8b8b]">EdithAI conserve uniquement une préférence locale pour mémoriser votre choix. Les cookies nécessaires à l’authentification et à la sécurité ne peuvent pas être désactivés pendant l’utilisation du service. Les cookies publicitaires, de revente de données et de suivi tiers sont désactivés : EdithAI ne vend pas vos informations.</p><CookiePreferencesButton className="mt-4 rounded-lg border border-[#3a3531] px-3 py-2 text-xs text-[#ddd] hover:bg-[#25201d]" />
        </section>
        <section className="rounded-xl border border-[#292929] bg-[#111] p-5">
          <h2 className="text-sm font-medium text-[#eee]">Documents et données IA</h2>
          <p className="mt-2 text-xs leading-6 text-[#8b8b8b]">Les documents importés sont rattachés à votre workspace. Le scanner PII signale les informations sensibles avant indexation. Les réponses citent les passages utilisés quand ils sont disponibles. Un provider IA distant ne doit être appelé que si l’organisation l’active ; le mode local est privilégié.</p>
        </section>
        <section className="rounded-xl border border-[#292929] bg-[#111] p-5">
          <h2 className="text-sm font-medium text-[#eee]">Paiement</h2>
          <p className="mt-2 text-xs leading-6 text-[#8b8b8b]">Les paiements sont destinés à être traités par une page hébergée Stripe Checkout. EdithAI ne stocke pas les numéros complets de carte dans son application.</p>
        </section>
        <section className="rounded-xl border border-[#292929] bg-[#111] p-5">
          <h2 className="text-sm font-medium text-[#eee]">Vos choix</h2>
          <p className="mt-2 text-xs leading-6 text-[#8b8b8b]">Vous pouvez rouvrir le bandeau avec le bouton ci-dessus. Une demande d’accès, de rectification, de portabilité ou de suppression doit être adressée au contact de confidentialité publié par l’éditeur et vérifiée avant traitement.</p>
        </section>
      </div>
    </PageFrame>
  );
}
