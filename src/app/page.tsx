import { prisma } from "@/lib/prisma";
import ProfileBoard from "@/components/ProfileBoard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const profiles = await prisma.profile.findMany({
    orderBy: { dob: "desc" },
  });

  const serialized = profiles.map((p) => ({
    ...p,
    dob: p.dob ? p.dob.toISOString() : null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }));

  return <ProfileBoard profiles={serialized} />;
}
