"use client";

import { useMemo, useState } from "react";
import type { ClientProfile } from "@/lib/types";
import { ageFromDob, STATUS_LABEL, STATUS_COLOR } from "@/lib/types";
import type { ShortlistStatus } from "@/generated/prisma/enums";
import { updateProfileStatus, updateProfileNotes, logout } from "@/app/actions";
import DetailDrawer from "./DetailDrawer";
import Avatar from "./Avatar";
import CityMultiSelect from "./CityMultiSelect";

type SortKey = "name" | "ageAsc" | "ageDesc" | "incomeAsc" | "incomeDesc" | "city";

const ALL_STATUSES: ShortlistStatus[] = ["NONE", "SHORTLISTED", "MAYBE", "REJECTED"];

export default function ProfileBoard({ profiles: initial }: { profiles: ClientProfile[] }) {
  const [profiles, setProfiles] = useState(initial);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [search, setSearch] = useState("");
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [incomeMin, setIncomeMin] = useState("");
  const [incomeMax, setIncomeMax] = useState("");
  const [includeUndisclosed, setIncludeUndisclosed] = useState(true);
  const [categories, setCategories] = useState<Set<string>>(new Set());
  const [statuses, setStatuses] = useState<Set<ShortlistStatus>>(new Set());
  const [cities, setCities] = useState<Set<string>>(new Set());
  const [sortKey, setSortKey] = useState<SortKey>("name");

  const allCategories = useMemo(
    () => Array.from(new Set(profiles.map((p) => p.category))).sort(),
    [profiles]
  );

  const allCities = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of profiles) {
      if (!p.currentCity) continue;
      counts.set(p.currentCity, (counts.get(p.currentCity) || 0) + 1);
    }
    return Array.from(counts, ([city, count]) => ({ city, count })).sort((a, b) =>
      a.city.localeCompare(b.city)
    );
  }, [profiles]);

  const activeFilterCount =
    (ageMin ? 1 : 0) +
    (ageMax ? 1 : 0) +
    (incomeMin ? 1 : 0) +
    (incomeMax ? 1 : 0) +
    (!includeUndisclosed ? 1 : 0) +
    categories.size +
    statuses.size +
    cities.size +
    (sortKey !== "name" ? 1 : 0);

  const filtered = useMemo(() => {
    let list = profiles.filter((p) => {
      if (search) {
        const hay = `${p.name} ${p.currentCity || ""} ${p.education || ""} ${p.occupation || ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      if (categories.size > 0 && !categories.has(p.category)) return false;
      if (statuses.size > 0 && !statuses.has(p.status)) return false;
      if (cities.size > 0 && !(p.currentCity && cities.has(p.currentCity))) return false;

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
  }, [profiles, search, categories, statuses, cities, ageMin, ageMax, incomeMin, incomeMax, includeUndisclosed, sortKey]);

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
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-white to-white">
      <header className="sticky top-0 z-20 border-b border-rose-100 bg-white/95 px-4 py-4 shadow-sm backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
              Shortlist <span className="text-rose-500">💛</span>
            </h1>
            <p className="text-sm font-medium text-neutral-500">
              {filtered.length} of {profiles.length} profiles
            </p>
          </div>
          <form action={logout}>
            <button className="rounded-full px-4 py-2 text-sm font-medium text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700">
              Log out
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {/* Search + filter toggle */}
        <div className="mb-4 flex gap-2">
          <div className="relative flex-1">
            <svg
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, city, occupation…"
              className="w-full rounded-2xl border border-neutral-200 bg-white py-3.5 pl-12 pr-4 text-base shadow-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
          </div>
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className={`relative flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-3.5 text-base font-medium shadow-sm transition ${
              filtersOpen
                ? "border-rose-400 bg-rose-500 text-white"
                : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
            }`}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4h18M6 8h12M10 12h4"
              />
            </svg>
            <span className="hidden sm:inline">Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-bold text-rose-600">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Filter panel */}
        {filtersOpen && (
          <div className="mb-5 grid grid-cols-1 gap-4 rounded-2xl border border-rose-100 bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Current City">
              <CityMultiSelect allCities={allCities} selected={cities} onChange={setCities} />
            </Field>

            <Field label="Sort by">
              <select
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
                className="input"
              >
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
              <label className="mt-2 flex items-center gap-2 text-sm text-neutral-500">
                <input
                  type="checkbox"
                  checked={includeUndisclosed}
                  onChange={(e) => setIncludeUndisclosed(e.target.checked)}
                  className="h-4 w-4"
                />
                Include &quot;not disclosed&quot; income
              </label>
            </Field>

            <Field label="Category">
              <div className="flex flex-wrap gap-2">
                {allCategories.map((c) => (
                  <Chip key={c} active={categories.has(c)} onClick={() => toggleSet(categories, c, setCategories)}>
                    {c}
                  </Chip>
                ))}
              </div>
            </Field>
            <Field label="Status">
              <div className="flex flex-wrap gap-2">
                {ALL_STATUSES.map((s) => (
                  <Chip key={s} active={statuses.has(s)} onClick={() => toggleSet(statuses, s, setStatuses)}>
                    {STATUS_LABEL[s]}
                  </Chip>
                ))}
              </div>
            </Field>
          </div>
        )}

        {/* Cards */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white py-16 text-center text-neutral-400">
            No profiles match these filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => {
              const age = ageFromDob(p.dob);
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedId(p.id)}
                  className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md active:translate-y-0"
                >
                  <Avatar photoFile={p.photoFile} name={p.name} size={88} shape="square" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="truncate text-lg font-semibold text-neutral-900">{p.name}</h3>
                    </div>
                    <p className="text-base text-neutral-500">
                      {age !== null ? `${age} yrs` : "Age unknown"} &middot; {p.currentCity || "—"}
                    </p>
                    <p className="mt-1 truncate text-base text-neutral-600">{p.occupation || "—"}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full px-2.5 py-1 text-sm font-medium ${STATUS_COLOR[p.status]}`}>
                        {STATUS_LABEL[p.status]}
                      </span>
                      {p.monthlyIncome > 0 && (
                        <span className="text-sm font-medium text-neutral-500">
                          ₹{p.monthlyIncome.toLocaleString("en-IN")}/mo
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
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
      <label className="mb-1.5 block text-sm font-medium text-neutral-500">{label}</label>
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
      className={`rounded-full px-3.5 py-2 text-sm font-medium transition ${
        active ? "bg-rose-500 text-white" : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
      }`}
    >
      {children}
    </button>
  );
}
