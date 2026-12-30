"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { errorMessage, t } from "@/lib/strings";
import type { FeedbackKind } from "@/types/api";

const MAX = t.feedback.max;

function useSend(kind: FeedbackKind) {
  const pathname = usePathname();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function send(message: string, contact?: string) {
    setBusy(true);
    try {
      await browserApi.sendFeedback({ kind, message, contact, page: pathname });
      track("feedback", { kind });
      setSent(true);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  return { busy, sent, setSent, send };
}

function Card({
  id,
  title,
  sub,
  children,
}: {
  id?: string;
  title: string;
  sub: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      className="hb-card"
      id={id}
      aria-labelledby={id ? `${id}-h` : undefined}
    >
      <div className="hb-card__head">
        <h2 id={id ? `${id}-h` : undefined}>{title}</h2>
        <p>{sub}</p>
      </div>
      {children}
    </section>
  );
}

function Done({ text, onAgain }: { text: string; onAgain?: () => void }) {
  return (
    <div className="hb-card__done" role="status">
      <Icon name="check" />
      <div>
        <p>{text}</p>
        {onAgain && (
          <Button variant="ghost" size="sm" onClick={onAgain}>
            {t.feedback.sendMore}
          </Button>
        )}
      </div>
    </div>
  );
}

/** The one feedback question, on Home and Contact. Guests can send it too. */
export function FeedbackCard({ id }: { id?: string }) {
  const { busy, sent, setSent, send } = useSend("idea");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return setError(t.feedback.errEmpty);
    setError(null);
    await send(text);
    setMessage("");
  }

  return (
    <Card id={id} title={t.feedback.title} sub={t.feedback.sub}>
      {sent ? (
        <Done text={t.feedback.done} onAgain={() => setSent(false)} />
      ) : (
        <form onSubmit={submit} noValidate>
          <Field label={t.feedback.label} error={error}>
            {({ id: fid, describedBy, invalid }) => (
              <Textarea
                id={fid}
                value={message}
                maxLength={MAX}
                placeholder={t.feedback.placeholder}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setError(null);
                }}
              />
            )}
          </Field>
          <div className="hb-card__actions">
            <div className="hb-hint">
              <span>{t.feedback.noLogin}</span>
              <span>{`${message.length.toLocaleString("en-US")}/${MAX.toLocaleString("en-US")}`}</span>
            </div>
            <Button type="submit" variant="primary" loading={busy}>
              {t.feedback.send}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}

/** Developers asking to change or remove a listing someone else added. */
export function ListingRequestCard({
  id,
  prefill = "",
}: {
  id?: string;
  prefill?: string;
}) {
  const { busy, sent, send } = useSend("listing");
  const [message, setMessage] = useState(prefill);
  const [contact, setContact] = useState("");
  const [errors, setErrors] = useState<{ message?: string; contact?: string }>(
    {},
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    const text = message.trim();
    const next = {
      message: !text
        ? t.feedback.errEmpty
        : text === prefill.trim()
          ? t.developers.errChange
          : undefined,
      contact: contact.trim() ? undefined : t.developers.errContact,
    };
    setErrors(next);
    if (next.message || next.contact) return;
    await send(text, contact.trim());
  }

  return (
    <Card
      id={id}
      title={t.developers.formTitle}
      sub={
        <>
          {t.developers.formSub} <Link href="/games/mine">{t.nav.myGames}</Link>
        </>
      }
    >
      {sent ? (
        <Done text={t.developers.done} />
      ) : (
        <form onSubmit={submit} noValidate>
          <Field label={t.developers.message} error={errors.message}>
            {({ id: fid, describedBy, invalid }) => (
              <Textarea
                id={fid}
                value={message}
                maxLength={MAX}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setErrors((x) => ({ ...x, message: undefined }));
                }}
              />
            )}
          </Field>
          <Field label={t.developers.contact} error={errors.contact}>
            {({ id: fid, describedBy, invalid }) => (
              <Input
                id={fid}
                value={contact}
                maxLength={200}
                placeholder={t.developers.contactPlaceholder}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                onChange={(e) => {
                  setContact(e.target.value);
                  setErrors((x) => ({ ...x, contact: undefined }));
                }}
              />
            )}
          </Field>
          <div className="hb-card__actions">
            <Button type="submit" variant="primary" loading={busy}>
              {t.feedback.send}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
