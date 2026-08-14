type IconName =
  | "activity" | "agents" | "arrow" | "book" | "box" | "chat" | "chevron" | "circle"
  | "clipboard" | "cloud" | "copy" | "document" | "dots" | "download" | "external"
  | "file" | "folder" | "grid" | "help" | "key" | "lock" | "logout" | "menu"
  | "moon" | "plus" | "search" | "send" | "settings" | "shield" | "spark" | "sun"
  | "upload" | "user" | "warning";

type IconProps = { name: IconName; size?: number; strokeWidth?: number; className?: string };

export function Icon({ name, size = 18, strokeWidth = 1.8, className = "" }: IconProps) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, className, "aria-hidden": true };
  switch (name) {
    case "activity": return <svg {...common}><path d="M3 12h4l2-7 4 14 2-7h6" /></svg>;
    case "agents": return <svg {...common}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="10" r="2" /><path d="M3 20c.5-3.2 2.3-5 6-5s5.5 1.8 6 5M15 15c3.4-.1 5.2 1.5 5.8 4" /></svg>;
    case "arrow": return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "book": return <svg {...common}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" /><path d="M4 5.5v16M8 7h8M8 11h7" /></svg>;
    case "box": return <svg {...common}><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4 7.5 8 4.5 8-4.5M12 12v9" /></svg>;
    case "chat": return <svg {...common}><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.4-.7L4 20l1.5-3.7A7.1 7.1 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></svg>;
    case "chevron": return <svg {...common}><path d="m7 9 5 5 5-5" /></svg>;
    case "circle": return <svg {...common}><circle cx="12" cy="12" r="8" /></svg>;
    case "clipboard": return <svg {...common}><rect x="6" y="5" width="12" height="16" rx="2" /><path d="M9 5V3h6v2M9 10h6M9 14h4" /></svg>;
    case "cloud": return <svg {...common}><path d="M6.5 19a4.5 4.5 0 1 1 1.2-8.8A5.5 5.5 0 0 1 18.5 12a3.5 3.5 0 1 1 0 7Z" /></svg>;
    case "copy": return <svg {...common}><rect x="8" y="8" width="11" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2" /></svg>;
    case "document": return <svg {...common}><path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5M8 12h6M8 16h6" /></svg>;
    case "dots": return <svg {...common}><circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" /></svg>;
    case "download": return <svg {...common}><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>;
    case "external": return <svg {...common}><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" /></svg>;
    case "file": return <svg {...common}><path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M14 3v5h5" /></svg>;
    case "folder": return <svg {...common}><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6Z" /></svg>;
    case "grid": return <svg {...common}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>;
    case "help": return <svg {...common}><circle cx="12" cy="12" r="9" /><path d="M9.7 9a2.4 2.4 0 1 1 4.4 1.4c-.9 1.1-2.1 1.3-2.1 2.8M12 17h.01" /></svg>;
    case "key": return <svg {...common}><circle cx="8" cy="15" r="4" /><path d="m11 12 8-8M15 8l2 2M17 6l2 2" /></svg>;
    case "lock": return <svg {...common}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
    case "logout": return <svg {...common}><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-5" /></svg>;
    case "menu": return <svg {...common}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case "moon": return <svg {...common}><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" /></svg>;
    case "plus": return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "search": return <svg {...common}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></svg>;
    case "send": return <svg {...common}><path d="m4 4 16 8-16 8 3-8-3-8Z" /><path d="M7 12h7" /></svg>;
    case "settings": return <svg {...common}><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="m19.4 15 .1.1-1.6 2.8-.2-.1a3 3 0 0 0-3 .1l-.2.1-1.7-1v.2a3 3 0 0 0-1.5 2.6v.2H8.1v-.2a3 3 0 0 0-1.5-2.6l-.2-.1-1.7 1-1.6-2.8.1-.1a3 3 0 0 0 1.5-2.6v-.3a3 3 0 0 0-1.5-2.6l-.1-.1 1.6-2.8.2.1a3 3 0 0 0 3-.1l.2-.1 1.7 1v-.2A3 3 0 0 0 11.3 5v-.2h3.2V5a3 3 0 0 0 1.5 2.6v.2l1.7-1 1.6 2.8-.1.1a3 3 0 0 0-1.5 2.6v.3a3 3 0 0 0 1.7 2.4Z" /></svg>;
    case "shield": return <svg {...common}><path d="M12 3 20 6v5c0 5.3-3.4 8.7-8 10-4.6-1.3-8-4.7-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></svg>;
    case "spark": return <svg {...common}><path d="m12 3 1.5 6.5L20 12l-6.5 1.5L12 20l-1.5-6.5L4 12l6.5-2.5L12 3Z" /></svg>;
    case "sun": return <svg {...common}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
    case "upload": return <svg {...common}><path d="M12 16V4M7 9l5-5 5 5M5 20h14" /></svg>;
    case "user": return <svg {...common}><circle cx="12" cy="8" r="3" /><path d="M5 21c.6-3.4 2.9-5 7-5s6.4 1.6 7 5" /></svg>;
    case "warning": return <svg {...common}><path d="m12 3 9 17H3L12 3Z" /><path d="M12 9v4M12 17h.01" /></svg>;
  }
}
