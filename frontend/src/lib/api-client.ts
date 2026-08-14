import type { AdminOverview, Agent, CheckoutSession, Conversation, CreditBalance, CreditPack, Document, Message, Plan, Usage, WebExtractResult } from "@/types/api";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";
const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

const demoDocuments: Document[] = [
  {
    id: "doc-privacy",
    filename: "politique-confidentialite.txt",
    original_filename: "politique-confidentialite.txt",
    mime_type: "text/plain",
    file_size_bytes: 28500,
    status: "vectorized",
    privacy_scan_result: { contains_pii: false, pii_types_found: [], findings_count: 0 },
    contains_pii: false,
    pii_types_found: [],
    sensitivity_level: "internal",
    is_vectorized: true,
    total_chunks: 18,
    created_at: "2026-08-13T08:20:00.000Z",
  },
  {
    id: "doc-onboarding",
    filename: "guide-onboarding-equipe.pdf",
    original_filename: "guide-onboarding-equipe.pdf",
    mime_type: "application/pdf",
    file_size_bytes: 1840000,
    status: "vectorized",
    privacy_scan_result: { contains_pii: true, pii_types_found: ["email"], findings_count: 4 },
    contains_pii: true,
    pii_types_found: ["email"],
    sensitivity_level: "confidential",
    is_vectorized: true,
    total_chunks: 64,
    created_at: "2026-08-12T14:34:00.000Z",
  },
  {
    id: "doc-compliance",
    filename: "registre-conformite.docx",
    original_filename: "registre-conformite.docx",
    mime_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    file_size_bytes: 438000,
    status: "processing",
    privacy_scan_result: null,
    contains_pii: false,
    pii_types_found: [],
    sensitivity_level: "unknown",
    is_vectorized: false,
    total_chunks: 0,
    created_at: "2026-08-13T09:02:00.000Z",
  },
];

const demoAgents: Agent[] = [
  {
    id: "agent-ops",
    name: "Ops & conformité",
    slug: "ops-conformite",
    persona_type: "compliance",
    description: "Répond aux questions opérationnelles à partir des procédures internes.",
    system_prompt: "Tu es un agent de conformité précis et concis.",
    model_id: "llama-4-scout",
    connected_documents: ["doc-privacy", "doc-compliance"],
    status: "active",
    total_interactions: 128,
    created_at: "2026-08-10T11:00:00.000Z",
  },
  {
    id: "agent-hr",
    name: "Assistant RH",
    slug: "assistant-rh",
    persona_type: "hr",
    description: "Explique les règles d'onboarding et les politiques d'équipe.",
    system_prompt: "Tu es un assistant RH bienveillant, factuel et confidentiel.",
    model_id: "mistral-small",
    connected_documents: ["doc-onboarding"],
    status: "active",
    total_interactions: 76,
    created_at: "2026-08-11T15:22:00.000Z",
  },
];

const demoPlans: Plan[] = [
  { code: "premium", name: "EdithAI Premium", price_cents: 1899, currency: "EUR", trial_days: 30, monthly_credits: 200, multiplier: "2× Normal", description: "Le workspace complet pour démarrer avec vos agents privés.", features: ["200 crédits par mois", "Vault souverain", "Agents RAG illimités", "Trace des sources"] },
  { code: "extra", name: "EdithAI Extra", price_cents: 3499, currency: "EUR", trial_days: 0, monthly_credits: 300, multiplier: "3× Normal", description: "Le palier d’upgrade pour les équipes qui utilisent EdithAI chaque jour.", features: ["300 crédits par mois", "Tout Premium", "Modèles avancés", "File de traitement prioritaire"] },
  { code: "max", name: "EdithAI MAX", price_cents: 7999, currency: "EUR", trial_days: 0, monthly_credits: 2000, multiplier: "10× Premium", description: "Le maximum de capacité pour industrialiser vos agents souverains.", features: ["2 000 crédits par mois", "Tout Extra", "Contexte étendu", "Support prioritaire"] },
];

const demoPacks: CreditPack[] = [
  { code: "credits-100", credits: 100, price_cents: 499, currency: "EUR" },
  { code: "credits-500", credits: 500, price_cents: 1999, currency: "EUR" },
  { code: "credits-1500", credits: 1500, price_cents: 4999, currency: "EUR" },
];

