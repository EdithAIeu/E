export type DocumentStatus = "uploaded" | "processing" | "vectorized" | "error" | "quarantined";
export type AgentStatus = "draft" | "active" | "paused" | "error" | "archived";

export type SourceUsed = {
  document_id: string;
  chunk_id: string;
  excerpt: string;
};

export type ReasoningStep = {
  step: string;
  detail: string;
};

export type Document = {
  id: string;
  filename: string;
  original_filename: string;
  mime_type: string;
  file_size_bytes: number;
  status: DocumentStatus;
  privacy_scan_result: {
    contains_pii: boolean;
    pii_types_found: string[];
    findings_count: number;
  } | null;
  contains_pii: boolean;
  pii_types_found: string[];
  sensitivity_level: "unknown" | "public" | "internal" | "confidential" | "restricted";
  is_vectorized: boolean;
  total_chunks: number;
  created_at: string;
};

export type Agent = {
  id: string;
  name: string;
  slug: string;
  persona_type: string;
  description?: string | null;
  system_prompt: string;
  model_id: string;
  connected_documents: string[];
  status: AgentStatus;
  total_interactions: number;
  created_at: string;
};

export type Message = {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system" | "tool";
  content: string;
  sources_used: SourceUsed[];
  reasoning_trace: ReasoningStep[];
  model_used?: string | null;
  created_at: string;
};

export type Conversation = {
  id: string;
  agent_id: string;
  title?: string | null;
  status: "active" | "closed" | "archived";
  created_at: string;
};

export type Plan = {
  code: "premium" | "extra" | "max";
  name: string;
  price_cents: number;
  currency: string;
  trial_days: number;
  monthly_credits: number;
  multiplier: string;
  description: string;
  features: string[];
};

export type CreditPack = { code: string; credits: number; price_cents: number; currency: string };

export type CreditBalance = {
  balance: number;
  plan_code: string;
  plan_name: string;
  price_cents: number;
  currency: string;
  status: string;
  trial_ends_at: string;
  trial_credits: number | null;
  monthly_credits: number | null;
  unlimited?: boolean;
};

export type CheckoutSession = { checkout_url: string; session_id: string; provider: string; mode: string };

export type WebExtractResult = { url: string; title: string; markdown: string; links: string[]; content_type: string; elapsed_ms: number; provider: string };
export type AdminOverview = { role: string; organization_id: string; documents: number; agents: number; conversations: number; messages: number; credit_ledger_entries: number; active_plans: string[]; unlimited_credits: boolean };
export type Usage = { credits_used: number; interactions: number; documents: number; agents: number; storage_bytes: number; ledger_entries: number; period_started_at: string };
