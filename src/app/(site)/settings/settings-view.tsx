"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { PROVIDER_NAME, ProviderLogo } from "@/components/brand/provider-logo";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/section";
import { Alert } from "@/components/ui/states";
import { Segmented } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { browserApi } from "@/lib/api";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES, MIN_NAME_CHARS } from "@/lib/catalog";
import { errorMessage, t } from "@/lib/strings";
import { useTheme, type ThemeChoice } from "@/lib/theme";
import type { ConnectionStatus, OAuthProvider, User } from "@/types/api";

const PROVIDER_ORDER: OAuthProvider[] = ["google", "facebook", "discord"];

const SECTIONS = ["profile", "login", "theme", "account"] as const;
type Section = (typeof SECTIONS)[number];

interface SettingsViewProps {
  user: User;
  connections: ConnectionStatus[];
  /** Providers the server can log in with (GET /auth/providers). */
  providers: OAuthProvider[];
  deviceCount: number;
  publishedCount: number;
  /** Set after a successful Connect (the OAuth flow comes back with ?connected=). */
  connected?: string;
  error?: string | null;
}

/** Cards in one column with a side nav on desktop; each card saves on its own (design system: Settings). */
export function SettingsView({ user, connections, providers, deviceCount, publishedCount, connected, error: errorProp }: SettingsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const [current, setCurrent] = useState<Section>("profile");
  // Kept after the ?error= query is cleared from the address bar.
  const [error] = useState(errorProp);

  useEffect(() => {
    if (connected && connected in PROVIDER_NAME) toast(t.toast.connected(PROVIDER_NAME[connected as OAuthProvider]));
    if (connected || errorProp) router.replace(pathname, { scroll: false });
    // Only once, for the query the OAuth flow came back with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The card whose top has passed under the header; at the very bottom, the last card.
  // A nav click wins while its smooth scroll runs (Theme can't reach the top on a short page).
  const pickedAt = useRef(0);
  useEffect(() => {
    const onScroll = () => {
      if (Date.now() - pickedAt.current < 1000) return;
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      const passed = SECTIONS.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= 120);
      setCurrent(atBottom ? SECTIONS[SECTIONS.length - 1] : (passed.at(-1) ?? SECTIONS[0]));
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const label: Record<Section, string> = {
    profile: t.settings.profile,
    login: t.settings.login,
    theme: t.settings.theme,
    account: t.settings.account,
  };

  return (
    <>
      <PageHead title={t.settings.title} />
      <div className="hb-settingspage">
        <nav className="hb-settings__nav" aria-label={t.settings.nav}>
          {SECTIONS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={current === id ? "true" : undefined}
              onClick={() => {
                pickedAt.current = Date.now();
                setCurrent(id);
              }}
            >
              {label[id]}
            </a>
          ))}
        </nav>
        <div className="hb-settings">
          {error && <Alert variant="error">{error}</Alert>}
          <ProfileCard user={user} />
          <LoginCard connections={connections} providers={providers} />
          <ThemeCard />
          <AccountCard deviceCount={deviceCount} publishedCount={publishedCount} />
        </div>
      </div>
    </>
  );
}

function Card({ id, title, sub, children }: { id: Section; title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="hb-card" id={id} aria-labelledby={`${id}-title`}>
      <div className="hb-card__head">
        <h2 id={`${id}-title`}>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </section>
  );
}

function ProfileCard({ user }: { user: User }) {
  const router = useRouter();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState(user.photo_url);
  const [saved, setSaved] = useState({ name: user.display_name, bio: user.bio ?? "" });
  const [name, setName] = useState(saved.name);
  const [bio, setBio] = useState(saved.bio);
  const [nameError, setNameError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "photo" | null>(null);
  const changed = name !== saved.name || bio !== saved.bio;

  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) return toast(t.gameForm.err.fileType, { type: "error" });
    if (file.size > MAX_IMAGE_BYTES) return toast(t.gameForm.err.fileSize, { type: "error" });
    setBusy("photo");
    try {
      const next = await browserApi.uploadAvatar(file);
      setPhoto(next.photo_url);
      toast(t.toast.profileSaved);
      router.refresh();
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < MIN_NAME_CHARS) return setNameError(t.firstTime.nameTooShort);
    setNameError(null);
    setBusy("save");
    try {
      const next = await browserApi.updateProfile({ display_name: trimmed, bio: bio.trim() });
      const s = { name: next.display_name, bio: next.bio ?? "" };
      setSaved(s);
      setName(s.name);
      setBio(s.bio);
      toast(t.toast.profileSaved);
      router.refresh();
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card id="profile" title={t.settings.profile} sub={t.settings.profileSub}>
      <form className="hb-settings" onSubmit={save} noValidate>
        <div className="hb-settings__avatar">
          <Avatar src={photo} name={name || user.display_name} size="lg" />
          <Button variant="secondary" size="sm" loading={busy === "photo"} onClick={() => fileRef.current?.click()}>
            {t.action.replace}
          </Button>
          <input
            ref={fileRef}
            type="file"
            hidden
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            aria-label={t.settings.photo(user.display_name)}
            onChange={(e) => uploadPhoto(e.target.files?.[0])}
          />
        </div>
        <Field label={t.firstTime.nameLabel} error={nameError} counter={`${name.length}/100`}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={name}
              maxLength={100}
              autoComplete="nickname"
              onChange={(e) => setName(e.target.value)}
            />
          )}
        </Field>
        <Field label={t.settings.bio} optional counter={`${bio.length}/500`}>
          {({ id, describedBy }) => (
            <Textarea id={id} aria-describedby={describedBy} rows={3} value={bio} maxLength={500} onChange={(e) => setBio(e.target.value)} />
          )}
        </Field>
        <div>
          <Button type="submit" variant="primary" loading={busy === "save"} disabled={!changed || busy === "photo"}>
            {t.action.save}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function LoginCard({ connections, providers }: { connections: ConnectionStatus[]; providers: OAuthProvider[] }) {
  const toast = useToast();
  const [linked, setLinked] = useState(() => new Set(connections.filter((c) => c.linked).map((c) => c.provider)));
  const [busy, setBusy] = useState<OAuthProvider | null>(null);

  async function disconnect(p: OAuthProvider) {
    setBusy(p);
    try {
      await browserApi.unlinkConnection(p);
      setLinked((cur) => new Set([...cur].filter((x) => x !== p)));
      toast(t.toast.disconnected(PROVIDER_NAME[p]));
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card id="login" title={t.settings.login} sub={t.settings.lastProvider}>
      <div>
        {PROVIDER_ORDER.filter((p) => providers.includes(p) || linked.has(p)).map((p) => {
          const on = linked.has(p);
          const last = on && linked.size === 1;
          return (
            <div className="hb-provider" key={p}>
              <span className="hb-mark">
                <ProviderLogo provider={p} />
              </span>
              <div>
                <b>{PROVIDER_NAME[p]}</b>
                <small>{last ? t.settings.onlyOne : on ? t.settings.connected : t.settings.notConnected}</small>
              </div>
              {on ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={last || busy !== null}
                  loading={busy === p}
                  aria-label={`${t.action.disconnect} ${PROVIDER_NAME[p]}`}
                  onClick={() => disconnect(p)}
                >
                  {t.action.disconnect}
                </Button>
              ) : (
                <Button variant="secondary" size="sm" aria-label={`${t.action.connect} ${PROVIDER_NAME[p]}`} onClick={() => browserApi.linkOAuth(p)}>
                  {t.action.connect}
                </Button>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function ThemeCard() {
  const { theme, setTheme } = useTheme();
  return (
    <Card id="theme" title={t.settings.theme} sub={t.settings.themeSub}>
      <div>
        <Segmented<ThemeChoice>
          label={t.settings.theme}
          value={theme}
          onChange={setTheme}
          items={(["light", "system", "dark"] as const).map((v) => ({ value: v, label: t.settings.themes[v] }))}
        />
      </div>
    </Card>
  );
}

function AccountCard({ deviceCount, publishedCount }: { deviceCount: number; publishedCount: number }) {
  const toast = useToast();
  const [devices, setDevices] = useState(deviceCount);
  const [busy, setBusy] = useState<"logout" | "delete" | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function logoutOthers() {
    setBusy("logout");
    try {
      await browserApi.logoutEverywhere();
      setDevices(1);
      toast(t.settings.loggedOutOthers);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(null);
    }
  }

  async function deleteAccount() {
    setBusy("delete");
    try {
      await browserApi.deleteAccount();
      // A full load, so every part of the app drops the signed-in state.
      window.location.assign("/");
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
      setBusy(null);
      setConfirm(false);
    }
  }

  return (
    <Card id="account" title={t.settings.account} sub={t.settings.devices(devices)}>
      <div className="hb-settings__actions">
        <Button variant="secondary" onClick={logoutOthers} loading={busy === "logout"} disabled={devices <= 1 || busy !== null}>
          {t.settings.logoutOthers}
        </Button>
        <Button variant="danger-ghost" onClick={() => setConfirm(true)} disabled={busy !== null}>
          <Icon name="trash" />
          {t.settings.deleteAccount}
        </Button>
      </div>
      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={t.settings.deleteTitle}
        confirmLabel={t.action.delete}
        onConfirm={deleteAccount}
        busy={busy === "delete"}
      >
        {t.settings.deleteBody(publishedCount)}
      </Dialog>
    </Card>
  );
}
