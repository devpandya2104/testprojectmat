import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import raw from "./profiles-source.json";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

type RawProfile = {
  name: string;
  dob: string | null;
  currentCity: string | null;
  education: string | null;
  occupation: string | null;
  monthlyIncomeRaw: string | null;
  maritalStatus: string | null;
  category: string;
  sourcePage: number;
  photoFile: string | null;
};

function parseDob(s: string | null): Date | null {
  if (!s) return null;
  const m = s.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
  if (!m) return null;
  const [, d, mo, y] = m;
  const date = new Date(Date.UTC(+y, +mo - 1, +d));
  return isNaN(date.getTime()) ? null : date;
}

function parseIncome(s: string | null): number {
  if (!s) return 0;
  const n = parseInt(s.replace(/[^0-9]/g, ""), 10);
  return isNaN(n) ? 0 : n;
}

function titleCaseCategory(c: string): string {
  const upper = c.trim().toUpperCase();
  if (upper === "NRI") return "NRI";
  if (upper.includes("GOVERNMENT")) return "Government Employee";
  return "General";
}

async function main() {
  const profiles = raw as RawProfile[];

  await prisma.profile.deleteMany();

  for (const p of profiles) {
    await prisma.profile.create({
      data: {
        name: p.name,
        dob: parseDob(p.dob),
        currentCity: p.currentCity,
        education: p.education,
        occupation: p.occupation,
        monthlyIncome: parseIncome(p.monthlyIncomeRaw),
        monthlyIncomeRaw: p.monthlyIncomeRaw,
        maritalStatus: p.maritalStatus,
        category: titleCaseCategory(p.category),
        sourcePage: p.sourcePage,
        photoFile: p.photoFile,
      },
    });
  }

  console.log(`Seeded ${profiles.length} profiles.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
