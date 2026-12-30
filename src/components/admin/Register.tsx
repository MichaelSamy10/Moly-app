"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { inviteEmail, registerFinish, registerStart, type Grant } from "@/app/admin/actions";
import { button, input } from "./ui";

function useRegister() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const register = async (grant: Grant) => {
    setBusy(true);
    setError("");
    try {
      const start = await registerStart(grant);
      if ("error" in start) setError(start.error);
      else {
        const result = await registerFinish(grant, await startRegistration({ optionsJSON: start.options }));
        if ("error" in result) setError(result.error);
        else router.replace("/admin");
      }
    } catch {
      setError("Cancelled, or this device could not save a passkey. Use your phone's browser (Chrome or Safari), not the browser inside Instagram or WhatsApp.");
    }
    setBusy(false);
  };

  return { busy, error, register };
}

const alert = (error: string) => error && <p role="alert" className="m-0 text-sale">{error}</p>;

// First admin (or getting back in): the setup code from Vercel plus an email.
export function SetupForm() {
  const { busy, error, register } = useRegister();
  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        register({ type: "setup", code: String(form.get("code")), email: String(form.get("email")) });
      }}
    >
      <label className="flex w-full flex-col gap-1.5 text-sm font-semibold">
        Setup code
        <input name="code" type="password" required autoComplete="off" className={input} />
      </label>
      <label className="flex w-full flex-col gap-1.5 text-sm font-semibold">
        Your email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <button type="submit" disabled={busy} className={button}>
        Save my fingerprint
      </button>
      {alert(error)}
    </form>
  );
}

// Invited admin: the secret is the part of the link after "#".
export function InviteForm() {
  const { busy, error, register } = useRegister();
  const [invite, setInvite] = useState<{ token: string; email?: string; error?: string } | null>(null);

  useEffect(() => {
    const token = window.location.hash.slice(1);
    inviteEmail(token).then((r) => setInvite({ token, ...r }));
  }, []);

  if (!invite) return <p className="m-0 text-muted">Checking your invite…</p>;
  if (invite.error) return alert(invite.error);
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="m-0">
        You are invited as an admin: <strong>{invite.email}</strong>
      </p>
      <button type="button" disabled={busy} className={button} onClick={() => register({ type: "invite", token: invite.token })}>
        Save my fingerprint
      </button>
      {alert(error)}
    </div>
  );
}
