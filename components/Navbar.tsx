"use client";

import { supabase } from "@/lib/supabaseClient";

type Tab = "home" | "log" | "history" | "compare" | "categories" | "settings";

export default function Navbar({
  active,
  onChange,
  email,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
  email: string | undefined;
}) {
  const tabs: { id: Tab; label: string }[] = [
    { id: "home", label: "home" },
    { id: "log", label: "log" },
    { id: "history", label: "history" },
    { id: "compare", label: "compare" },
    { id: "categories", label: "categories" },
    { id: "settings", label: "settings" },
  ];

  return (
    <header className="border-b border-borderSoft sticky top-0 z-10 bg-bg/90 backdrop-blur">
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="font-mono text-sm text-teal">
          Zakaria<span className="text-faint">.Expenses Tracker</span>
        </div>
        <nav className="flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`font-mono text-xs px-3 py-1.5 rounded-md transition-colors whitespace-nowrap flex-shrink-0 ${
                active === t.id
                  ? "bg-panel text-amber border border-border"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <button
          onClick={() => supabase.auth.signOut()}
          className="font-mono text-xs text-faint hover:text-danger transition-colors"
          title={email}
        >
          sign out
        </button>
      </div>
    </header>
  );
}
