"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Tab = "home" | "history" | "compare" | "recurring" | "settings";

export default function Navbar({
  active,
  onChange,
  email,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
  email: string | undefined;
}) {
  const [open, setOpen] = useState(false);
  const tabs: { id: Tab; label: string }[] = [
    { id: "home", label: "home" },
    { id: "history", label: "history" },
    { id: "compare", label: "compare" },
    { id: "recurring", label: "recurring" },
    { id: "settings", label: "settings" },
  ];

  return (
    <header className="border-b border-borderSoft sticky top-0 z-10 bg-bg/90 backdrop-blur">
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="font-mono text-sm text-teal">
          Zakaria<span className="text-faint">.Expenses Tracker</span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`font-mono text-xs px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
                active === t.id
                  ? "bg-panel text-amber border border-border"
                  : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block font-mono text-xs text-faint" title={email}>
            {email}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-md text-muted hover:text-ink"
            aria-expanded={open}
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {open ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M3 6h18M3 12h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu (slides down) */}
      {open && (
        <nav className="md:hidden px-6 pb-4 space-y-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                onChange(t.id);
                setOpen(false);
              }}
              className={`w-full text-left font-mono text-sm px-3 py-2 rounded-md transition-colors ${
                active === t.id ? "bg-panel text-amber border border-border" : "text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
          <div className="font-mono text-xs text-faint pt-2">{email}</div>
        </nav>
      )}
    </header>
  );
}
