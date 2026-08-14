"use client";

import Link from "next/link";
import Image from "next/image";
import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Icon } from "@/components/icons";
import { getUsage } from "@/lib/api-client";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type NavItem = { label: string; href: string; icon: Parameters<typeof Icon>[0]["name"] };

const navGroups: { label: string; items: NavItem[] }[] = [
  { label: "PLATEFORME", items: [{ label: "Vue d'ensemble", href: "/tableau-de-bord", icon: "grid" }] },
  {
    label: "WORKSPACE",
    items: [
      { label: "Discuter avec EdithAI", href: "/assistant", icon: "spark" },
      { label: "Explorer le web", href: "/explorer", icon: "search" },
      { label: "Marketplace", href: "/marketplace", icon: "box" },
      { label: "Intégrations", href: "/integrations", icon: "cloud" },
      { label: "Coffre-fort", href: "/coffre-fort", icon: "lock" },
      { label: "Agents", href: "/agents", icon: "agents" },
      { label: "Activité", href: "/activite", icon: "activity" },
    ],
  },
  { label: "CONFIGURATION", items: [{ label: "Paramètres", href: "/parametres", icon: "settings" }, { label: "Administration", href: "/admin", icon: "shield" }] },
  { label: "COMPTE", items: [{ label: "Usage", href: "/usage", icon: "activity" }, { label: "Facturation", href: "/facturation", icon: "key" }] },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileLabel, setProfileLabel] = useState("Workspace local");
  const [profileSecondary, setProfileSecondary] = useState("Compte de développement");
  const [storageBytes, setStorageBytes] = useState(0);

  useEffect(() => {
    const client = getSupabaseBrowserClient();
    if (client) void client.auth.getUser().then(({ data }) => {
      const metadata = data.user?.user_metadata as { username?: string } | undefined;
      const username = metadata?.username?.trim() || data.user?.email?.split("@")[0];
      if (username) setProfileLabel(username);
      if (data.user?.email) setProfileSecondary(data.user.email);
    });
    void getUsage().then((usage) => setStorageBytes(usage.storage_bytes)).catch(() => undefined);
  }, []);

  const storagePercent = Math.min(100, Math.round((storageBytes / (1024 * 1024 * 1024)) * 100));

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-[#f1f1ef]">
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#2a2a2a] bg-[#0b0b0b] transition-all lg:translate-x-0 ${collapsed ? "w-[74px]" : "w-[254px]"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-[72px] items-center border-b border-[#282828] px-5">
          <Link href="/tableau-de-bord" className={`flex items-center gap-3 ${collapsed ? "justify-center" : ""}`} onClick={() => setMobileOpen(false)}>
            <span className="grid h-9 w-9 place-items-center rounded-[9px] bg-[#ff5b1f]/[.08] shadow-[0_0_22px_rgba(255,91,31,.18)]"><Image src="/edithai-logo.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" priority /></span>
          </Link>
        </div>

        <nav className={`flex-1 overflow-y-auto py-5 ${collapsed ? "px-2" : "px-3"}`}>
          {navGroups.map((group) => (
            <div key={group.label} className="mb-7">
              <p className={`mb-2 px-3 text-[10px] font-semibold tracking-[.16em] text-[#6d6d6d] ${collapsed ? "sr-only" : ""}`}>{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = pathname === item.href || (item.href !== "/tableau-de-bord" && pathname.startsWith(item.href));
                  return (
                    <Link
                      href={item.href as Route}
                      key={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={`group flex items-center gap-3 rounded-[9px] py-[10px] text-[13px] transition ${collapsed ? "justify-center px-2" : "px-3"} ${active ? "bg-[#2c160d] text-[#ff6b32]" : "text-[#a4a4a4] hover:bg-[#181818] hover:text-white"}`}
                    >
                      <Icon name={item.icon} size={16} className={active ? "text-[#ff6b32]" : "text-[#777] group-hover:text-[#aaa]"} />
                      {!collapsed && <span>{item.label}</span>}
                      {!collapsed && item.label === "Activité" && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#ff5b1f]" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          {!collapsed && <div className="mx-1 rounded-[10px] border border-[#282828] bg-[#121212] p-3">
            <div className="mb-2 flex items-center justify-between text-[11px] text-[#8b8b8b]">
              <span>Stockage Vault</span><span className="text-[#d5d5d5]">{storagePercent}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#2a2a2a]"><div className="h-full rounded-full bg-[#ff5b1f]" style={{ width: `${storagePercent}%` }} /></div>
            <p className="mt-2 text-[10px] text-[#626262]">{storageBytes ? `${(storageBytes / 1024 / 1024).toFixed(1)} MB sur 1 GB` : "Aucun document mesuré"}</p>
          </div>}
        </nav>

        <div className="border-t border-[#282828] p-3">
          {!collapsed && <Link href="/facturation" className="mb-3 flex items-center gap-3 rounded-[9px] border border-[#2a211b] bg-[#17120f] px-3 py-2.5 transition hover:border-[#4c3427]">
            <span className="grid h-7 w-7 place-items-center rounded-[7px] bg-[#2d190e] text-[#ff6a32]"><Icon name="key" size={14} /></span>
            <div className="min-w-0 flex-1"><p className="text-[11px] font-medium text-[#ddd]">Essai gratuit</p><p className="mt-0.5 truncate text-[10px] text-[#777]">30 jours · crédits actifs</p></div>
            <Icon name="arrow" size={13} className="text-[#6d6d6d]" />
          </Link>}
          <div className={`mb-3 flex items-center gap-3 rounded-[9px] py-2 ${collapsed ? "justify-center px-0" : "px-2"}`} title={collapsed ? profileLabel : undefined}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#e7a45b] text-[11px] font-semibold text-[#22130a]">{profileLabel.slice(0, 2).toUpperCase()}</span>
            {!collapsed && <><div className="min-w-0"><p className="truncate text-[12px] font-medium text-[#e3e3e3]">{profileLabel}</p><p className="truncate text-[10px] text-[#777]">{profileSecondary}</p></div><Icon name="dots" size={16} className="ml-auto text-[#6a6a6a]" /></>}
          </div>
          <button aria-label={collapsed ? "Étendre la sidebar" : "Réduire la sidebar"} className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#2a2a2a] py-2 text-[11px] text-[#888] transition hover:border-[#454545] hover:text-[#ddd]" onClick={() => { setCollapsed((value) => !value); setMobileOpen(false); }}>
            <Icon name="chevron" size={13} className={collapsed ? "-rotate-90" : "rotate-90"} /> {!collapsed && "Réduire la sidebar"}
          </button>
        </div>
      </aside>

      {mobileOpen && <button aria-label="Fermer le menu" className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />}
      <div className={collapsed ? "lg:pl-[74px]" : "lg:pl-[254px]"}>
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-[#282828] bg-[#0d0d0d]/95 px-5 backdrop-blur lg:px-7">
          <div className="flex items-center gap-3">
            <button aria-label="Ouvrir le menu" className="text-[#aaa] lg:hidden" onClick={() => setMobileOpen(true)}><Icon name="menu" /></button>
            <Link href="/parametres/profil" className="hidden items-center gap-2 rounded-[8px] border border-[#292929] bg-[#151515] px-3 py-2 text-[12px] text-[#d8d8d8] sm:flex">
              <span className="grid h-5 w-5 place-items-center rounded-[5px] bg-[#f05b24] text-[9px] font-bold text-[#120d0b]">J</span>
              {profileLabel} <Icon name="chevron" size={13} className="text-[#777]" />
            </Link>
            <span className="text-[12px] text-[#565656]">/</span>
            <span className="text-[12px] text-[#9b9b9b]">{pathname.startsWith("/coffre-fort") ? "Coffre-fort" : pathname.startsWith("/agents") ? "Agents" : pathname.startsWith("/assistant") ? "Discuter avec EdithAI" : pathname.startsWith("/explorer") ? "Explorer le web" : pathname.startsWith("/admin") ? "Administration" : pathname.startsWith("/facturation") ? "Facturation" : "Vue d'ensemble"}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 rounded-[8px] border border-[#272727] px-2.5 py-1.5 text-[11px] text-[#777] md:flex"><Icon name="shield" size={14} className="text-[#58b77b]" /> Données souveraines</div>
            <Link aria-label="Aide" href="/docs" className="grid h-9 w-9 place-items-center rounded-[8px] border border-[#292929] text-[#999] transition hover:bg-[#1a1a1a] hover:text-white"><Icon name="help" size={16} /></Link>
            <Link aria-label="Notifications" href="/activite" className="relative grid h-9 w-9 place-items-center rounded-[8px] border border-[#292929] text-[#999] transition hover:bg-[#1a1a1a] hover:text-white"><Icon name="activity" size={16} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#ff5b1f]" /></Link>
            <Link href="/docs" className="hidden items-center gap-2 rounded-[8px] border border-[#292929] px-3 py-2 text-[11px] text-[#bcbcbc] transition hover:bg-[#1a1a1a] sm:flex"><Icon name="book" size={14} /> Docs</Link>
            <Link href="/facturation" className="rounded-[8px] bg-[#ff5b1f] px-3.5 py-2 text-[11px] font-semibold text-[#190b05] shadow-[0_0_18px_rgba(255,91,31,.18)] transition hover:bg-[#ff6d38]">Upgrade</Link>
          </div>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
