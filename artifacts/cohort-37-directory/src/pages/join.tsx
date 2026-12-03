import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useJoinDirectory } from "@workspace/api-client-react";
import { useDirectory, useForgetDirectory } from "@/hooks/use-directory";
import { ProfileForm, emptyProfile, toInput, type ProfileValues } from "@/components/profile-form";
import { PageHeader, SuccessPanel, ErrorNote, errorMessage } from "@/components/page-header";

export default function JoinPage() {
  const { data } = useDirectory();
  const join = useJoinDirectory();
  const forget = useForgetDirectory();
  const [done, setDone] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { document.title = "Join the directory | Cohort 37 Alumni"; window.scrollTo(0, 0); }, [done]);

  const submit = async (v: ProfileValues) => {
    setErr(null);
    try {
      const res = await join.mutateAsync({ data: toInput(v) });
      forget();
      setDone(res.message || "Your profile was submitted.");
    } catch (e) {
      setErr(errorMessage(e));
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
      <PageHeader title="Join the Cohort 37 directory">
        For graduates of Goldman Sachs 10,000 Small Businesses Cohort 37. Your profile helps classmates find you, understand your business, and know how to help.
      </PageHeader>
      {done ? (
        <SuccessPanel title="Thank you for joining" message={done}>
          <Link href="/" className="rounded-full bg-[#0B2545] px-5 py-2.5 text-sm font-semibold text-white" data-testid="link-success-directory">Back to directory</Link>
        </SuccessPanel>
      ) : (
        <>
          {err && <ErrorNote message={err} />}
          <ProfileForm defaultValues={emptyProfile} supportOptions={data?.supportOptions ?? []} submitLabel="Add my profile" pending={join.isPending} onSubmit={submit} />
        </>
      )}
    </div>
  );
}
