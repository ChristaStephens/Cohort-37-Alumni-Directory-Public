import type { ReactNode } from "react";
import { Link } from "wouter";
import { Mail, Phone, MapPin } from "lucide-react";
import type { Alumni } from "@workspace/api-client-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AlumniAvatar } from "@/components/alumni-avatar";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h4 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#3E6A9F]">{title}</h4>
      {children}
    </section>
  );
}

export function ProfileDialog({ alumni, onClose }: { alumni: Alumni | null; onClose: () => void }) {
  return (
    <Dialog open={!!alumni} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl p-0 sm:max-w-xl" data-testid="dialog-profile">
        {alumni && (
          <>
            <div className="flex items-center gap-4 bg-[#0B2545] p-6 text-[#EEF3FA]">
              <AlumniAvatar name={alumni.name} photoUrl={alumni.photoUrl} size={72} />
              <div className="min-w-0">
                <DialogTitle className="text-2xl font-extrabold">{alumni.name}</DialogTitle>
                <DialogDescription className="text-[#9FBADD]">{alumni.businessName}</DialogDescription>
                <p className="mt-1 flex items-center gap-1 text-sm text-[#C9D7EA]"><MapPin className="h-3.5 w-3.5" />{alumni.city || "City not listed"}</p>
              </div>
            </div>
            <div className="space-y-6 p-6">
              <Section title="About my business"><p className="whitespace-pre-line text-sm leading-relaxed">{alumni.description}</p></Section>
              {alumni.needs.length > 0 && (
                <Section title="Support you need">
                  <div className="flex flex-wrap gap-1.5">{alumni.needs.map((n) => <span key={n} className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium">{n}</span>)}</div>
                </Section>
              )}
              <Section title="How they can help others"><p className="whitespace-pre-line text-sm leading-relaxed">{alumni.support || "Not shared yet."}</p></Section>
              <Section title="Contact">
                <div className="space-y-1.5 text-sm">
                  <a href={`mailto:${alumni.email}`} className="flex items-center gap-2 break-all text-[#3E6A9F] hover:underline" data-testid="link-profile-email"><Mail className="h-4 w-4" />{alumni.email}</a>
                  {alumni.phone && <a href={`tel:${alumni.phone.replace(/[^\d+]/g, "")}`} className="flex items-center gap-2 text-[#3E6A9F] hover:underline" data-testid="link-profile-phone"><Phone className="h-4 w-4" />{alumni.phone}</a>}
                </div>
              </Section>
              <a href={`mailto:${alumni.email}`} className="block rounded-xl bg-[#0B2545] py-3 text-center font-semibold text-white hover:bg-[#163a66]" data-testid="button-profile-email">
                Email {alumni.name.split(" ")[0]}
              </a>
              <p className="text-center text-xs text-muted-foreground">
                Is this you? <Link href={`/edit/${alumni.id}`} onClick={onClose} className="font-semibold text-[#3E6A9F] hover:underline" data-testid="link-profile-update">Request an update</Link>
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
