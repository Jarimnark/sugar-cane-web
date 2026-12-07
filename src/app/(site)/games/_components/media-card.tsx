"use client";

import { useRef, useState, type DragEvent } from "react";
import { Art } from "@/components/ui/art";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { browserApi } from "@/lib/api";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_SCREENSHOTS } from "@/lib/catalog";
import { errorMessage, t } from "@/lib/strings";
import type { Errors, FormValues } from "./form-state";
import { FormCard } from "./form-card";

interface MediaCardProps {
  values: Pick<FormValues, "name" | "banner" | "screenshots" | "video">;
  errors: Errors;
  set: <K extends "banner" | "screenshots" | "video">(key: K, value: FormValues[K]) => void;
}

function fileProblem(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) return t.gameForm.err.fileType;
  if (file.size > MAX_IMAGE_BYTES) return t.gameForm.err.fileSize;
  return null;
}

export function MediaCard({ values, errors, set }: MediaCardProps) {
  const toast = useToast();
  const bannerInput = useRef<HTMLInputElement>(null);
  const shotInput = useRef<HTMLInputElement>(null);
  const [bannerBusy, setBannerBusy] = useState(false);
  const [shotBusy, setShotBusy] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);
  const [shotError, setShotError] = useState<string | null>(null);

  async function uploadBanner(file: File | undefined) {
    if (!file) return;
    const problem = fileProblem(file);
    setBannerError(problem);
    if (problem) return;
    setBannerBusy(true);
    try {
      set("banner", (await browserApi.uploadMedia(file, "banner")).url);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBannerBusy(false);
    }
  }

  async function uploadShots(files: FileList | null) {
    if (!files?.length) return;
    setShotError(null);
    let shots = values.screenshots;
    setShotBusy(true);
    try {
      for (const file of Array.from(files).slice(0, MAX_SCREENSHOTS - shots.length)) {
        const problem = fileProblem(file);
        if (problem) {
          setShotError(problem);
          continue;
        }
        const { url } = await browserApi.uploadMedia(file, "screenshot");
        shots = [...shots, url];
        set("screenshots", shots);
      }
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setShotBusy(false);
      if (shotInput.current) shotInput.current.value = "";
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    void uploadBanner(e.dataTransfer.files[0]);
  };

  return (
    <FormCard title={t.gameForm.media} sub={t.gameForm.mediaSub}>
      <Field label={t.gameForm.banner} required error={errors.banner ?? bannerError} hint={values.banner ? undefined : t.gameForm.dropHint}>
        {({ id, describedBy }) =>
          values.banner ? (
            <div className="hb-upload-filled" data-key="banner">
              <Art src={values.banner} name={values.name} />
              <div className="bar">
                <Button variant="secondary" size="sm" onClick={() => bannerInput.current?.click()} loading={bannerBusy} id={id}>
                  {t.action.replace}
                </Button>
                <button type="button" className="hb-icon-btn hb-icon-btn--outline" aria-label={t.gameForm.removeBanner} onClick={() => set("banner", "")}>
                  <Icon name="trash" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              id={id}
              data-key="banner"
              className="hb-drop"
              aria-describedby={describedBy}
              aria-busy={bannerBusy}
              disabled={bannerBusy}
              onClick={() => bannerInput.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
            >
              <Icon name="image" />
              <b>{bannerBusy ? t.gameForm.uploading : t.gameForm.drop}</b>
            </button>
          )
        }
      </Field>
      <input ref={bannerInput} type="file" accept={ALLOWED_IMAGE_TYPES.join(",")} hidden onChange={(e) => uploadBanner(e.target.files?.[0])} />

      <div className={`hb-field${shotError ? " is-error" : ""}`}>
        <span className="hb-label">
          <span>{t.gameForm.screenshot}</span>
          <span className="opt">{t.gameForm.screenshotMax}</span>
        </span>
        <div className="hb-thumbs">
          {values.screenshots.map((url, i) => (
            <div key={url}>
              <Art src={url} name={values.name} />
              <button
                type="button"
                className="rm"
                aria-label={t.gameForm.removeScreenshot(i + 1)}
                onClick={() => set("screenshots", values.screenshots.filter((s) => s !== url))}
              >
                <Icon name="x" />
              </button>
            </div>
          ))}
          {values.screenshots.length < MAX_SCREENSHOTS && (
            <button
              type="button"
              className="add"
              aria-label={shotBusy ? t.gameForm.uploading : t.gameForm.addScreenshot}
              aria-busy={shotBusy}
              disabled={shotBusy}
              onClick={() => shotInput.current?.click()}
            >
              <Icon name="plus" />
            </button>
          )}
        </div>
        <div className="hb-error" role={shotError ? "alert" : undefined}>
          <Icon name="alert" />
          {shotError}
        </div>
      </div>
      <input ref={shotInput} type="file" multiple accept={ALLOWED_IMAGE_TYPES.join(",")} hidden onChange={(e) => uploadShots(e.target.files)} />

      <Field label={t.gameForm.video} optional error={errors.video}>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            data-key="video"
            type="url"
            inputMode="url"
            aria-describedby={describedBy}
            aria-invalid={invalid}
            placeholder="https://youtube.com/…"
            value={values.video}
            onChange={(e) => set("video", e.target.value)}
          />
        )}
      </Field>
    </FormCard>
  );
}
