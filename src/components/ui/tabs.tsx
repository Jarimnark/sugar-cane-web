import type { ReactNode } from "react";

export interface TabItem<V extends string> {
  value: V;
  label: ReactNode;
  count?: number;
}

interface TabsProps<V extends string> {
  items: TabItem<V>[];
  value: V;
  onChange: (value: V) => void;
  label: string;
}

export function Tabs<V extends string>({ items, value, onChange, label }: TabsProps<V>) {
  return (
    <div className="hb-tabs" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          role="tab"
          className="hb-tab"
          aria-selected={it.value === value}
          onClick={() => onChange(it.value)}
        >
          {it.label}
          {it.count !== undefined && <span className="count">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Small set of exclusive views, e.g. Browse sort or comment order. */
export function Segmented<V extends string>({ items, value, onChange, label }: TabsProps<V>) {
  return (
    <div className="hb-segmented" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button key={it.value} type="button" role="tab" aria-selected={it.value === value} onClick={() => onChange(it.value)}>
          {it.label}
        </button>
      ))}
    </div>
  );
}
