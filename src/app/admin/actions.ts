"use server";

// Sign-up, sign-in and admin management. Server actions can be called directly,
// so each one checks for itself who is calling.
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieOptions, currentAdmin, endSession, hash, newSecret, site, startSession } from "@/lib/admin/auth";
import { db } from "@/lib/admin/db";

const CHALLENGE_COOKIE = "moly_challenge";
const CHALLENGE_SECONDS = 5 * 60;
const INVITE_HOURS = 48;

type Failed = { error: string };
const fail = (error: string): Failed => ({ error });

const cleanEmail = (v: unknown) => (typeof v === "string" ? v.trim().toLowerCase() : "");
const isEmail = (v: string) => v.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Who may create a passkey: the holder of the setup code, or of an unused invite link.
export type Grant = { type: "setup"; code: string; email: string } | { type: "invite"; token: string };

async function checkGrant(grant: Grant): Promise<{ email: string; key: string } | Failed> {
  if (grant.type === "invite") {
    const key = hash(String(grant.token));
    const invite = await db().invite.findUnique({ where: { tokenHash: key } });
    if (!invite || invite.expiresAt < new Date()) return fail("This invite link has expired or was already used. Ask for a new one.");
    return { email: invite.email, key };
  }
  const expected = process.env.ADMIN_SETUP_CODE ?? "";
  if (expected.length < 16) return fail("Setup is off. Add ADMIN_SETUP_CODE (16 characters or more) in Vercel, then redeploy.");
  if (hash(String(grant.code).trim()) !== hash(expected.trim())) return fail("That setup code is not right.");
  const key = hash(expected.trim());
  if (await db().usedSetupCode.findUnique({ where: { hash: key } })) return fail("That setup code was already used. Change it in Vercel to use it again.");
  const email = cleanEmail(grant.email);
  if (!isEmail(email)) return fail("Type a valid email address.");
  return { email, key };
}

async function saveChallenge(data: { challenge: string; kind: "register" | "login"; email?: string; grant?: string }) {
  const id = newSecret();
  await db().challenge.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db().challenge.create({
    data: { id, ...data, expiresAt: new Date(Date.now() + CHALLENGE_SECONDS * 1000) },
  });
  (await cookies()).set(CHALLENGE_COOKIE, id, cookieOptions(CHALLENGE_SECONDS));
}

// Reads and removes the challenge, so it can be used only once.
async function takeChallenge(kind: "register" | "login") {
  const jar = await cookies();
  const id = jar.get(CHALLENGE_COOKIE)?.value;
  jar.delete(CHALLENGE_COOKIE);
  if (!id) return null;
  const row = await db().challenge.findUnique({ where: { id } });
  const removed = await db().challenge.deleteMany({ where: { id } });
  return removed.count === 1 && row && row.kind === kind && row.expiresAt > new Date() ? row : null;
}

export async function inviteEmail(token: string): Promise<{ email: string } | Failed> {
  const ok = await checkGrant({ type: "invite", token });
  return "error" in ok ? ok : { email: ok.email };
}

