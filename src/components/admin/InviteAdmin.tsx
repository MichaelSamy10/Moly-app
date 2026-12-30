"use client";

import { useActionState, useState } from "react";
import { createInvite, type InviteState } from "@/app/admin/actions";
import { button, input, linkButton } from "./ui";

export function InviteAdmin() {
  const [state, action, pending] = useActionState<InviteState, FormData>(createInvite, {});
  const [copied, setCopied] = useState("");
  const message = `You are invited to manage Moly. Open this link on your phone (in Chrome or Safari) within 2 days: ${state.link}`;

  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="flex flex-col items-start gap-3">
        <label className="flex w-full flex-col gap-1.5 text-sm font-semibold">
          Email of the new admin
          <input name="email" type="email" required className={input} />
        </label>
        <button type="submit" disabled={pending} className={button}>
          Create invite link
        </button>
      </form>
      {state.error && <p role="alert" className="m-0 text-sale">{state.error}</p>}
      {state.link && (
        <div className="flex flex-col items-start gap-3 rounded-[20px] border border-line p-4">
          <p className="m-0 text-sm">
            Send this link to <strong>{state.email}</strong>. It works once, for 2 days.
          </p>
          <p data-testid="invite-link" className="m-0 break-all text-sm text-muted">{state.link}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={linkButton}
              onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(state.link!))}
            >
              {copied === state.link ? "Copied" : "Copy link"}
            </button>
            <a className={linkButton} href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
