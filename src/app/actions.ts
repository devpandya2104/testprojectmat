"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import type { ShortlistStatus } from "@/generated/prisma/enums";

export async function updateProfileStatus(id: number, status: ShortlistStatus) {
  await prisma.profile.update({
    where: { id },
    data: { status },
  });
  revalidatePath("/");
}

export async function updateProfileNotes(id: number, notes: string) {
  await prisma.profile.update({
    where: { id },
    data: { notes },
  });
  revalidatePath("/");
}

export async function logout() {
  const { cookies } = await import("next/headers");
  const { redirect } = await import("next/navigation");
  const cookieStore = await cookies();
  cookieStore.delete("shortlist_auth");
  redirect("/login");
}
