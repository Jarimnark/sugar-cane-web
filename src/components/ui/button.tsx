import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./icon";

export type ButtonVariant = "play" | "primary" | "secondary" | "ghost" | "danger" | "danger-ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface Common {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  block?: boolean;
  className?: string;
  children?: ReactNode;
}

function classes({ variant = "secondary", size = "md", block, className }: Common, loading?: boolean) {
  return [
    "hb-btn",
    `hb-btn--${variant}`,
    size !== "md" && `hb-btn--${size}`,
    block && "hb-btn--block",
    loading && "is-loading",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

interface ButtonProps extends Common, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  loading?: boolean;
}

export function Button({ variant, size, icon, block, className, loading, children, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, block, className }, loading)}
      aria-busy={loading || undefined}
      {...rest}
    >
      {icon && <Icon name={icon} filled={icon === "play"} />}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends Common {
  href: string;
  /** External links (Play) open in a new tab. */
  external?: boolean;
  onClick?: () => void;
}

export function ButtonLink({ href, external, variant, size, icon, block, className, children, onClick }: ButtonLinkProps) {
  const cls = classes({ variant, size, block, className });
  const inner = (
    <>
      {icon && <Icon name={icon} filled={icon === "play"} />}
      {children}
    </>
  );
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" onClick={onClick}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} onClick={onClick}>
      {inner}
    </Link>
  );
}

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconName;
  /** Always required: icon-only buttons need a name for screen readers. */
  label: string;
  outline?: boolean;
}

export function IconButton({ icon, label, outline, className, type = "button", ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      className={`hb-icon-btn${outline ? " hb-icon-btn--outline" : ""}${className ? ` ${className}` : ""}`}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  );
}
