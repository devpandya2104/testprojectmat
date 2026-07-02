"use client";

import { useEffect, useState } from "react";
import type { ClientProfile } from "@/lib/types";
import { ageFromDob, formatDob, STATUS_LABEL } from "@/lib/types";
import type { ShortlistStatus } from "@/generated/prisma/enums";
import Avatar from "./Avatar";

const STATUS_OPTIONS: ShortlistStatus[] = ["NONE", "SHORTLISTED", "MAYBE", "REJECTED"];

export default function DetailDrawer({
  profile,
  onClose,
  onStatusChange,
  onNotesSave,
}: {
  profile: ClientProfile;
  onClose: () => void;
  onStatusChange: (id: number, status: ShortlistStatus) => void;
  onNotesSave: (id: number, notes: string) => void;
}) {
  const [notes, setNotes] = useState(profile.notes ?? "");
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    setNotes(profile.notes ?? "");
    setSaved(true);
  }, [profile.id, profile.notes]);

  const age = ageFromDob(profile.dob);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30" onClick={onClose}>
      <div
        className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <Avatar photoFile={profile.photoFile} name={profile.name} size={64} />
            <div>
              <h2 className="text-lg font-semibold text-neutral-900">{profile.name}</h2>
              <p className="text-sm text-neutral-500">
                {age !== null ? `${age} yrs` : "Age unknown"} &middot; {profile.category}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => onStatusChange(profile.id, s)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                profile.status === s
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              {STATUS_LABEL[s]}
            </button>
          ))}
        </div>

        <dl className="space-y-3 text-sm">
          <Row label="Date of Birth" value={formatDob(profile.dob)} />
          <Row label="Current City" value={profile.currentCity || "—"} />
          <Row label="Education" value={profile.education || "—"} />
          <Row label="Occupation" value={profile.occupation || "—"} />
          <Row
            label="Monthly Income"
            value={
              profile.monthlyIncome > 0
                ? `₹${profile.monthlyIncome.toLocaleString("en-IN")}`
                : "Not disclosed"
            }
          />
          <Row label="Marital Status" value={profile.maritalStatus || "—"} />
          <Row label="Category" value={profile.category} />
          {profile.sourcePage && <Row label="Source PDF Page" value={String(profile.sourcePage)} />}
        </dl>

        <div className="mt-6">
          <label className="mb-1 block text-sm font-medium text-neutral-700">Notes</label>
          <textarea
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setSaved(false);
            }}
            rows={4}
            placeholder="Personal notes about this profile…"
            className="w-full rounded-md border border-neutral-300 p-2 text-sm outline-none focus:border-neutral-500"
          />
          <button
            onClick={() => {
              onNotesSave(profile.id, notes);
              setSaved(true);
            }}
            disabled={saved}
            className="mt-2 rounded-md bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40"
          >
            {saved ? "Saved" : "Save notes"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</dt>
      <dd className="text-neutral-800">{value}</dd>
    </div>
  );
}
