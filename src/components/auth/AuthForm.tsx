"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "@/app/(auth)/actions";
import { field, primaryButton } from "@/components/ui/styles";

const initial: AuthState = { email: "", errors: {} };

const modes = {
  "sign-in": { action: signIn, submit: "Sign in", pending: "Signing in", autoComplete: "current-password" },
  "sign-up": { action: signUp, submit: "Create account", pending: "Creating account", autoComplete: "new-password" },
};

export function AuthForm({ mode, next }: { mode: keyof typeof modes; next: string }) {
  const { action: submitAction, submit, pending: pendingLabel, autoComplete } = modes[mode];
  const [{ email, errors }, action, pending] = useActionState(submitAction, initial);
  const passwordNote = errors.password ?? (mode === "sign-up" ? "At least 8 characters." : null);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      {errors.form && (
        <p role="alert" className="border-l-4 border-rust pl-3 font-semibold text-rust">
          {errors.form}
        </p>
      )}
      <div>
        <label htmlFor="email" className="block font-semibold">
          Email
        </label>
        <input
          key={email}
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          defaultValue={email}
          required
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={`${field} mt-1.5 h-11 w-full`}
        />
        {errors.email && (
          <p id="email-error" role="alert" className="mt-1.5 text-sm font-semibold text-rust">
            {errors.email}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="password" className="block font-semibold">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={autoComplete}
          minLength={mode === "sign-up" ? 8 : undefined}
          maxLength={128}
          required
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={passwordNote ? "password-note" : undefined}
          className={`${field} mt-1.5 h-11 w-full`}
        />
        {passwordNote && (
          <p id="password-note" className={`mt-1.5 text-sm ${errors.password ? "font-semibold text-rust" : "text-soft"}`}>
            {passwordNote}
          </p>
        )}
      </div>
      <button disabled={pending} className={`w-full ${primaryButton}`}>
        {pending ? pendingLabel : submit}
      </button>
    </form>
  );
}
