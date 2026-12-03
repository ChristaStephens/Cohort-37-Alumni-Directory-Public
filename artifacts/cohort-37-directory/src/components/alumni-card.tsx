import { useState } from "react";
import { Link } from "wouter";
import { Mail, Phone, MapPin, RotateCcw, ArrowRight } from "lucide-react";
import type { Alumni } from "@workspace/api-client-react";
import { AlumniAvatar } from "@/components/alumni-avatar";

export function AlumniCard({ a, index, onOpen }: { a: Alumni; index: number; onOpen: (a: Alumni) => void }) {
  const [flipped, setFlipped] = useState(false);
  const front = flipped ? -1 : 0;
  const back = flipped ? 0 : -1;
  const shown = a.needs.slice(0, 3);
  return (
    <article className="flip-scene rise h-[420px]" style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }} data-testid={`card-alumni-${a.id}`}>
      <div className={`flip-inner h-full ${flipped ? "is-flipped" : ""}`}>
        <div className="flip-face flip-front absolute inset-0 flex flex-col rounded-2xl border bg-card shadow-[0_10px_30px_-18px_rgba(11,37,69,.45)]" aria-hidden={flipped}>
          <div className="flex items-center gap-4 border-b p-5">
            <AlumniAvatar name={a.name} photoUrl={a.photoUrl} size={56} />
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold" data-testid={`text-name-${a.id}`}>{a.name}</h3>
              <p className="truncate text-sm font-medium text-[#3E6A9F]">{a.businessName}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{a.city || "City not listed"}</p>
            </div>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            {a.needs.length > 0 && (
              <section className="space-y-1.5">
                <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3E6A9F]">Support you need</h4>
                <div className="flex flex-wrap gap-1.5">
                  {shown.map((n) => (
                    <span key={n} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">{n}</span>
                  ))}
                  {a.needs.length > 3 && <span className="rounded-full bg-[#0B2545] px-2.5 py-1 text-xs font-semibold text-white">+{a.needs.length - 3} more</span>}
                </div>
              </section>
            )}
            <section className="space-y-1.5">
              <h4 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3E6A9F]">About my business</h4>
              <p className="line-clamp-4 text-sm text-muted-foreground">{a.description}</p>
            </section>
            <div className="mt-auto flex gap-2">
              <button tabIndex={front} onClick={() => setFlipped(true)} aria-label={`Show contact and support for ${a.name}`} data-testid={`button-flip-${a.id}`}
                className="flex-1 rounded-lg bg-[#0B2545] px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-[#163a66] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                Contact &amp; support
              </button>
              <button tabIndex={front} onClick={() => onOpen(a)} data-testid={`button-details-${a.id}`}
                className="rounded-lg border px-3 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Profile
              </button>
            </div>
          </div>
        </div>
        <div className="flip-face flip-back flex flex-col rounded-2xl bg-[#0B2545] p-5 text-[#EEF3FA] shadow-[0_10px_30px_-18px_rgba(11,37,69,.6)]" aria-hidden={!flipped}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7297C5]">Reach {a.name.split(" ")[0]}</p>
          <div className="mt-3 space-y-2 text-sm">
            <a tabIndex={back} href={`mailto:${a.email}`} className="flex items-center gap-2 break-all hover:underline" data-testid={`link-email-${a.id}`}><Mail className="h-4 w-4 shrink-0 text-[#7297C5]" />{a.email}</a>
            {a.phone && <a tabIndex={back} href={`tel:${a.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 hover:underline" data-testid={`link-phone-${a.id}`}><Phone className="h-4 w-4 shrink-0 text-[#7297C5]" />{a.phone}</a>}
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7297C5]">How they can help</p>
          <p className="mt-1 line-clamp-5 text-sm text-[#C9D7EA]">{a.support || "Not shared yet."}</p>
          <div className="mt-auto flex gap-2 pt-3">
            <button tabIndex={back} onClick={() => setFlipped(false)} data-testid={`button-unflip-${a.id}`} aria-label={`Back to summary for ${a.name}`}
              className="flex items-center gap-1.5 rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7297C5]">
              <RotateCcw className="h-4 w-4" />Back
            </button>
            <Link tabIndex={back} href={`/edit/${a.id}`} className="ml-auto flex items-center gap-1 rounded-lg bg-[#7297C5] px-3 py-2 text-sm font-semibold text-[#0B2545] hover:bg-[#8eabd2]" data-testid={`link-edit-${a.id}`}>
              Request update <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
