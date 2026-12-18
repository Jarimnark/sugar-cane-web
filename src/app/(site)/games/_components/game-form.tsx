"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { RichText } from "@/components/ui/rich-text";
import { Field, Input } from "@/components/ui/field";
import { GameCardPreview } from "@/components/ui/game-card";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/section";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics";
import { ApiError, browserApi } from "@/lib/api";
import {
  isPublished,
  MAX_DESCRIPTION_CHARS,
  MAX_NAME_CHARS,
  MAX_PITCH_CHARS,
} from "@/lib/catalog";
import { editGameHref, gameHref } from "@/lib/routes";
import { errorMessage, t } from "@/lib/strings";
import type { MasterOption, MyGame } from "@/types/api";
import { CategoryCard } from "./category-card";
import { FormCard } from "./form-card";
import {
  apiFieldKey,
  checkDone,
  PUBLISH_CHECKS,
  toPayload,
  toValues,
  validate,
  type Errors,
  type FormValues,
} from "./form-state";
import { MediaCard } from "./media-card";
import { useLeaveGuard } from "./use-leave-guard";

interface GameFormProps {
  options: MasterOption;
  /** The owner's game when editing. */
  game?: MyGame;
  /** Description as plain text (stored HTML or legacy blocks converted on the server). */
  description?: string;
  /** Shown as "by" on the preview tile. */
  devName: string;
}

type Busy = "draft" | "publish" | "unpublish" | "delete" | null;

