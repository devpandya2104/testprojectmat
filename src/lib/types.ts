import type { ShortlistStatus } from "@/generated/prisma/enums";

export type ClientProfile = {
  id: number;
  name: string;
  dob: string | null;
  currentCity: string | null;
  education: string | null;
  occupation: string | null;
  monthlyIncome: number;
  monthlyIncomeRaw: string | null;
  maritalStatus: string | null;
  category: string;
  sourcePage: number | null;
  photoFile: string | null;
  status: ShortlistStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export function ageFromDob(dob: string | null): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getUTCFullYear() - birth.getUTCFullYear();
  const hasHadBirthdayThisYear =
    now.getUTCMonth() > birth.getUTCMonth() ||
    (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() >= birth.getUTCDate());
  if (!hasHadBirthdayThisYear) age--;
  return age;
}

export function formatDob(dob: string | null): string {
  if (!dob) return "Unknown";
  const d = new Date(dob);
  if (isNaN(d.getTime())) return "Unknown";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

export const STATUS_LABEL: Record<ShortlistStatus, string> = {
  NONE: "Unreviewed",
  SHORTLISTED: "Shortlisted",
  MAYBE: "Maybe",
  REJECTED: "Rejected",
};

export const STATUS_COLOR: Record<ShortlistStatus, string> = {
  NONE: "bg-neutral-100 text-neutral-600",
  SHORTLISTED: "bg-green-100 text-green-700",
  MAYBE: "bg-amber-100 text-amber-700",
  REJECTED: "bg-red-100 text-red-700",
};
