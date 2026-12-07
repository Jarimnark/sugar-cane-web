/* eslint-disable @next/next/no-img-element -- avatars come from OAuth providers and the upload bucket */
import { Icon } from "./icon";

interface AvatarProps {
  src?: string | null;
  name?: string;
  size?: "sm" | "md" | "lg";
}

/** Anonymous and photo-less members get the user icon, never initials of a hidden name. */
export function Avatar({ src, name, size = "md" }: AvatarProps) {
  return (
    <span className={`hb-avatar${size !== "md" ? ` hb-avatar--${size}` : ""}`} aria-hidden={name ? undefined : true}>
      {src ? <img src={src} alt={name ?? ""} referrerPolicy="no-referrer" /> : <Icon name="user" />}
    </span>
  );
}
