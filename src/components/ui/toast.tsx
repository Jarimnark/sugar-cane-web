"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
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
