"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "./icon";

interface ToastOptions {
  type?: "success" | "error";
  /** One action only: Undo, Retry or Login. */
  action?: string;
  onAction?: () => void;
}

interface ToastItem extends ToastOptions {
  id: number;
  message: string;
}

type ToastFn = (message: string, options?: ToastOptions) => void;

const ToastContext = createContext<ToastFn>(() => {});

/** How long a toast (and its Undo) stays up. */
export const TOAST_MS = 4000;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((x) => x.id !== id));
  }, []);

  const toast = useCallback<ToastFn>(
    (message, options = {}) => {
      const id = ++nextId.current;
      setItems((list) => [...list.slice(-2), { id, message, ...options }]);
      setTimeout(() => dismiss(id), TOAST_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="hb-toasts" role="status" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`hb-toast${item.type === "error" ? " hb-toast--error" : ""}`}>
            <Icon name={item.type === "error" ? "alert" : "check"} />
            <span>{item.message}</span>
            {item.action && (
              <button
                type="button"
                onClick={() => {
                  dismiss(item.id);
                  item.onAction?.();
                }}
              >
                {item.action}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

type PendingRun = (leaving: boolean) => void;

/**
 * Actions that wait for their Undo toast to end before they are sent. Anything still waiting is sent
 * at once when the page is hidden or the component unmounts (`leaving` = true: use keepalive), so
 * closing or leaving the page never silently cancels a Delete or Unpublish.
 */
export function usePendingActions() {
  const pending = useRef(new Map<string, { timer: ReturnType<typeof setTimeout>; run: PendingRun }>());

  useEffect(() => {
    const map = pending.current;
    const flush = () => {
      for (const [key, p] of map) {
        clearTimeout(p.timer);
        map.delete(key);
        p.run(true);
      }
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  return useMemo(
    () => ({
      schedule(key: string, run: PendingRun) {
        const timer = setTimeout(() => {
          pending.current.delete(key);
          run(false);
        }, TOAST_MS);
        pending.current.set(key, { timer, run });
      },
      /** Undo: true when the action was still waiting and is now dropped. */
      cancel(key: string): boolean {
        const p = pending.current.get(key);
        if (!p) return false;
        clearTimeout(p.timer);
        pending.current.delete(key);
        return true;
      },
    }),
    [],
  );
}
