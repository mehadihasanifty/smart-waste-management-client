"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { prepareProfileImage } from "@/lib/profile-image";

export function ProfileImagePicker({ image, onChange, disabled = false }: { image: string; onChange: (value: string) => void; disabled?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPreparing, setIsPreparing] = useState(false);

  async function chooseImage(file?: File) {
    if (!file) return;
    setIsPreparing(true);
    try { onChange(await prepareProfileImage(file, 20)); }
    catch (cause) { toast.error(cause instanceof Error ? cause.message : "This photo could not be prepared."); if (inputRef.current) inputRef.current.value = ""; }
    finally { setIsPreparing(false); }
  }

  return <div className="profile-image-picker">
    <span className="profile-image-preview">{image ? <Image src={image} alt="Profile photo" width={84} height={84} unoptimized /> : <UserRound size={28} aria-hidden="true" />}</span>
    <div><strong>Profile photo</strong><p>Choose a clear photo for your account.</p><input ref={inputRef} className="profile-image-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose profile photo" disabled={disabled || isPreparing} onChange={(event) => { void chooseImage(event.target.files?.[0]); }} /><button className="profile-image-button" type="button" disabled={disabled || isPreparing} onClick={() => inputRef.current?.click()}><ImagePlus size={15} aria-hidden="true" />{isPreparing ? "Preparing…" : image ? "Change photo" : "Upload photo"}</button>{image && <button type="button" className="profile-image-remove" disabled={disabled} onClick={() => { onChange(""); if (inputRef.current) inputRef.current.value = ""; }}>Remove</button>}</div>
  </div>;
}
