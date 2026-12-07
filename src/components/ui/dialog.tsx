"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { t } from "@/lib/strings";
import { Button, type ButtonVariant } from "./button";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  onConfirm: () => void;
  busy?: boolean;
}

/** Confirm dialog on native <dialog>; a bottom sheet on phones (CSS). Replaces window.confirm. */
export function Dialog({ open, onClose, title, children, confirmLabel, confirmVariant = "danger", onConfirm, busy }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hb-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onClose();
      }}
    >
      <h3 id={titleId}>{title}</h3>
      {children && <div>{children}</div>}
      <div className="actions">
        <Button variant="ghost" onClick={onClose} disabled={busy} autoFocus>
          {t.action.cancel}
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm} loading={busy}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
