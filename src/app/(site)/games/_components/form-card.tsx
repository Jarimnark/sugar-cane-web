import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

export function FormCard({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="hb-card">
      <div className="hb-card__head">
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </section>
  );
}

/** A labelled group (chips, checkboxes, radios) with the same error line as a Field. */
export function FieldGroup({
  label,
  required,
  aside,
  error,
  dataKey,
  children,
}: {
  label: string;
  required?: boolean;
  aside?: string;
  error?: string;
  dataKey?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className={`hb-fieldset hb-field${error ? " is-error" : ""}`} data-key={dataKey} data-field-error={error ? true : undefined}>
      <legend className="hb-label">
        <span>
          {label}
          {required && (
            <span className="req" aria-hidden="true">
              *
            </span>
          )}
        </span>
        {aside && <span className="opt">{aside}</span>}
      </legend>
      {children}
      <div className="hb-error" role={error ? "alert" : undefined}>
        <Icon name="alert" />
        {error}
      </div>
    </fieldset>
  );
}
