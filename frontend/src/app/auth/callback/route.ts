import { NextResponse } from "next/server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const client = await createSupabaseServerClient();
  if (!client) {
    const target = new URL("/connexion", request.url);
    target.searchParams.set("error", "Configuration Supabase manquante");
    return NextResponse.redirect(target);
  }
  if (!code) {
    const target = new URL("/connexion", request.url);
    target.searchParams.set("error", "Code OAuth manquant");
    return NextResponse.redirect(target);
  }
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (error) {
    const target = new URL("/connexion", request.url);
    target.searchParams.set("error", "Authentification refusée");
    return NextResponse.redirect(target);
  }
  return NextResponse.redirect(new URL("/tableau-de-bord", request.url));
}