const demoMessages: Message[] = [
  {
    id: "message-demo-1",
    conversation_id: "conversation-demo",
    role: "assistant",
    content: "Bonjour. Je peux répondre à vos questions à partir des documents connectés à cet agent. Essayez une question sur vos procédures internes.",
    sources_used: [],
    reasoning_trace: [],
    model_used: "llama-4-scout",
    created_at: "2026-08-13T09:20:00.000Z",
  },
];

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers({ "Content-Type": "application/json", ...(init?.headers ?? {}) });
  if (typeof window !== "undefined") {
    const client = getSupabaseBrowserClient();
    if (client) {
      const { data } = await client.auth.getSession();
      if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
    }
  }
  const controller = new AbortController();
  const timeout = typeof window !== "undefined" ? window.setTimeout(() => controller.abort(), 5000) : undefined;
  try {
    const response = await fetch(`${backendUrl}/api/v1${path}`, {
      ...init,
      headers,
      signal: init?.signal ?? controller.signal,
    });
    if (!response.ok) throw new Error(`API error ${response.status}`);
    return response.json() as Promise<T>;
  } finally {
    if (timeout !== undefined) window.clearTimeout(timeout);
  }
}

export async function getDocuments(): Promise<Document[]> {
  try {
    return await request<Document[]>("/vault/documents");
  } catch (error) {
    if (!demoMode) throw error;
    return demoDocuments;
  }
}

export async function getAgents(): Promise<Agent[]> {
  try {
    return await request<Agent[]>("/agents");
  } catch (error) {
    if (!demoMode) throw error;
    return demoAgents;
  }
}

export async function createAgent(name: string): Promise<Agent> {
  try {
    return await request<Agent>("/agents", {
      method: "POST",
      body: JSON.stringify({
        name,
        persona_type: "custom",
        system_prompt: "Réponds avec précision à partir du contexte privé fourni.",
        connected_documents: [],
        model_id: "deterministic-local",
      }),
    });
  } catch (error) {
    if (!demoMode) throw error;
    return {
      id: `agent-${crypto.randomUUID()}`,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "agent",
      persona_type: "custom",
      description: "Agent local prêt à être configuré.",
      system_prompt: "Réponds avec précision à partir du contexte privé fourni.",
      model_id: "deterministic-local",
      connected_documents: [],
      status: "draft",
      total_interactions: 0,
      created_at: new Date().toISOString(),
    };
  }
}

export async function getAgent(agentId: string): Promise<Agent> {
  try {
    return await request<Agent>(`/agents/${agentId}`);
  } catch (error) {
    if (!demoMode) throw error;
    return demoAgents.find((agent) => agent.id === agentId) ?? demoAgents[0];
  }
}

export async function getConversations(agentId: string): Promise<Conversation[]> {
  try {
    return await request<Conversation[]>(`/chat/${agentId}/conversations`);
  } catch (error) {
    if (!demoMode) throw error;
    return [{ id: "conversation-demo", agent_id: agentId, title: "Première conversation", status: "active", created_at: "2026-08-13T09:20:00.000Z" }];
  }
}

export async function getMessages(conversationId: string): Promise<Message[]> {
  try {
    const result = await request<{ items: Message[] }>(`/chat/conversations/${conversationId}/messages`);
    return result.items;
  } catch (error) {
    if (!demoMode) throw error;
    return demoMessages;
  }
}

export async function sendMessage(agentId: string, content: string): Promise<Message> {
  try {
    return await request<Message>(`/chat/${agentId}/messages`, { method: "POST", body: JSON.stringify({ content }) });
  } catch (error) {
    if (!demoMode) throw error;
    const normalized = content.toLocaleLowerCase("fr-FR");
    const answer = normalized.includes("onboarding") || normalized.includes("équipe")
      ? "J’ai trouvé trois points dans le guide onboarding : activer l’authentification renforcée, demander les accès avec le rôle et la durée prévus, puis signaler immédiatement tout incident au responsable du workspace."
      : normalized.includes("conform") || normalized.includes("sécurité")
        ? "La procédure de conformité commence par documenter la finalité, la base légale, les destinataires et la durée de conservation. Avant la production, vérifiez aussi HTTPS, RLS, les sauvegardes et la procédure d’incident."
        : "J’ai consulté les documents privés disponibles. Les données restent isolées dans le workspace, les secrets restent côté serveur et les réponses peuvent être vérifiées dans les sources citées.";
    return {
      id: crypto.randomUUID(),
      conversation_id: "conversation-demo",
      role: "assistant",
      content: `${answer}\n\nCette réponse locale est générée à partir du contexte de démonstration EdithAI.`,
      sources_used: [{ document_id: "doc-privacy", chunk_id: "chunk-demo", excerpt: "Les documents restent isolés dans le workspace de l'organisation." }],
      reasoning_trace: [
        { step: "retrieval", detail: "1 passage trouvé dans le Vault" },
        { step: "tools_check", detail: "Aucun outil externe activé" },
        { step: "llm_call", detail: "Moteur déterministe local de démonstration" },
        { step: "formatting", detail: "Réponse structurée avec citation" },
      ],
      model_used: "demo-local",
      created_at: new Date().toISOString(),
    };
  }
}

