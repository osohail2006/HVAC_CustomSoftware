import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { can, type Permission } from "@/lib/permissions";
import { currentUser } from "@/server/auth";
import { UserError } from "@/server/errors";
import type { FormState } from "@/types";

/**
 * Wraps every form submission: checks permission, turns UserErrors into a message on the form,
 * refreshes the pages, then goes to the path `work` returns (or stays put if it returns nothing).
 */
export async function run(permission: Permission, work: () => Promise<string | void>): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!can(user.role, permission)) return { error: "You don't have permission to do this." };
  let path: string | void;
  try {
    path = await work();
  } catch (e) {
    if (e instanceof UserError) return { error: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  if (path) redirect(path);
  return { ok: Date.now() };
}
