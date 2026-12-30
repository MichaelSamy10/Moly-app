"use client";

import { startAuthentication } from "@simplewebauthn/browser";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginFinish, loginStart } from "@/app/admin/actions";
import { button } from "./ui";

export function SignIn() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const signIn = async () => {
    setBusy(true);
    setError("");
    try {
      const { options } = await loginStart();
      const result = await loginFinish(await startAuthentication({ optionsJSON: options }));
      if ("error" in result) setError(result.error);
      else router.refresh();
    } catch {
      setError("Sign-in was cancelled or did not work on this device.");
    }
    setBusy(false);
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <button type="button" onClick={signIn} disabled={busy} className={button}>
        Sign in with fingerprint
      </button>
      {error && <p role="alert" className="m-0 text-sale">{error}</p>}
    </div>
  );
}
