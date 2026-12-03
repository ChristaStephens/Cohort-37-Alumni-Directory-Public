import type { ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";

export function PageHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-8">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-semibold text-[#3E6A9F] hover:underline" data-testid="link-back">
        <ArrowLeft className="h-4 w-4" />Back to directory
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold text-[#0B2545] sm:text-4xl">{title}</h1>
      <div className="mt-3 max-w-2xl text-muted-foreground">{children}</div>
    </div>
  );
}

export function SuccessPanel({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  return (
    <div className="rise rounded-2xl border-2 border-[#7297C5] bg-card p-8 text-center" role="status" data-testid="status-success">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#0B2545] font-display text-xl font-bold text-[#7297C5]">37</div>
      <h2 className="mt-4 text-2xl font-extrabold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return <div role="alert" className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive" data-testid="status-submit-error">{message}</div>;
}

export function errorMessage(e: unknown): string {
  if (e && typeof e === "object") {
    const o = e as { data?: { error?: unknown; message?: unknown }; message?: unknown };
    const m = o.data?.error ?? o.data?.message ?? o.message;
    if (typeof m === "string" && m) return m;
  }
  return "Something went wrong sending your submission. Please try again.";
}
