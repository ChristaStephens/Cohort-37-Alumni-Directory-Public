import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { Search, RefreshCw, AlertTriangle, UsersRound, X } from "lucide-react";
import type { Alumni } from "@workspace/api-client-react";
import { useDirectory, useRefreshNow } from "@/hooks/use-directory";
import { AlumniCard } from "@/components/alumni-card";
import { ProfileDialog } from "@/components/profile-dialog";
import { useToast } from "@/hooks/use-toast";

const selectCls = "h-11 rounded-xl border bg-card px-3 pr-8 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function DirectoryPage() {
  const { data, isLoading, isError, refetch, isFetching } = useDirectory();
  const refresh = useRefreshNow();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [need, setNeed] = useState("");
  const [open, setOpen] = useState<Alumni | null>(null);

  useEffect(() => { document.title = "Cohort 37 Alumni Directory | 10,000 Small Businesses graduates"; }, []);

  const alumni = useMemo(() => data?.alumni ?? [], [data]);
  const cities = useMemo(() => Array.from(new Set(alumni.map((a) => a.city).filter(Boolean))).sort(), [alumni]);
  const needs = useMemo(() => Array.from(new Set([...(data?.supportOptions ?? []), ...alumni.flatMap((a) => a.needs)])).sort(), [data, alumni]);
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    return alumni.filter((a) =>
      (!city || a.city === city) && (!need || a.needs.includes(need)) &&
      (!t || [a.name, a.businessName, a.description, a.support, a.city, ...a.needs].join(" ").toLowerCase().includes(t)));
  }, [alumni, q, city, need]);

  const doRefresh = async () => {
    try { await refresh.run(); toast({ title: "Directory refreshed", description: "Showing the latest approved profiles." }); }
    catch { toast({ title: "Refresh failed", description: "The directory could not be reached. Try again shortly.", variant: "destructive" }); }
  };

  const updated = data ? new Date(data.updatedAt) : null;
  const hasFilters = q || city || need;

  return (
    <>
      <section className="relative overflow-hidden bg-[#0B2545] text-[#EEF3FA]">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[48px] border-[#7297C5]/20" />
        <div aria-hidden className="absolute -right-4 bottom-[-140px] h-72 w-72 rounded-full bg-[#7297C5]/15" />
        <div className="relative mx-auto max-w-6xl px-5 pb-28 pt-14 sm:pt-20">
          <p className="rise text-xs font-semibold uppercase tracking-[0.22em] text-[#7297C5]">Goldman Sachs 10,000 Small Businesses graduates</p>
          <h1 className="rise mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] sm:text-6xl" style={{ animationDelay: "80ms" }}>
            Cohort 37 keeps <span className="text-[#7297C5]">building together.</span>
          </h1>
          <p className="rise mt-5 max-w-2xl text-lg text-[#C9D7EA]" style={{ animationDelay: "160ms" }}>
            Entrepreneurs growing businesses, creating jobs and supporting each other. Find a fellow graduate, see what they need, and offer what you know.
          </p>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <Link href="/join" className="rounded-full bg-[#7297C5] px-5 py-3 text-sm font-semibold text-[#0B2545] hover:bg-[#8eabd2]" data-testid="link-hero-join">Add your profile</Link>
            <a href="#directory" className="rounded-full border border-white/25 px-5 py-3 text-sm font-semibold hover:bg-white/10" data-testid="link-hero-browse">Browse alumni</a>
          </div>
        </div>
      </section>

      <section id="directory" className="relative mx-auto -mt-16 max-w-6xl px-5 pb-16">
        <div className="rounded-2xl border bg-card p-4 shadow-[0_24px_50px_-30px_rgba(11,37,69,.6)] sm:p-6">
          <label className="relative block">
            <span className="sr-only">Search alumni</span>
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#3E6A9F]" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, business, or keyword" data-testid="input-search"
              className="h-14 w-full rounded-full border-2 bg-background pl-12 pr-4 text-base outline-none transition focus:border-[#7297C5]" />
          </label>
          <div className="mt-4 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center">
            <select aria-label="Filter by city" value={city} onChange={(e) => setCity(e.target.value)} className={selectCls} data-testid="select-city">
              <option value="">All cities</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select aria-label="Filter by support need" value={need} onChange={(e) => setNeed(e.target.value)} className={selectCls} data-testid="select-need">
              <option value="">All support needs</option>
              {needs.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            {hasFilters && (
              <button onClick={() => { setQ(""); setCity(""); setNeed(""); }} className="flex items-center gap-1 text-sm font-semibold text-[#3E6A9F] hover:underline" data-testid="button-clear-filters">
                <X className="h-4 w-4" />Clear
              </button>
            )}
            <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite" data-testid="text-result-count">
              {data ? `${filtered.length} of ${alumni.length} alumni` : ""}
            </p>
          </div>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading alumni">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[380px] animate-pulse rounded-2xl border bg-card p-5">
                  <div className="flex gap-4"><div className="h-14 w-14 rounded-xl bg-muted" /><div className="flex-1 space-y-2"><div className="h-4 w-2/3 rounded bg-muted" /><div className="h-3 w-1/2 rounded bg-muted" /></div></div>
                  <div className="mt-8 space-y-2"><div className="h-3 rounded bg-muted" /><div className="h-3 rounded bg-muted" /><div className="h-3 w-4/5 rounded bg-muted" /></div>
                </div>
              ))}
            </div>
          ) : isError && !data ? (
            <div className="mx-auto max-w-lg rounded-2xl border bg-card p-8 text-center" role="alert" data-testid="status-error">
              <AlertTriangle className="mx-auto h-10 w-10 text-destructive" />
              <h2 className="mt-3 text-xl font-bold">The directory could not be loaded</h2>
              <p className="mt-2 text-sm text-muted-foreground">We could not reach the alumni list right now. Nothing is shown rather than out-of-date or made-up profiles.</p>
              <button onClick={() => refetch()} disabled={isFetching} className="mt-5 rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60" data-testid="button-retry">
                {isFetching ? "Trying..." : "Try again"}
              </button>
            </div>
          ) : alumni.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-dashed bg-card p-10 text-center" data-testid="status-empty">
              <UsersRound className="mx-auto h-10 w-10 text-[#7297C5]" />
              <h2 className="mt-3 text-2xl font-extrabold">The first page is yours to write</h2>
              <p className="mt-2 text-sm text-muted-foreground">No Cohort 37 profiles are listed yet. Add yours and it appears here right away, so classmates can find you, see where you could use a hand, and reach out.</p>
              <Link href="/join" className="mt-5 inline-block rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white" data-testid="link-empty-join">Add the first profile</Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-dashed bg-card p-10 text-center" data-testid="status-no-results">
              <Search className="mx-auto h-9 w-9 text-[#7297C5]" />
              <h2 className="mt-3 text-xl font-bold">No one matches those filters</h2>
              <p className="mt-2 text-sm text-muted-foreground">Try a broader keyword or a different city.</p>
              <button onClick={() => { setQ(""); setCity(""); setNeed(""); }} className="mt-5 rounded-full border px-5 py-2.5 text-sm font-semibold" data-testid="button-reset">Reset filters</button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((a, i) => <AlumniCard key={a.id} a={a} index={i} onOpen={setOpen} />)}
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-2 rounded-2xl bg-secondary/60 px-5 py-5 text-sm text-muted-foreground sm:flex-row sm:justify-center sm:gap-4">
          <span data-testid="text-updated">
            {updated && !isNaN(updated.getTime()) ? `Directory last updated ${updated.toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}` : "Directory not loaded yet"}
            {" "}· saved in this browser for up to one hour
          </span>
          <button onClick={doRefresh} disabled={refresh.isPending} data-testid="button-refresh"
            className="flex items-center gap-1.5 rounded-full border border-[#7297C5] bg-card px-4 py-1.5 font-semibold text-[#0B2545] hover:bg-[#E6EEF8] disabled:opacity-60">
            <RefreshCw className={`h-4 w-4 ${refresh.isPending ? "animate-spin motion-reduce:animate-none" : ""}`} />
            {refresh.isPending ? "Refreshing..." : "Refresh now"}
          </button>
        </div>

        <div className="mt-10 grid gap-6 rounded-2xl border bg-card p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div>
            <h2 className="text-2xl font-extrabold">Graduated with Cohort 37?</h2>
            <p className="mt-1 text-muted-foreground">Share what your business does, where you could use a hand, and how you can help others.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/join" className="rounded-full bg-[#0B2545] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163a66]" data-testid="link-cta-join">Join the directory</Link>
            <Link href="/edit" className="rounded-full border px-5 py-3 text-sm font-semibold hover:bg-secondary" data-testid="link-cta-edit">Update your profile</Link>
          </div>
        </div>
      </section>
      <ProfileDialog alumni={open} onClose={() => setOpen(null)} />
    </>
  );
}
