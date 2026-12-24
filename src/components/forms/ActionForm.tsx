"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { useFormState, useFormStatus } from "react-dom";
import type { FormState } from "@/types";

type Props = {
  action: (state: FormState, data: FormData) => Promise<FormState>;
  submit: string;
  hidden?: Record<string, string>;
  className?: string;
  buttonClass?: string;
  /** Asks this question before submitting. */
  confirm?: string;
  disabled?: boolean;
  children?: ReactNode;
};

/** A form tied to a server action: shows its error, disables the button while saving, clears itself on success. */
export default function ActionForm({ action, submit, hidden = {}, className = "form", buttonClass = "btn", confirm, disabled, children }: Props) {
  const [state, dispatch] = useFormState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state.ok]);
  return (
    <form ref={ref} action={dispatch} className={className} onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      {children}
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <div className="form-actions"><Submit label={submit} className={buttonClass} disabled={disabled} /></div>
    </form>
  );
}

function Submit({ label, className, disabled }: { label: string; className: string; disabled?: boolean }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending || disabled}>{pending ? "Saving…" : label}</button>;
}
