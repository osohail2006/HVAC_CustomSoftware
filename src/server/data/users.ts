import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { verifyPassword } from "@/server/password";
import { read } from "@/server/store";
import type { SessionUser, User } from "@/types";

const toSessionUser = ({ passwordHash: _, ...user }: User): SessionUser => user;

export async function checkLogin(username: string, password: string): Promise<SessionUser | null> {
  const user = (await read()).users.find((u) => u.username === username.toLowerCase());
  return user && verifyPassword(password, user.passwordHash) ? toSessionUser(user) : null;
}

const sessionSecret = () =>
  process.env.SESSION_SECRET || "development-only-session-secret-change-before-production";

function sign(value: string) {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

export async function createSession(userId: string, expiresAt: number) {
  const payload = Buffer.from(JSON.stringify({ userId, expiresAt })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export async function findSessionUser(token: string): Promise<SessionUser | null> {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { userId?: string; expiresAt?: number };
    if (!data.userId || !data.expiresAt || data.expiresAt <= Date.now()) return null;
    const user = (await read()).users.find((u) => u.id === data.userId);
    return user ? toSessionUser(user) : null;
  } catch {
    return null;
  }
}

export async function deleteSession(_token: string) {
  // Stateless sessions expire with the cookie; no server-side session record is required.
}