export async function registerStart(grant: Grant) {
  const ok = await checkGrant(grant);
  if ("error" in ok) return ok;
  const { rpID, rpName } = site();
  const options = await generateRegistrationOptions({
    rpName,
    rpID,
    userName: ok.email,
    userDisplayName: ok.email,
    attestationType: "none",
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await saveChallenge({ challenge: options.challenge, kind: "register", email: ok.email, grant: ok.key });
  return { options };
}

export async function registerFinish(grant: Grant, response: RegistrationResponseJSON): Promise<Failed | { ok: true }> {
  const ok = await checkGrant(grant);
  if ("error" in ok) return ok;
  const challenge = await takeChallenge("register");
  if (!challenge || challenge.grant !== ok.key || challenge.email !== ok.email) return fail("That took too long. Try again.");
  const { origin, rpID } = site();
  const result = await verifyRegistrationResponse({
    response,
    expectedChallenge: challenge.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
  }).catch(() => null);
  if (!result?.verified) return fail("The fingerprint could not be checked. Try again.");
  const { credential } = result.registrationInfo;

  const adminId = await db().$transaction(async (tx) => {
    // Use up the code or invite first; if someone else just did, stop.
    if (grant.type === "invite") {
      const used = await tx.invite.deleteMany({ where: { tokenHash: ok.key } });
      if (used.count !== 1) return null;
    } else {
      await tx.usedSetupCode.create({ data: { hash: ok.key } });
    }
    const admin = await tx.admin.upsert({ where: { email: ok.email }, create: { email: ok.email }, update: {} });
    // A new invite for an existing admin (lost phone) replaces their old passkeys.
    await tx.passkey.deleteMany({ where: { adminId: admin.id } });
    await tx.session.deleteMany({ where: { adminId: admin.id } });
    await tx.passkey.create({
      data: {
        id: credential.id,
        adminId: admin.id,
        publicKey: new Uint8Array(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports ?? [],
      },
    });
    return admin.id;
  });
  if (!adminId) return fail("This invite link was already used.");
  await startSession(adminId);
  return { ok: true };
}

export async function loginStart() {
  const options = await generateAuthenticationOptions({ rpID: site().rpID, userVerification: "required" });
  await saveChallenge({ challenge: options.challenge, kind: "login" });
  return { options };
}

export async function loginFinish(response: AuthenticationResponseJSON): Promise<Failed | { ok: true }> {
  const challenge = await takeChallenge("login");
  if (!challenge) return fail("That took too long. Try again.");
  const passkey = await db().passkey.findUnique({ where: { id: String(response?.id) } });
  if (!passkey) return fail("This passkey is not an admin's (the admin may have been removed).");
  const { origin, rpID } = site();
  const result = await verifyAuthenticationResponse({
    response,
    expectedChallenge: challenge.challenge,
    expectedOrigin: origin,
    expectedRPID: rpID,
    requireUserVerification: true,
    credential: {
      id: passkey.id,
      publicKey: new Uint8Array(passkey.publicKey),
      counter: passkey.counter,
    },
  }).catch(() => null);
  if (!result?.verified) return fail("The fingerprint could not be checked. Try again.");
  await db().passkey.update({ where: { id: passkey.id }, data: { counter: result.authenticationInfo.newCounter } });
  await startSession(passkey.adminId);
  return { ok: true };
}

export async function signOut() {
  await endSession();
  redirect("/admin");
}

export type InviteState = { error?: string; link?: string; email?: string };

export async function createInvite(_: InviteState, form: FormData): Promise<InviteState> {
  if (!(await currentAdmin())) return { error: "Sign in again." };
  const email = cleanEmail(form.get("email"));
  if (!isEmail(email)) return { error: "Type a valid email address." };
  const token = newSecret();
  const data = { tokenHash: hash(token), expiresAt: new Date(Date.now() + INVITE_HOURS * 60 * 60 * 1000) };
  await db().invite.upsert({ where: { email }, create: { email, ...data }, update: data });
  revalidatePath("/admin/admins");
  // The secret is after "#", so it is never sent in the page address to the server or logs.
  return { email, link: `${site().origin}/admin/invite#${token}` };
}

export async function removeAdmin(form: FormData) {
  const me = await currentAdmin();
  const id = String(form.get("id"));
  // Removing yourself is not allowed, so there is always at least one admin.
  if (!me || id === me.id) return;
  const admin = await db().admin.findUnique({ where: { id } });
  if (!admin) return;
  await db().$transaction([
    db().invite.deleteMany({ where: { email: admin.email } }),
    db().admin.delete({ where: { id } }),
  ]);
  revalidatePath("/admin/admins");
}

export async function cancelInvite(form: FormData) {
  if (!(await currentAdmin())) return;
  await db().invite.deleteMany({ where: { email: String(form.get("email")) } });
  revalidatePath("/admin/admins");
}
