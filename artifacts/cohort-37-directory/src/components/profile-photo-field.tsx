import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import type { PhotoAttachment } from "@workspace/api-client-react";

const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
export function ProfilePhotoField({ photoUrl, onPhoto, onBusy, disabled }: {
  photoUrl: string;
  onPhoto: (photo: { photoUrl: string; photo?: PhotoAttachment; removePhoto: boolean }) => void;
  onBusy: (busy: boolean) => void;
  disabled?: boolean;
}) {
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const latest = useRef(0);

  async function choose(file?: File) {
    if (!file) return;
    const selection = ++latest.current;
    setError("");
    if (!allowedTypes.includes(file.type) || file.size > 5 * 1024 * 1024 || !file.size) {
      setError("Choose a JPG, PNG or WebP image no larger than 5 MB.");
      if (input.current) input.current.value = "";
      return;
    }
    setReading(true); onBusy(true);
    try {
      const url = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("The photo could not be read. Please choose it again."));
        reader.readAsDataURL(file);
      });
      await new Promise<void>((resolve, reject) => {
        const image = new Image();
        image.onload = () => image.naturalWidth * image.naturalHeight <= 20_000_000
          ? resolve() : reject(new Error("Choose an image smaller than 20 megapixels."));
        image.onerror = () => reject(new Error("This file could not be opened as an image. Try a different JPG, PNG or WebP."));
        image.src = url;
      });
      if (selection !== latest.current) return;
      onPhoto({
        photoUrl: url, removePhoto: false,
        photo: { filename: file.name.slice(0, 200), contentType: file.type as PhotoAttachment["contentType"], data: url.split(",")[1] },
      });
    } catch (e) {
      if (selection === latest.current) setError(e instanceof Error ? e.message : "The photo could not be read.");
    } finally {
      if (selection === latest.current) { setReading(false); onBusy(false); }
    }
  }

  return (
    <div className="space-y-2">
      <label htmlFor="profile-photo" className="text-sm font-medium">Profile photo</label>
      <div className="rounded-xl border bg-background p-3">
        {photoUrl ? <img src={photoUrl} alt="Profile photo preview" className="mb-3 h-24 w-24 rounded-xl object-cover" data-testid="image-photo-preview" /> :
          <ImagePlus aria-hidden className="mb-2 h-7 w-7 text-[#7297C5]" />}
        <input ref={input} id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={disabled || reading}
          onChange={e => choose(e.target.files?.[0])} data-testid="input-photo-file"
          aria-describedby="photo-help photo-status"
          className="block w-full text-xs file:mr-2 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:font-semibold" />
        {photoUrl && !reading && <button type="button" disabled={disabled} onClick={() => {
          ++latest.current; onPhoto({ photoUrl: "", removePhoto: true }); onBusy(false); setError("");
          if (input.current) input.current.value = "";
        }} className="mt-2 flex items-center gap-1 text-xs underline" data-testid="button-remove-photo"><X className="h-3 w-3" />Remove photo</button>}
      </div>
      <p id="photo-help" className="text-xs text-muted-foreground">Optional. Choose a JPG, PNG or WebP from your device, up to 5 MB and 20 megapixels. No sign-in needed.</p>
      <p id="photo-status" role="status" className="text-xs text-[#3E6A9F]">{reading ? "Preparing photo preview…" :
        photoUrl.startsWith("data:") ? "Photo selected. It will be attached to Airtable when you submit the form." : ""}</p>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
