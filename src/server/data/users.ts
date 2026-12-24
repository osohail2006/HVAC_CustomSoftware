import "server-only";
import { randomBytes } from "crypto";
import { verifyPassword } from "@/server/password";
import { read, transaction } from "@/server/store";
import type { SessionUser, User } from "@/types";

const toSessionUser = ({ passwordHash: _, ...user }: User): SessionUser => user;

export async function checkLogin(username: string, password: string): Promise<SessionUser | null> {
  const user = (await read()).users.find((u) => u.username === username.toLowerCase());
  return user && verifyPassword(password, user.passwordHash) ? toSessionUser(user) : null;
}
export async function createSession(userId: string, expiresAt: number) {
  const token = randomBytes(32).toString("hex");
  await transaction((db) => {
    db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now());
    db.sessions.push({ token, userId, expiresAt });
  });
  return token;
}
export async function findSessionUser(token: string): Promise<SessionUser | null> {
  const db = await read();
  const session = db.sessions.find((s) => s.token === token && s.expiresAt > Date.now());
  const user = session && db.users.find((u) => u.id === session.userId);
  return user ? toSessionUser(user) : null;
}
export const deleteSession = (token: string) =>
  transaction((db) => {
    db.sessions = db.sessions.filter((s) => s.token !== token);
  });
