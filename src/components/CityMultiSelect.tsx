"use client";

import { useMemo, useState } from "react";

export default function CityMultiSelect({
  allCities,
  selected,
  onChange,
}: {
  allCities: { city: string; count: number }[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => allCities.filter((c) => c.city.toLowerCase().includes(query.toLowerCase())),
    [allCities, query]
  );

  function toggle(city: string) {
    const next = new Set(selected);
    if (next.has(city)) next.delete(city);
    else next.add(city);
    onChange(next);
  }

  const label =
    selected.size === 0
      ? "Any city"
      : selected.size === 1
        ? [...selected][0]
        : `${selected.size} cities selected`;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="input flex items-center justify-between gap-2 text-left"
      >
        <span className={`truncate ${selected.size ? "text-neutral-900" : "text-neutral-400"}`}>
          {label}
        </span>
        <svg
          className="h-5 w-5 shrink-0 text-neutral-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-md flex-col rounded-t-3xl bg-white shadow-xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-100 p-4">
              <h3 className="text-lg font-semibold text-neutral-900">Select cities</h3>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full text-2xl leading-none text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
              >
                ✕
              </button>
            </div>

            <div className="p-4 pb-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cities…"
                autoFocus
                className="input"
              />
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-2">
              {filtered.map(({ city, count }) => (
                <label
                  key={city}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-neutral-50"
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selected.has(city)}
                      onChange={() => toggle(city)}
                      className="h-5 w-5 accent-rose-500"
                    />
                    <span className="text-base text-neutral-800">{city}</span>
                  </span>
                  <span className="text-sm text-neutral-400">{count}</span>
                </label>
              ))}
              {filtered.length === 0 && (
                <p className="p-6 text-center text-neutral-400">No cities match &quot;{query}&quot;.</p>
              )}
            </div>

            <div className="flex gap-2 border-t border-neutral-100 p-4">
              <button
                onClick={() => onChange(new Set())}
                className="flex-1 rounded-xl bg-neutral-100 py-3 text-base font-medium text-neutral-600 hover:bg-neutral-200"
              >
                Clear
              </button>
              <button
                onClick={() => setOpen(false)}
                className="flex-1 rounded-xl bg-rose-500 py-3 text-base font-medium text-white hover:bg-rose-600"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
