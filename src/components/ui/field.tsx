import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { t } from "@/lib/strings";
import { Icon } from "./icon";

interface FieldProps {
  label: ReactNode;
  required?: boolean;
  optional?: boolean;
  hint?: ReactNode;
  error?: string | null;
  /** Shown at the end of the hint line, e.g. `${value.length}/160`. */
  counter?: string;
  /** Render prop so the control gets the ids it needs for labelling. */
  children: (ids: { id: string; labelId: string; describedBy: string; invalid: boolean }) => ReactNode;
  className?: string;
}

/** Label above, control, then hint or error below (design system: Fields). */
export function Field({ label, required, optional, hint, error, counter, children, className }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errId = `${id}-err`;
  const invalid = Boolean(error);
  return (
    <div className={`hb-field${invalid ? " is-error" : ""}${className ? ` ${className}` : ""}`} data-field-error={invalid || undefined}>
      <label className="hb-label" htmlFor={id} id={`${id}-label`}>
        <span>
          {label}
          {required && <span className="req" aria-hidden="true">*</span>}
        </span>
        {optional && <span className="opt">{t.form.optional}</span>}
      </label>
      {children({ id, labelId: `${id}-label`, describedBy: invalid ? errId : hintId, invalid })}
      {(hint || counter) && (
        <div className="hb-hint" id={hintId}>
          <span>{hint}</span>
          {counter && <span>{counter}</span>}
        </div>
      )}
      <div className="hb-error" id={errId} role={invalid ? "alert" : undefined}>
        <Icon name="alert" />
        {error}
      </div>
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`hb-input${props.className ? ` ${props.className}` : ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`hb-textarea${props.className ? ` ${props.className}` : ""}`} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={`hb-select-wrap${className ? ` ${className}` : ""}`}>
      <select {...rest} className="hb-select">
        {children}
      </select>
      <Icon name="chevron" />
    </div>
  );
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  /** Right-aligned extra, e.g. a filter count. */
  aside?: ReactNode;
}

export function Checkbox({ label, aside, ...rest }: CheckboxProps) {
  return (
    <label className="hb-check">
      <input type="checkbox" {...rest} />
      <span>{label}</span>
      {aside !== undefined && (
        <>
          {/* The space keeps the accessible name "Action 2", not "Action2". */}{" "}
          <small>{aside}</small>
        </>
      )}
    </label>
  );
}

export function Radio({ label, ...rest }: CheckboxProps) {
  return (
    <label className="hb-check">
      <input type="radio" {...rest} />
      <span>{label}</span>
    </label>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
  describedBy?: string;
}

export function Switch({ checked, onChange, label, disabled, describedBy }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      className="hb-switch"
      aria-checked={checked}
      aria-describedby={describedBy}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="track" aria-hidden="true" />
      {label}
    </button>
  );
}
