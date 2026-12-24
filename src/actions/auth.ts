"use server";
import { redirect } from "next/navigation";
import { endSession, startSession } from "@/server/auth";
import { checkLogin } from "@/server/data/users";
import type { FormState } from "@/types";

export async function login(_: FormState, fd: FormData): Promise<FormState> {
  const user = await checkLogin(String(fd.get("username") ?? "").trim(), String(fd.get("password") ?? ""));
  if (!user) return { error: "Wrong username or password." };
  await startSession(user.id);
  redirect("/");
}
export async function logout() {
  await endSession();
  redirect("/login");
}
