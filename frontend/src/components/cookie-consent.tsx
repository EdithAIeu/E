"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "edithai-cookie-consent";
const OPEN_EVENT = "edithai:open-cookie-settings";

export function CookiePreferencesButton({ className = "" }: { className?: string }) {
  return <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className={className}>Gérer les cookies</button>;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(window.localStorage.getItem(STORAGE_KEY) === null);
    const open = () => setVisible(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  function save(value: "all" | "essential") {
    window.localStorage.setItem(STORAGE_KEY, value);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside role="dialog" aria-label="Préférences de cookies" className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-[#3a2a20] bg-[#17120f]/95 p-4 shadow-2xl shadow-black/40 backdrop-blur sm:inset-x-auto sm:bottom-5 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-[#f3eee9]">Votre confidentialité compte</p>
          <p className="mt-1 text-xs leading-5 text-[#a89b91]">
            EdithAI utilise des cookies strictement nécessaires pour connecter votre compte et sécuriser votre session. Aucun cookie publicitaire, de revente ou de mesure optionnelle n’est activé sans votre choix.
          </p>
          <a href="/politique-confidentialite" className="mt-2 inline-block text-xs text-[#ff8a59] underline underline-offset-4">Lire la politique de confidentialité</a>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button onClick={() => save("essential")} className="rounded-lg border border-[#3a3531] px-3 py-2 text-xs text-[#c8c0ba] transition hover:bg-[#25201d]">Refuser les optionnels</button>
          <button onClick={() => save("all")} className="rounded-lg bg-[#ff5b1f] px-3 py-2 text-xs font-semibold text-[#210d06] transition hover:bg-[#ff7441]">Tout accepter</button>
        </div>
      </div>
    </aside>
  );
}
