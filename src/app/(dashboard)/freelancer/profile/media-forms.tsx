"use client";

import { useActionState, useState } from "react";

import {
  saveIntroVideo,
  saveSocialLinks,
  uploadProfilePhoto,
} from "@/app/(dashboard)/freelancer/profile/actions";
import { Field, TextArea, TextInput } from "@/components/field";
import { FormFeedback, SubmitButton } from "@/components/form-feedback";
import type { FormState } from "@/lib/forms";
import {
  IMAGE_FRAMES,
  MAX_IMAGE_BYTES,
  MAX_SOCIAL_LINKS,
  type ImageFrame,
} from "@/lib/profile-media";

const INITIAL: FormState = { error: null };
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

/** A file input that shows the picked image before upload and warns early on size. */
export function ImagePicker({
  name,
  id,
  shape = "rounded",
}: Readonly<{
  name: string;
  id: string;
  shape?: "circle" | "rounded" | "wide";
}>) {
  const [preview, setPreview] = useState<string | null>(null);
  const [tooBig, setTooBig] = useState(false);

  return (
    <div className="flex items-center gap-4">
      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element -- local blob preview
        <img
          src={preview}
          alt=""
          className={
            shape === "circle"
              ? "size-16 rounded-full object-cover"
              : shape === "wide"
                ? "h-16 w-48 rounded-lg object-cover"
                : "h-16 w-24 rounded-lg object-cover"
          }
        />
      ) : null}
      <div className="flex flex-col gap-1">
        <input
          id={id}
          name={name}
          type="file"
          accept={IMAGE_ACCEPT}
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            if (preview) URL.revokeObjectURL(preview);
            setPreview(file ? URL.createObjectURL(file) : null);
            setTooBig(Boolean(file && file.size > MAX_IMAGE_BYTES));
          }}
          className="text-sm file:mr-3 file:rounded-lg file:border file:border-border file:bg-transparent file:px-3 file:py-1.5 file:text-sm file:font-medium"
        />
        {tooBig ? (
          <p className="text-xs text-red-600">Görsel en fazla 8 MB olabilir.</p>
        ) : null}
      </div>
    </div>
  );
}

export function PhotoForm({ kind }: Readonly<{ kind: "avatar" | "cover" }>) {
  const [state, action] = useActionState(uploadProfilePhoto, INITIAL);
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="kind" value={kind} />
      <ImagePicker
        name="photo"
        id={`photo-${kind}`}
        shape={kind === "cover" ? "wide" : "circle"}
      />
      <p className="text-xs text-muted-foreground">
        JPG, PNG veya WebP, en fazla 8 MB. Biz WebP&apos;ye çevirip küçültürüz.{" "}
        {kind === "cover"
          ? "Yatay (3:1) görsel en iyi görünür."
          : "Kare fotoğraf en iyi görünür."}
      </p>
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Yükleniyor...">
        {kind === "cover" ? "Kapağı yükle" : "Fotoğrafı yükle"}
      </SubmitButton>
    </form>
  );
}

export function IntroVideoForm({
  defaultValue,
}: Readonly<{ defaultValue: string }>) {
  const [state, action] = useActionState(saveIntroVideo, INITIAL);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <Field
        label="YouTube bağlantısı veya embed kodu"
        htmlFor="video"
        hint="Videoyu YouTube'a (liste dışı da olur) yükle, bağlantısını yapıştır. Boş bırakıp kaydedersen kaldırılır."
      >
        <TextInput
          id="video"
          name="video"
          defaultValue={defaultValue}
          placeholder="https://www.youtube.com/watch?v=..."
        />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Kaydediliyor...">
        Videoyu kaydet
      </SubmitButton>
    </form>
  );
}

/** How a reference image is shown on the profile. */
export function FramePicker({ name = "frame" }: Readonly<{ name?: string }>) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">Görünüm</legend>
      <div className="flex flex-wrap gap-4">
        {(Object.entries(IMAGE_FRAMES) as [ImageFrame, string][]).map(
          ([value, label]) => (
            <label
              key={value}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="radio"
                name={name}
                value={value}
                defaultChecked={value === "none"}
                className="accent-brand"
              />
              {label}
            </label>
          ),
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        Mobil uygulama ekran görüntüsü telefon çerçevesinde, web sitesi monitör
        çerçevesinde gösterilir.
      </p>
    </fieldset>
  );
}

export function SocialLinksForm({
  defaultValue,
}: Readonly<{ defaultValue: string }>) {
  const [state, action] = useActionState(saveSocialLinks, INITIAL);
  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <Field
        label="Bağlantılar"
        htmlFor="links"
        hint={`Her satıra bir bağlantı, en fazla ${MAX_SOCIAL_LINKS}. Behance, Dribbble, Instagram, LinkedIn, GitHub, YouTube gibi platformlar otomatik tanınır.`}
      >
        <TextArea
          id="links"
          name="links"
          rows={4}
          defaultValue={defaultValue}
          placeholder={
            "https://www.behance.net/kullaniciadi\nhttps://www.instagram.com/kullaniciadi"
          }
        />
      </Field>
      <FormFeedback state={state} />
      <SubmitButton className="self-start" pendingLabel="Kaydediliyor...">
        Bağlantıları kaydet
      </SubmitButton>
    </form>
  );
}
