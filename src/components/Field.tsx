import type { ReactNode } from 'react';

export function Field({ id, label, help, error, children }: { id: string; label: string; help?: string; error?: string; children: ReactNode }) {
  return <div className="field"><label htmlFor={id}>{label}</label>{help && <p id={`${id}-help`} className="help">{help}</p>}<div>{children}</div>{error && <p id={`${id}-error`} className="error" role="alert">{error}</p>}</div>;
}

export const describedBy = (id: string, help: boolean, error?: string) =>
  [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
