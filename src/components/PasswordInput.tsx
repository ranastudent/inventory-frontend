"use client";

import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cn } from "./ui";
import { useT } from "@/lib/i18n";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & { label?: string; hint?: string };

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

/**
 * A password field with an eye button that shows or hides what was typed. It starts hidden
 * (type=password); the toggle keeps focus and the cursor where they were.
 */
export const PasswordInput = forwardRef<HTMLInputElement, Props>(function PasswordInput({ label, hint, className, id, ...rest }, ref) {
  const t = useT();
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const selection = useRef<{ start: number | null; end: number | null; focused: boolean } | null>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  const inputId = id ?? rest.name;

  function toggle() {
    const el = inputRef.current;
    if (el) selection.current = { start: el.selectionStart, end: el.selectionEnd, focused: document.activeElement === el };
    setVisible((v) => !v);
  }

  // Some browsers move the caret to the end when the type changes: put it back.
  useLayoutEffect(() => {
    const el = inputRef.current;
    const s = selection.current;
    selection.current = null;
    if (!el || !s || s.start === null) return;
    try {
      el.setSelectionRange(s.start, s.end ?? s.start);
    } catch {
      /* type=password may refuse selection APIs in old browsers */
    }
    if (s.focused) el.focus();
  }, [visible]);

  return (
    <label className="block text-sm" htmlFor={inputId}>
      {label && <span className="mb-1 block font-medium text-slate-700">{label}</span>}
      <span className="relative block">
        <input
          ref={inputRef}
          id={inputId}
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={cn(
            "w-full rounded-lg border border-slate-300 bg-white py-2 pl-3 pr-11 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100",
            className
          )}
          {...rest}
        />
        <button
          type="button"
          onClick={toggle}
          // Clicking with a mouse should not steal focus from the field (keeps the caret).
          onMouseDown={(e) => e.preventDefault()}
          aria-label={visible ? t("Hide password") : t("Show password")}
          aria-pressed={visible}
          aria-controls={inputId}
          title={visible ? t("Hide password") : t("Show password")}
          disabled={rest.disabled}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-slate-500 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-500 disabled:opacity-50"
        >
          <EyeIcon off={visible} />
        </button>
      </span>
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
});
