"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const init: LoginState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, init);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" defaultValue={state.email || ""} className="field" placeholder="admin@connect.example" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      {state.needs2fa && (
        <div>
          <label htmlFor="totp" className="label">
            Authenticator 2FA code
          </label>
          <input id="totp" name="totp" type="text" inputMode="numeric" pattern="[0-9 ]{6,8}" autoComplete="one-time-code" required autoFocus className="field tracking-widest" placeholder="123456" />
        </div>
      )}
      {state.error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Signing in…" : state.needs2fa ? "Verify & sign in" : "Sign in"}
      </button>
    </form>
  );
}
