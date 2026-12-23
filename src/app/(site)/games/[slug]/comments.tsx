"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/field";
import { Icon } from "@/components/ui/icon";
import { Segmented } from "@/components/ui/tabs";
import { usePendingActions, useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { compact, fmtDate, relTime } from "@/lib/format";
import { errorMessage, t } from "@/lib/strings";
import type {
  CommentListResponse,
  CommentSort,
  GameComment,
} from "@/types/api";

const MAX = 500;
const PAGE = 20;
const SORTS: { value: CommentSort; label: string }[] = [
  { value: "newest", label: t.comment.newest },
  { value: "top", label: t.comment.top },
];

interface CommentsProps {
  gameId: string;
  initial: CommentListResponse;
  /** False for guests: their comments are always Anonymous (D32). */
  isMember: boolean;
}

export function Comments({ gameId, initial, isMember }: CommentsProps) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [items, setItems] = useState(initial.items);
  const [count, setCount] = useState(initial.count);
  const [sort, setSort] = useState<CommentSort>("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  // Deleted comments stay hidden until the Undo window closes, then the API call goes out
  // (at once if the person leaves the page first).
  const pendingDelete = usePendingActions();

  const askLogin = () =>
    toast(t.toast.loginToLike, {
      action: t.nav.login,
      onAction: () =>
        router.push(`/login?next=${encodeURIComponent(pathname)}`),
    });

  async function load(nextSort: CommentSort, nextPage: number) {
    setLoading(true);
    try {
      const res = await browserApi.getGameComments(gameId, {
        sort: nextSort,
        page: nextPage,
        limit: PAGE,
      });
      setItems((cur) => {
        if (nextPage === 1) return res.items;
        const seen = new Set(cur.map((c) => c.id));
        return [...cur, ...res.items.filter((c) => !seen.has(c.id))];
      });
      setCount(res.count);
      setSort(nextSort);
      setPage(nextPage);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setLoading(false);
    }
  }

  function remove(c: GameComment) {
    const index = items.findIndex((x) => x.id === c.id);
    setItems((cur) => cur.filter((x) => x.id !== c.id));
    setCount((n) => n - 1);
    pendingDelete.schedule(c.id, async (leaving) => {
      try {
        await browserApi.deleteComment(c.id, leaving);
      } catch (err) {
        undo();
        toast(errorMessage(err), { type: "error" });
      }
    });

    function undo() {
      setItems((cur) =>
        cur.some((x) => x.id === c.id)
          ? cur
          : [...cur.slice(0, index), c, ...cur.slice(index)],
      );
      setCount((n) => n + 1);
    }
    toast(t.toast.commentDeleted, {
      action: t.action.undo,
      onAction: () => {
        if (!pendingDelete.cancel(c.id)) return;
        undo();
        toast(t.toast.restored);
      },
    });
  }

  return (
    <section aria-labelledby="comments-h">
      <div className="hb-gpage__chead">
        <h2 className="hb-h" id="comments-h">
          {t.comment.heading}
          <small>{compact(count)}</small>
        </h2>
        {count > 1 && (
          <Segmented
            items={SORTS}
            value={sort}
            onChange={(s) => void load(s, 1)}
            label={t.browse.sort}
          />
        )}
      </div>

      <Composer
        gameId={gameId}
        isMember={isMember}
        onPosted={(c) => {
          setItems((cur) => [c, ...cur]);
          setCount((n) => n + 1);
        }}
      />

      {items.length === 0 ? (
        <p className="hb-gpage__empty">{t.empty.comments}</p>
      ) : (
        <div>
          {items.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              isMember={isMember}
              onLoginNeeded={askLogin}
              onDelete={() => remove(c)}
            />
          ))}
        </div>
      )}

      {items.length < count && (
        <div className="hb-more">
          <Button
            variant="secondary"
            loading={loading}
            onClick={() => void load(sort, page + 1)}
          >
            {t.action.seeMore}
          </Button>
        </div>
      )}
    </section>
  );
}

