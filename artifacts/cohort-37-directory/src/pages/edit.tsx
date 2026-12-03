import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "wouter";
import { Search, ChevronRight } from "lucide-react";
import { useRequestProfileUpdate } from "@workspace/api-client-react";
import { useDirectory } from "@/hooks/use-directory";
import { ProfileForm, toInput, type ProfileValues } from "@/components/profile-form";
import { PageHeader, SuccessPanel, ErrorNote, errorMessage } from "@/components/page-header";
import { AlumniAvatar } from "@/components/alumni-avatar";

export default function EditPage() {
  const params = useParams<{ id?: string }>();
  const id = params.id;
  const { data, isLoading, isError, refetch } = useDirectory();
  const update = useRequestProfileUpdate();
  const [q, setQ] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { document.title = "Request a profile update | Cohort 37 Alumni"; window.scrollTo(0, 0); }, [id, done]);
  useEffect(() => { setDone(null); setErr(null); }, [id]);

  const alumni = useMemo(() => data?.alumni ?? [], [data]);
  const person = id ? alumni.find((a) => a.id === id) : undefined;
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return alumni.filter((a) => !t || `${a.name} ${a.businessName} ${a.city}`.toLowerCase().includes(t));
  }, [alumni, q]);

  const submit = async (v: ProfileValues) => {
    if (!id) return;
    setErr(null);
    try {
      const res = await update.mutateAsync({ id, data: toInput(v) });
      setDone(res.message || "Your update request was received.");
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  const intro = "Edit the fields below and submit. A Cohort 37 volunteer reviews every request by hand before anything changes in the directory, so updates are not instant.";

  if (isLoading) {
    return <div className="mx-auto max-w-3xl px-5 py-14" aria-busy="true"><div className="h-8 w-1/2 animate-pulse rounded bg-muted" /><div className="mt-6 h-64 animate-pulse rounded-2xl bg-muted" /></div>;
  }
  if (isError && !data) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <PageHeader title="Request a profile update">The directory could not be loaded, so profiles cannot be selected right now.</PageHeader>
        <button onClick={() => refetch()} className="rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white" data-testid="button-retry">Try again</button>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <PageHeader title="Request a profile update">Find your listing to start. {intro}</PageHeader>
        <label className="relative block">
          <span className="sr-only">Find your profile</span>
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#3E6A9F]" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by your name or business" data-testid="input-find-profile"
            className="h-12 w-full rounded-full border-2 bg-card pl-12 pr-4 outline-none focus:border-[#7297C5]" />
        </label>
        <ul className="mt-6 divide-y overflow-hidden rounded-2xl border bg-card">
          {list.length === 0 ? (
            <li className="p-6 text-center text-sm text-muted-foreground">No matching profiles. Not listed yet? <Link href="/join" className="font-semibold text-[#3E6A9F] hover:underline" data-testid="link-edit-join">Join the directory</Link>.</li>
          ) : list.map((a) => (
            <li key={a.id}>
              <Link href={`/edit/${a.id}`} className="flex items-center gap-4 p-4 transition-colors hover:bg-secondary/60" data-testid={`link-select-${a.id}`}>
                <AlumniAvatar name={a.name} photoUrl={a.photoUrl} size={44} />
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{a.name}</span><span className="block truncate text-sm text-muted-foreground">{a.businessName}{a.city ? ` · ${a.city}` : ""}</span></span>
                <ChevronRight className="h-5 w-5 text-[#7297C5]" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-14">
        <PageHeader title="Profile not found">That profile is not in the current directory. It may have been removed or not yet approved.</PageHeader>
        <Link href="/edit" className="rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white" data-testid="link-choose-profile">Choose another profile</Link>
      </div>
    );
  }

  const defaults: ProfileValues = {
    name: person.name, businessName: person.businessName, description: person.description, email: person.email,
    phone: person.phone, city: person.city, needs: person.needs.slice(0, 9), support: person.support,
    photoUrl: person.photoUrl.startsWith("https://") ? person.photoUrl : "", removePhoto: false, consent: false, website: "",
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <PageHeader title={`Request an update for ${person.name}`}>{intro}</PageHeader>
      {done ? (
        <SuccessPanel title="Update request received" message={`${done} Your current profile stays as-is until the request is reviewed.`}>
          <Link href="/" className="rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white" data-testid="link-success-directory">Back to directory</Link>
        </SuccessPanel>
      ) : (
        <>
          {err && <ErrorNote message={err} />}
          <ProfileForm key={person.id} defaultValues={defaults} supportOptions={data?.supportOptions ?? []} submitLabel="Send update for review" pending={update.isPending} onSubmit={submit} />
        </>
      )}
    </div>
  );
}
