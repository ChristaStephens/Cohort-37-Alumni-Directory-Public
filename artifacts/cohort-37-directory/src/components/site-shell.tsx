import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";

const nav = [
  { href: "/", label: "Directory" },
  { href: "/join", label: "Join" },
  { href: "/edit", label: "Update a profile" },
];

export function SiteShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const base = import.meta.env.BASE_URL;
  return (
    <div className="paper-grain relative min-h-[100dvh] flex flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 z-50 rounded bg-primary px-3 py-2 text-primary-foreground">
        Skip to content
      </a>
      <header className="relative z-20 bg-[#0B2545] text-[#EEF3FA]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
          <Link href="/" className="flex items-center gap-3" data-testid="link-home">
            <span className="grid h-10 w-10 place-items-center rounded-md bg-[#EEF3FA] p-1.5">
              <img src={`${base}gs-logo.svg`} alt="Goldman Sachs logo" className="h-full w-full object-contain" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-lg font-extrabold tracking-tight">Cohort 37</span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-[#7297C5]">10KSB alumni network</span>
            </span>
          </Link>
          <nav aria-label="Main" className="flex gap-1 text-sm">
            {nav.map((n) => {
              const active = n.href === "/" ? loc === "/" : loc.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  data-testid={`link-nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className={`rounded-full px-3.5 py-2 font-medium transition-colors ${active ? "bg-[#7297C5] text-[#0B2545]" : "text-[#C9D7EA] hover:bg-white/10"}`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="h-1 bg-[#7297C5]" />
      </header>
      <main id="main" className="relative z-10 flex-1">{children}</main>
      <footer className="relative z-10 border-t bg-card">
        <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-muted-foreground space-y-4">
          <p className="max-w-3xl" data-testid="text-disclaimer">
            <strong className="text-foreground">Independent and alumni-run.</strong> This directory is created and maintained by
            Cohort 37 graduates. It is not affiliated with, endorsed by, or operated by Goldman Sachs or the 10,000 Small
            Businesses program. Every profile here was submitted by the person listed, who agreed to share their contact details publicly.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-xs">
            <span>Cohort 37 Alumni Directory</span>
            <a href="https://www.tymflo.com" target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-sm transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              data-testid="link-tymflo">
              <span>Empowered by</span>
              <img src={`${base}tymflo-logo.png`} alt="TymFlo" className="h-auto w-28 object-contain" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