function Composer({
  gameId,
  isMember,
  onPosted,
}: {
  gameId: string;
  isMember: boolean;
  onPosted: (c: GameComment) => void;
}) {
  const toast = useToast();
  const pathname = usePathname();
  const hintId = useId();
  const [text, setText] = useState("");
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const trimmed = text.trim();

  async function post() {
    if (!trimmed || busy) return;
    setBusy(true);
    try {
      const created = await browserApi.createComment(gameId, {
        content: trimmed,
        anonymous: !isMember || anonymous,
      });
      onPosted(created);
      track("comment", { member: isMember && !anonymous });
      setText("");
      toast(t.toast.posted);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="hb-composer">
      <textarea
        aria-label={t.comment.label}
        placeholder={t.comment.placeholder}
        maxLength={MAX}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void post();
        }}
      />
      <div className="hb-composer__bar">
        {isMember ? (
          <Switch
            checked={anonymous}
            onChange={setAnonymous}
            label={t.comment.anonymous}
            describedBy={hintId}
          />
        ) : (
          <span className="hb-composer__guest">
            <Switch
              checked
              onChange={() => {}}
              label={t.comment.anonymous}
              disabled
              describedBy={hintId}
            />
            <Link href={`/login?next=${encodeURIComponent(pathname)}`}>
              {t.comment.guestNote}
            </Link>
          </span>
        )}
        <span id={hintId} hidden>
          {t.comment.anonymousHint}
        </span>
        <div className="right">
          <span className="count">
            {text.length}/{MAX}
          </span>
          <Button
            variant="primary"
            size="sm"
            disabled={!trimmed}
            loading={busy}
            onClick={() => void post()}
          >
            {t.action.post}
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CommentItemProps {
  comment: GameComment;
  isMember: boolean;
  onLoginNeeded: () => void;
  onDelete: () => void;
}

function CommentItem({
  comment: c,
  isMember,
  onLoginNeeded,
  onDelete,
}: CommentItemProps) {
  const toast = useToast();
  const [liked, setLiked] = useState(c.liked);
  const [likes, setLikes] = useState(c.like_count);
  const [busy, setBusy] = useState(false);
  const name = c.anonymous ? t.comment.anonymous : c.author_name;

  async function toggleLike() {
    if (!isMember) return onLoginNeeded();
    if (busy) return;
    const next = !liked;
    setBusy(true);
    setLiked(next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));
    try {
      await (next
        ? browserApi.likeComment(c.id)
        : browserApi.unlikeComment(c.id));
    } catch (err) {
      setLiked(!next);
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)));
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="hb-comment">
      <Avatar
        src={c.anonymous ? null : c.author_photo_url}
        name={c.anonymous ? undefined : name}
      />
      <div>
        <div className="hb-comment__head">
          <b>
            {c.is_own && !c.anonymous ? `${name} (${t.comment.you})` : name}
          </b>
          {/* Never mark an anonymous comment as the developer's. */}
          {c.is_developer && !c.anonymous && (
            <Badge variant="dev">{t.comment.developer}</Badge>
          )}
          <time
            dateTime={c.created_at}
            title={fmtDate(c.created_at)}
            suppressHydrationWarning
          >
            {relTime(c.created_at)}
          </time>
        </div>
        <p className="hb-comment__body">{c.content}</p>
        <div className="hb-comment__actions">
          <button
            type="button"
            className="hb-btn hb-btn--ghost"
            aria-pressed={liked}
            aria-label={`${t.action.like} (${likes})`}
            onClick={() => void toggleLike()}
          >
            <Icon name="heart" />
            {compact(likes)}
          </button>
          {c.is_own && (
            <button
              type="button"
              className="hb-btn hb-btn--danger-ghost"
              onClick={onDelete}
            >
              {t.action.delete}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
