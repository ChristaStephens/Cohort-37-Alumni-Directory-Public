import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { AlumniInput } from "@workspace/api-client-react";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ProfilePhotoField } from "@/components/profile-photo-field";

const schema = z.object({
  name: z.string().trim().min(1, "Your name is required").max(160),
  businessName: z.string().trim().min(1, "Business name is required").max(200),
  description: z.string().trim().min(1, "Tell fellow alumni what your business does").max(3000),
  email: z.string().trim().email("Enter a valid email").max(254),
  phone: z.string().trim().max(50),
  city: z.string().trim().min(1, "City is required").max(160),
  needs: z.array(z.string().max(80)).max(9, "Choose up to 9"),
  support: z.string().trim().max(3000),
  photoUrl: z.string(),
  photo: z.object({
    filename: z.string().min(1).max(200),
    contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
    data: z.string().min(4).max(6990508),
  }).optional(),
  removePhoto: z.boolean(),
  consent: z.boolean().refine((v) => v, "Consent is required to list contact details publicly"),
  website: z.string().max(0),
});
export type ProfileValues = z.infer<typeof schema>;

export const emptyProfile: ProfileValues = {
  name: "", businessName: "", description: "", email: "", phone: "", city: "",
  needs: [], support: "", photoUrl: "", removePhoto: false, consent: false, website: "",
};

export function toInput(v: ProfileValues): AlumniInput {
  return {
    name: v.name, businessName: v.businessName, description: v.description, email: v.email,
    phone: v.phone || undefined, city: v.city, needs: v.needs, support: v.support,
    photo: v.photo, removePhoto: v.removePhoto, consent: v.consent, website: v.website,
  };
}

function Group({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-2xl border bg-card p-5 sm:p-7 shadow-[0_10px_30px_-22px_rgba(11,37,69,.5)]">
      <legend className="sr-only">{title}</legend>
      <div className="mb-5 flex items-baseline gap-3 border-b pb-3">
        <span className="font-display text-sm font-bold text-[#7297C5]">{n}</span>
        <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#0B2545]">{title}</h2>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function ProfileForm({
  defaultValues, supportOptions, submitLabel, pending, onSubmit,
}: {
  defaultValues: ProfileValues;
  supportOptions: string[];
  submitLabel: string;
  pending: boolean;
  onSubmit: (v: ProfileValues) => void;
}) {
  const form = useForm<ProfileValues>({ resolver: zodResolver(schema), defaultValues });
  const [photoPending, setPhotoPending] = useState(false);
  const options = Array.from(new Set([...supportOptions, ...defaultValues.needs]));
  const field = (name: "name" | "businessName" | "email" | "phone" | "city", label: string, opts: { type?: string; req?: boolean; desc?: string; ph?: string } = {}) => (
    <FormField control={form.control} name={name} render={({ field: f }) => (
      <FormItem>
        <FormLabel>{label}{opts.req && <span className="text-destructive"> *</span>}</FormLabel>
        <FormControl><Input type={opts.type ?? "text"} placeholder={opts.ph} {...f} data-testid={`input-${name}`} className="h-11 bg-background" /></FormControl>
        {opts.desc && <FormDescription>{opts.desc}</FormDescription>}
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(v => { if (!photoPending && !pending) onSubmit(v); })} className="space-y-6" noValidate>
        <Group n="01" title="You and your business">
          {field("name", "Your name", { req: true })}
          {field("businessName", "Business name", { req: true })}
          {field("city", "City", { req: true })}
          <ProfilePhotoField photoUrl={form.watch("photoUrl")} onBusy={setPhotoPending} disabled={pending} onPhoto={photo => {
            form.setValue("photoUrl", photo.photoUrl);
            form.setValue("photo", photo.photo);
            form.setValue("removePhoto", photo.removePhoto);
          }} />
          <FormField control={form.control} name="description" render={({ field: f }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>What your business does<span className="text-destructive"> *</span></FormLabel>
              <FormControl><Textarea rows={4} {...f} data-testid="input-description" className="bg-background" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </Group>

        <Group n="02" title="Public contact details">
          {field("email", "Email", { type: "email", req: true })}
          {field("phone", "Phone", { type: "tel", desc: "Optional." })}
        </Group>

        <Group n="03" title="Support">
          <FormField control={form.control} name="needs" render={({ field: f }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Where could fellow alumni help you?</FormLabel>
              <FormDescription>Choose up to 9.</FormDescription>
              {options.length === 0 ? (
                <p className="text-sm text-muted-foreground">Support categories could not be loaded right now. You can still describe your needs below.</p>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Support needs">
                  {options.map((o) => {
                    const on = f.value.includes(o);
                    return (
                      <button type="button" key={o} aria-pressed={on} data-testid={`toggle-need-${o}`}
                        onClick={() => f.onChange(on ? f.value.filter((x) => x !== o) : [...f.value, o])}
                        className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? "border-[#0B2545] bg-[#0B2545] text-white" : "bg-background hover:border-[#7297C5]"}`}>
                        {o}
                      </button>
                    );
                  })}
                </div>
              )}
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="support" render={({ field: f }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>How you can help other alumni</FormLabel>
              <FormControl><Textarea rows={4} placeholder="Introductions, expertise, services, lessons learned..." {...f} data-testid="input-support" className="bg-background" /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
        </Group>

        <FormField control={form.control} name="website" render={({ field: f }) => (
          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Leave this empty<input tabIndex={-1} autoComplete="off" {...f} /></label>
          </div>
        )} />

        <FormField control={form.control} name="consent" render={({ field: f }) => (
          <FormItem className="rounded-2xl border-2 border-[#7297C5] bg-[#E6EEF8] p-5">
            <div className="flex items-start gap-3">
              <FormControl><Checkbox checked={f.value} onCheckedChange={(c) => f.onChange(c === true)} data-testid="checkbox-consent" className="mt-0.5" /></FormControl>
              <div className="space-y-1">
                <FormLabel className="text-sm font-semibold leading-snug text-[#0B2545]">
                  I consent to my name, business, city, email, phone, photo and support details being shown publicly on this directory.
                </FormLabel>
                <FormDescription>Anyone visiting the site will be able to see and use these contact details.</FormDescription>
                <FormMessage />
              </div>
            </div>
          </FormItem>
        )} />

        <button type="submit" disabled={pending || photoPending} data-testid="button-submit"
          className="w-full rounded-xl bg-[#0B2545] py-3.5 text-base font-semibold text-white transition hover:bg-[#163a66] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          {pending ? "Sending..." : submitLabel}
        </button>
      </form>
    </Form>
  );
}
