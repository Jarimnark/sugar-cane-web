import type { ReactNode } from "react";
import { Icon, type IconName } from "./icon";

export function EmptyState({
  icon,
  title,
  body,
  action,
  page,
}: {
  icon: IconName;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
  /** The empty state is the whole page (404, error), so its title is the page's h1. */
  page?: boolean;
}) {
  const Title = page ? "h1" : "h3";
  return (
    <div className="hb-empty">
      <span className="hb-empty__icon">
        <Icon name={icon} />
      </span>
      <Title>{title}</Title>
      {body && <p>{body}</p>}
      {action}
    </div>
  );
}

const ALERT_ICON = { error: "alert", warning: "alert", info: "info" } as const;

export function Alert({ variant, children, action }: { variant: "error" | "warning" | "info"; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={`hb-alert hb-alert--${variant}`} role={variant === "error" ? "alert" : undefined}>
      <Icon name={ALERT_ICON[variant]} />
      <p>{children}</p>
      {action}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={`hb-skel${className ? ` ${className}` : ""}`} aria-hidden="true" />;
}

/** Placeholder tiles matching GameCard while a grid or row loads. */
export function GameCardSkeletons({ count = 5 }: { count?: number }) {
  return (
    <div className="hb-ggrid" aria-busy="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="grid gap-2.5">
          <Skeleton className="aspect-video rounded-md" />
          <Skeleton className="hb-skel--plank" />
          <Skeleton className="h-4.5 w-3/4" />
          <Skeleton className="h-3.5 w-1/2" />
        </div>
      ))}
    </div>
  );
}