export async function getPlans(): Promise<Plan[]> {
  try { return await request<Plan[]>("/billing/plans"); } catch (error) { if (!demoMode) throw error; return demoPlans; }
}

export async function getCreditPacks(): Promise<CreditPack[]> {
  try { return await request<CreditPack[]>("/billing/credit-packs"); } catch (error) { if (!demoMode) throw error; return demoPacks; }
}

export async function getCreditBalance(): Promise<CreditBalance> {
  try { return await request<CreditBalance>("/billing/credits"); } catch (error) { if (!demoMode) throw error; return { balance: 200, plan_code: "premium", plan_name: "EdithAI Premium", price_cents: 1899, currency: "EUR", status: "trialing", trial_ends_at: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(), trial_credits: 200, monthly_credits: 200 }; }
}

export async function getAdminOverview(): Promise<AdminOverview> {
  try { return await request<AdminOverview>("/admin/overview"); } catch (error) {
    if (!demoMode) throw error;
    return { role: "admin", organization_id: "demo-edithai", documents: demoDocuments.length, agents: demoAgents.length, conversations: 4, messages: 204, credit_ledger_entries: 12, active_plans: ["premium", "extra", "max"], unlimited_credits: true };
  }
}

export async function getUsage(): Promise<Usage> {
  return request<Usage>("/usage");
}

export async function createCheckout(purchaseType: "subscription" | "payment", productCode: string): Promise<CheckoutSession> {
  try { return await request<CheckoutSession>("/billing/checkout", { method: "POST", body: JSON.stringify({ purchase_type: purchaseType, product_code: productCode }) }); } catch (error) {
    if (!demoMode) throw error;
    const url = new URL(typeof window === "undefined" ? "http://localhost:3000/facturation" : window.location.origin + "/facturation");
    url.searchParams.set("checkout", "demo");
    url.searchParams.set("product", productCode);
    url.searchParams.set("type", purchaseType);
    return { checkout_url: url.toString(), session_id: "demo_checkout", provider: "demo", mode: purchaseType };
  }
}

export async function runWebTool(tool: "scrape" | "map", url: string): Promise<WebExtractResult> {
  let target: URL;
  try { target = new URL(url); } catch { throw new Error("URL invalide. Utilisez une adresse http:// ou https://."); }
  if (!['http:', 'https:'].includes(target.protocol)) throw new Error("Seules les URLs HTTP et HTTPS sont autorisées.");
  try {
    return await request<WebExtractResult>(`/web/${tool}`, { method: "POST", body: JSON.stringify({ url: target.toString(), max_links: 50 }) });
  } catch (error) {
    if (!demoMode) throw error;
    return { url: target.toString(), title: "Aperçu EdithAI", markdown: `# Aperçu EdithAI\n\nLe lecteur local a validé l’adresse **${target.toString()}**.\n\nLe parcours ${tool === "scrape" ? "Scrape" : "Map"} est prêt. En mode démo hors backend, aucun contenu distant n’est téléchargé ; connectez le backend local pour l’extraction HTML réelle et le contrôle SSRF.`, links: [target.toString()], content_type: "text/markdown", elapsed_ms: 0, provider: "demo-local" };
  }
}

export async function uploadDocument(file: File): Promise<Document> {
  if (demoMode) {
    const text = file.type.startsWith("text/") ? await file.text() : "Document local importé dans le coffre-fort de démonstration.";
    const emails = text.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi) ?? [];
    const containsPii = emails.length > 0;
    return { id: `demo-${crypto.randomUUID()}`, filename: file.name, original_filename: file.name, mime_type: file.type || "application/octet-stream", file_size_bytes: file.size, status: "vectorized", privacy_scan_result: { contains_pii: containsPii, pii_types_found: containsPii ? ["email"] : [], findings_count: emails.length }, contains_pii: containsPii, pii_types_found: containsPii ? ["email"] : [], sensitivity_level: containsPii ? "confidential" : "internal", is_vectorized: true, total_chunks: Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 180)), created_at: new Date().toISOString() };
  }
  const form = new FormData();
  form.append("file", file);
  const headers = new Headers();
  if (typeof window !== "undefined") {
    const client = getSupabaseBrowserClient();
    if (client) {
      const { data } = await client.auth.getSession();
      if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
    }
  }
  const response = await fetch(`${backendUrl}/api/v1/vault/documents`, { method: "POST", headers, body: form });
  if (!response.ok) throw new Error("Impossible de traiter ce document");
  return response.json() as Promise<Document>;
}