/** Add game and Edit: four cards, a side checklist with Publish and Save draft, a live tile (design system: Add game and Edit). */
export function GameForm({
  options,
  game: initialGame,
  description = "",
  devName,
}: GameFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [game, setGame] = useState(initialGame);
  const [values, setValues] = useState<FormValues>(() =>
    toValues(initialGame, description),
  );
  const [saved, setSaved] = useState(values);
  const [errors, setErrors] = useState<Errors>({});
  const [descChars, setDescChars] = useState(0);
  const [busy, setBusy] = useState<Busy>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const scrollToError = useRef(false);

  const dirty = useMemo(
    () => JSON.stringify(values) !== JSON.stringify(saved),
    [values, saved],
  );
  const leave = useLeaveGuard(dirty && busy === null);
  const published = game ? isPublished(game) : false;
  const done = checkDone(values);
  const doneCount = PUBLISH_CHECKS.filter((k) => done[k]).length;

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
    // Fixing a field clears its error; the rest stay marked until the next Publish.
    const clears: Partial<Record<keyof FormValues, (keyof Errors)[]>> = {
      name: ["name"],
      pitch: ["pitch"],
      banner: ["banner"],
      video: ["video"],
      linkWeb: ["link", "link_web"],
      linkAndroid: ["link", "link_android"],
      linkIos: ["link", "link_ios"],
      genreIds: ["genre"],
      platformIds: ["platform"],
      playStyleIds: ["play_style"],
    };
    const keys = clears[key];
    if (keys)
      setErrors((e) =>
        Object.fromEntries(
          Object.entries(e).filter(([k]) => !keys.includes(k as keyof Errors)),
        ),
      );
  }

  useEffect(() => {
    if (!scrollToError.current) return;
    scrollToError.current = false;
    const first = document.querySelector<HTMLElement>(
      ".hb-formpage__main [data-field-error], .hb-formpage__main .hb-field.is-error",
    );
    if (!first) return;
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    (
      first.querySelector<HTMLElement>("[contenteditable='true']") ??
      first.querySelector<HTMLElement>("input, textarea, button")
    )?.focus({ preventScroll: true });
  }, [errors]);

  function showErrors(next: Errors) {
    scrollToError.current = true;
    setErrors(next);
    const n = Object.keys(next).length;
    if (n > 0) toast(t.gameForm.err.missing(n), { type: "error" });
  }

  async function submit(publish: boolean) {
    const found = validate(values, publish);
    if (Object.keys(found).length) return showErrors(found);
    setErrors({});
    setBusy(publish ? "publish" : "draft");
    try {
      const next = await browserApi.saveMyGame(
        toPayload(values, game),
        publish,
      );
      setSaved(values);
      if (publish) {
        if (!published) track("publish");
        toast(published ? t.gameForm.saved : t.toast.published);
        router.push(gameHref(next));
        return;
      }
      setGame((g) => ({
        ...(g ?? next),
        ...next,
        genres: g?.genres,
        platforms: g?.platforms,
        play_styles: g?.play_styles,
      }));
      toast(t.toast.draftSaved);
      if (!game) router.replace(editGameHref(next.id));
      setBusy(null);
    } catch (err) {
      setBusy(null);
      if (err instanceof ApiError && err.fields.length) {
        const marked: Errors = {};
        for (const f of err.fields) {
          const key = apiFieldKey(f);
          if (key)
            marked[key] =
              key in t.gameForm.err
                ? (t.gameForm.err[key as keyof typeof t.gameForm.err] as string)
                : t.gameForm.err.invalid;
        }
        if (Object.keys(marked).length) return showErrors(marked);
      }
      toast(errorMessage(err), { type: "error" });
    }
  }

  async function unpublish() {
    if (!game) return;
    setBusy("unpublish");
    try {
      const next = await browserApi.unpublishMyGame(game.id);
      setGame((g) => (g ? { ...g, status: next.status } : g));
      toast(t.toast.unpublished);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    if (!game) return;
    setBusy("delete");
    try {
      await browserApi.deleteMyGame(game.id);
      toast(t.toast.deleted(game.name));
      router.replace("/games/mine");
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
      setBusy(null);
      setConfirmDelete(false);
    }
  }

  const publishLabel = published ? t.gameForm.save : t.action.publish;
  const buttons = (
    <>
      <Button
        variant="play"
        block
        onClick={() => submit(true)}
        loading={busy === "publish"}
        disabled={busy !== null && busy !== "publish"}
      >
        {publishLabel}
      </Button>
      {!published && (
        <Button
          variant="secondary"
          block
          onClick={() => submit(false)}
          loading={busy === "draft"}
          disabled={busy !== null && busy !== "draft"}
        >
          {t.action.saveDraft}
        </Button>
      )}
    </>
  );

  const field = (
    key: "name" | "pitch",
    label: string,
    max: number,
    extra: { placeholder?: string; hint?: string } = {},
  ) => (
    <Field
      label={label}
      required
      error={errors[key]}
      hint={extra.hint}
      counter={`${values[key].length}/${max}`}
    >
      {({ id, describedBy, invalid }) => (
        <Input
          id={id}
          data-key={key}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          value={values[key]}
          maxLength={max}
          placeholder={extra.placeholder}
          onChange={(e) => set(key, e.target.value)}
        />
      )}
    </Field>
  );

  const link = (
    key: "linkWeb" | "linkAndroid" | "linkIos",
    errKey: "link_web" | "link_android" | "link_ios",
    label: string,
    placeholder: string,
  ) => (
    <Field
      label={label}
      error={
        errors[errKey] ??
        (errors.link && key === "linkWeb" ? errors.link : undefined)
      }
    >
      {({ id, describedBy, invalid }) => (
        <Input
          id={id}
          data-key={errKey}
          type="url"
          inputMode="url"
          aria-describedby={describedBy}
          aria-invalid={invalid || Boolean(errors.link)}
          placeholder={placeholder}
          value={values[key]}
          onChange={(e) => set(key, e.target.value)}
        />
      )}
    </Field>
  );

  return (
    <>
      <PageHead
        title={game ? values.name.trim() || game.name : t.gameForm.addTitle}
        sub={
          !game
            ? t.gameForm.addSub
            : published
              ? t.gameForm.editSub
              : t.gameForm.editDraftSub
        }
      />
      <div className="hb-formpage">
        <div className="hb-formpage__main">
          <FormCard title={t.gameForm.info}>
            {field("name", t.gameForm.name, MAX_NAME_CHARS)}
            {field("pitch", t.gameForm.pitch, MAX_PITCH_CHARS, {
              placeholder: t.gameForm.pitchPlaceholder,
              hint: t.gameForm.pitchHint,
            })}
            <Field
              label={t.gameForm.description}
              optional
              hint={t.editor.hint}
              error={errors.description}
              counter={`${descChars.toLocaleString("th-TH")}/${MAX_DESCRIPTION_CHARS.toLocaleString("th-TH")}`}
            >
              {({ labelId, describedBy, invalid }) => (
                <RichText
                  value={values.description}
                  labelId={labelId}
                  describedBy={describedBy}
                  invalid={invalid}
                  maxChars={MAX_DESCRIPTION_CHARS}
                  placeholder={t.gameForm.descriptionPlaceholder}
                  onChange={(html) => set("description", html)}
                  onChars={setDescChars}
                />
              )}
            </Field>
          </FormCard>

          <MediaCard values={values} errors={errors} set={set} />

          <FormCard title={t.gameForm.links} sub={t.gameForm.linksSub}>
            <div className="hb-row2">
              {link("linkWeb", "link_web", "Web", "https://")}
              {link(
                "linkAndroid",
                "link_android",
                "Android",
                "https://play.google.com/…",
              )}
            </div>
            {link("linkIos", "link_ios", "iOS", "https://apps.apple.com/…")}
          </FormCard>

          <CategoryCard
            options={options}
            values={values}
            errors={errors}
            set={set}
          />
        </div>

        <aside className="hb-formpage__aside">
          <section className="hb-card">
            <div className="hb-card__head">
              <h2>{t.form.beforePublish}</h2>
              <p>{t.gameForm.progress(doneCount, PUBLISH_CHECKS.length)}</p>
            </div>
            <div
              className="hb-progress"
              role="progressbar"
              aria-label={t.form.beforePublish}
              aria-valuemin={0}
              aria-valuemax={PUBLISH_CHECKS.length}
              aria-valuenow={doneCount}
            >
              <span
                style={{
                  width: `${(doneCount / PUBLISH_CHECKS.length) * 100}%`,
                }}
              />
            </div>
            <ul className="hb-checklist">
              {PUBLISH_CHECKS.map((k) => (
                <li key={k} className={done[k] ? "done" : undefined}>
                  {t.gameForm.check[k]}
                </li>
              ))}
            </ul>
            <div className="hb-formpage__btns">{buttons}</div>
          </section>
          <div>
            <p className="hb-formpage__cap">{t.gameForm.previewCap}</p>
            <div className="hb-formpage__preview">
              <GameCardPreview
                game={{
                  name: values.name.trim() || t.gameForm.name,
                  dev: game?.dev || devName,
                  banner: values.banner || undefined,
                  like_count: game?.like_count ?? 0,
                }}
              />
            </div>
          </div>
          {game && (
            <div className="hb-formpage__more">
              {published && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={unpublish}
                  loading={busy === "unpublish"}
                  disabled={busy !== null}
                >
                  <Icon name="eye-off" />
                  {t.gameForm.unpublishGame}
                </Button>
              )}
              <Button
                variant="danger-ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                disabled={busy !== null}
              >
                <Icon name="trash" />
                {t.gameForm.deleteGame}
              </Button>
            </div>
          )}
        </aside>
      </div>

      <div className="hb-actionbar hb-actionbar--split">
        {!published && (
          <Button
            variant="secondary"
            onClick={() => submit(false)}
            loading={busy === "draft"}
            disabled={busy !== null && busy !== "draft"}
          >
            {t.action.saveDraft}
          </Button>
        )}
        <Button
          variant="play"
          onClick={() => submit(true)}
          loading={busy === "publish"}
          disabled={busy !== null && busy !== "publish"}
        >
          {publishLabel}
        </Button>
      </div>

      {game && (
        <Dialog
          open={confirmDelete}
          onClose={() => setConfirmDelete(false)}
          title={t.myGames.deleteTitle(game.name)}
          confirmLabel={t.action.delete}
          onConfirm={remove}
          busy={busy === "delete"}
        >
          {t.myGames.deleteBody}
        </Dialog>
      )}
      <Dialog
        open={leave.pendingHref !== null}
        onClose={leave.cancel}
        title={t.gameForm.leaveTitle}
        confirmLabel={t.gameForm.leave}
        onConfirm={() => {
          const href = leave.pendingHref;
          setSaved(values);
          leave.cancel();
          if (href) router.push(href);
        }}
      >
        {t.gameForm.leaveBody}
      </Dialog>
    </>
  );
}
