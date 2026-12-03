import { useState } from "react";

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";
}

export function AlumniAvatar({ name, photoUrl, size = 64 }: { name: string; photoUrl?: string; size?: number }) {
  const [broken, setBroken] = useState(false);
  const show = photoUrl && photoUrl.startsWith("https://") && !broken;
  return (
    <div
      className="shrink-0 overflow-hidden rounded-xl bg-[#0B2545] text-[#EEF3FA] grid place-items-center font-display font-bold ring-2 ring-[#7297C5]/40"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {show ? (
        <img src={photoUrl} alt={`Photo of ${name}`} className="h-full w-full object-cover" loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <span aria-hidden>{initials(name)}</span>
      )}
    </div>
  );
}
