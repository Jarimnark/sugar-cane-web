"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { browserApi } from "@/lib/api";
import { errorMessage, t } from "@/lib/strings";

interface FirstTimeFormProps {
  /** Prefilled from the Login provider; the user can keep it or change it. */
  name: string;
  photo?: string | null;
  next: string;
}

export function FirstTimeForm({ name: initialName, photo, next }: FirstTimeFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(initialName);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const done = () => {
    router.replace(next);
    router.refresh();
  };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) return setError(t.firstTime.nameTooShort);
    setError(null);
    setBusy(true);
    try {
      await browserApi.createProfile({ display_name: trimmed });
      toast(t.toast.profileSaved);
      done();
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
      setBusy(false);
    }
  }

  return (
    <form className="hb-card hb-firsttime" onSubmit={save} noValidate>
      <Avatar src={photo} name={name} size="lg" />
      <Field label={t.firstTime.nameLabel} error={error} counter={`${name.length}/100`}>
        {({ id, describedBy, invalid }) => (
          <Input
            id={id}
            aria-describedby={describedBy}
            aria-invalid={invalid}
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            autoComplete="nickname"
            autoFocus
          />
        )}
      </Field>
      <div className="hb-firsttime__actions">
        <Button type="submit" variant="primary" loading={busy} block>
          {t.action.save}
        </Button>
        <Button variant="ghost" onClick={done} disabled={busy} block>
          {t.action.skip}
        </Button>
      </div>
    </form>
  );
}
