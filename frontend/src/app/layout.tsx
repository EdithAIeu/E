import type { Metadata } from "next";

import { CookieConsent } from "@/components/cookie-consent";
import "./globals.css";

export const metadata: Metadata = { title: "edithAI — Workspace souverain", description: "Agents IA souverains, reliés à vos documents privés.", icons: { icon: "/edithai-logo.png" } };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}<CookieConsent /></body></html>;
}
