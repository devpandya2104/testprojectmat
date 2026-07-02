"use client";

import { useMemo, useState } from "react";
import type { ClientProfile } from "@/lib/types";
import { ageFromDob, STATUS_LABEL, STATUS_COLOR } from "@/lib/types";
import type { ShortlistStatus } from "@/generated/prisma/enums";
import { updateProfileStatus, updateProfileNotes, logout } from "@/app/actions";
import DetailDrawer from "./DetailDrawer";
import Avatar from "./Avatar";

type SortKey = "name" | "ageAsc" | "ageDesc" | "incomeAsc" | "incomeDesc" | "city";

const ALL_STATUSES: ShortlistStatus[] = ["NONE", "SHORTLISTED", "MAYBE", "REJECTED"];

export default function ProfileBoard({ profiles: initial }: { profiles: ClientProfile[] }) {
  const [profiles, setProfiles] = useState(initial);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [keyword, setKeyword] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [incomeMin, setIncomeMin] = useState("");
  const [incomeMax, setIncomeMax] = useState("");
  const [includeUndisclosed, setIncludeUndisclosed] = useState(true);
  const [categories, setCategories] = useState<Set<string>>(new Set());
  const [statuses, setStatuses] = useState<Set<ShortlistStatus>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("name");

  const allCategories = useMemo(
    () => Array.from(new Set(profiles.map((p) => p.category))).sort(),
    [profiles]
  );

  const filtered = useMemo(() => {
    let list = profiles.filter((p) => {
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (city && !(p.currentCity || "").toLowerCase().includes(city.toLowerCase())) return false;
      if (keyword) {
        const hay = `${p.education || ""} ${p.occupation || ""}`.toLowerCase();
        if (!hay.includes(keyword.toLowerCase())) return false;
      }
      if (categories.size > 0 && !categories.has(p.category)) return false;
      if (statuses.size > 0 && !statuses.has(p.status)) return false;

      const age = ageFromDob(p.dob);
      if (ageMin && (age === null || age < Number(ageMin))) return false;
      if (ageMax && (age === null || age > Number(ageMax))) return false;

      if (!includeUndisclosed && p.monthlyIncome === 0) return false;
      if (incomeMin && p.monthlyIncome < Number(incomeMin)) return false;
      if (incomeMax && p.monthlyIncome > 0 && p.monthlyIncome > Number(incomeMax)) return false;

      return true;
    });

    list = [...list].sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.name.localeCompare(b.name);
        case "ageAsc":
          return (ageFromDob(a.dob) ?? 999) - (ageFromDob(b.dob) ?? 999);
        case "ageDesc":
          return (ageFromDob(b.dob) ?? -1) - (ageFromDob(a.dob) ?? -1);
        case "incomeAsc":
          return a.monthlyIncome - b.monthlyIncome;
        case "incomeDesc":
          return b.monthlyIncome - a.monthlyIncome;
        case "city":
          return (a.currentCity || "").localeCompare(b.currentCity || "");
        default:
          return 0;
      }
    });

    return list;
  }, [profiles, search, city, keyword, categories, statuses, ageMin, ageMax, incomeMin, incomeMax, includeUndisclosed, sortKey]);

  const selected = profiles.find((p) => p.id === selectedId) || null;

  function toggleSet<T>(set: Set<T>, value: T, setter: (s: Set<T>) => void) {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  }

  function handleStatusChange(id: number, status: ShortlistStatus) {
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
    updateProfileStatus(id, status).catch(console.error);
  }

  function handleNotesSave(id: number, notes: string) {
    setProfiles((prev) => prev.map((p) => (p.id === id ? { ...p, notes } : p)));
    updateProfileNotes(id, notes).catch(console.error);
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">Shortlist</h1>
            <p className="text-sm text-neutral-500">
              {filtered.length} of {profiles.length} profiles
            </p>
          </div>
          <form action={logout}>
            <button className="text-sm text-neutral-400 hover:text-neutral-700">Log out</button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-6">
        {/* Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Name">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name…"
              className="input"
            />
          </Field>
          <Field label="Current City">
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Ahmedabad, Canada…"
              className="input"
            />
          </Field>
          <Field label="Education / Occupation">
            <input
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g. MBBS, Software…"
              className="input"
            />
          </Field>
          <Field label="Sort by">
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className="input">
              <option value="name">Name (A-Z)</option>
              <option value="ageAsc">Age (youngest first)</option>
              <option value="ageDesc">Age (oldest first)</option>
              <option value="incomeDesc">Income (high to low)</option>
              <option value="incomeAsc">Income (low to high)</option>
              <option value="city">City (A-Z)</option>
            </select>
          </Field>

          <Field label="Age range">
            <div className="flex gap-2">
              <input
                type="number"
                value={ageMin}
                onChange={(e) => setAgeMin(e.target.value)}
                placeholder="Min"
                className="input"
              />
              <input
                type="number"
                value={ageMax}
                onChange={(e) => setAgeMax(e.target.value)}
                placeholder="Max"
                className="input"
              />
            </div>
          </Field>
          <Field label="Monthly income range (₹)">
            <div className="flex gap-2">
              <input
                type="number"
                value={incomeMin}
                onChange={(e) => setIncomeMin(e.target.value)}
                placeholder="Min"
                className="input"
              />
              <input
                type="number"
                value={incomeMax}
                onChange={(e) => setIncomeMax(e.target.value)}
                placeholder="Max"
                className="input"
              />
            </div>
            <label className="mt-1 flex items-center gap-1.5 text-xs text-neutral-500">
              <input
                type="checkbox"
                checked={includeUndisclosed}
                onChange={(e) => setIncludeUndisclosed(e.target.checked)}
              />
              Include &quot;not disclosed&quot; income
            </label>
          </Field>

          <Field label="Category">
            <div className="flex flex-wrap gap-1.5">
              {allCategories.map((c) => (
                <Chip
                  key={c}
                  active={categories.has(c)}
                  onClick={() => toggleSet(categories, c, setCategories)}
                >
                  {c}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="Status">
            <div className="flex flex-wrap gap-1.5">
              {ALL_STATUSES.map((s) => (
                <Chip
                  key={s}
                  active={statuses.has(s)}
                  onClick={() => toggleSet(statuses, s, setStatuses)}
                >
                  {STATUS_LABEL[s]}
                </Chip>
              ))}
            </div>
          </Field>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3"></th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Age</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Occupation</th>
                <th className="px-4 py-3">Income</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className="cursor-pointer border-t border-neutral-100 hover:bg-neutral-50"
                >
                  <td className="px-4 py-2">
                    <Avatar photoFile={p.photoFile} name={p.name} size={36} />
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-900">{p.name}</td>
                  <td className="px-4 py-3 text-neutral-600">{ageFromDob(p.dob) ?? "—"}</td>
                  <td className="px-4 py-3 text-neutral-600">{p.currentCity || "—"}</td>
                  <td className="max-w-[220px] truncate px-4 py-3 text-neutral-600">
                    {p.occupation || "—"}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">
                    {p.monthlyIncome > 0 ? `₹${p.monthlyIncome.toLocaleString("en-IN")}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{p.category}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLOR[p.status]}`}>
                      {STATUS_LABEL[p.status]}
                    </span>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-neutral-400">
                    No profiles match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <DetailDrawer
          profile={selected}
          onClose={() => setSelectedId(null)}
          onStatusChange={handleStatusChange}
          onNotesSave={handleNotesSave}
        />
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-neutral-500">{label}</label>
      {children}
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
        active ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
      }`}
    >
      {children}
    </button>
  );
}
