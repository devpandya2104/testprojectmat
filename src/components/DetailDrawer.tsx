"use client";

import { useEffect, useState } from "react";
import type { ClientProfile } from "@/lib/types";
import { ageFromDob, formatDob, STATUS_LABEL } from "@/lib/types";
import type { ShortlistStatus } from "@/generated/prisma/enums";
import Avatar from "./Avatar";
import PhotoLightbox from "./PhotoLightbox";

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
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setNotes(profile.notes ?? "");
    setSaved(true);
  }, [profile.id, profile.notes]);

  const age = ageFromDob(profile.dob);

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/40 sm:p-4" onClick={onClose}>
      <div
        className="flex h-full w-full flex-col overflow-y-auto bg-white shadow-xl sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <h2 className="text-lg font-semibold text-neutral-400">Profile</h2>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-2xl leading-none text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="px-5 py-5">
          <div className="flex flex-col items-center text-center">
            {profile.photoFile ? (
              <button
                onClick={() => setLightboxOpen(true)}
                className="group relative"
                aria-label="View larger photo"
              >
                <Avatar photoFile={profile.photoFile} name={profile.name} size={160} shape="square" />
                <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white shadow-sm transition group-hover:bg-black/75">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16zM11 8v6M8 11h6"
                    />
                  </svg>
                </span>
              </button>
            ) : (
              <Avatar photoFile={profile.photoFile} name={profile.name} size={160} shape="square" />
            )}
            <h2 className="mt-4 text-2xl font-bold text-neutral-900">{profile.name}</h2>
            <p className="text-lg text-neutral-500">
              {age !== null ? `${age} yrs` : "Age unknown"} &middot; {profile.category}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                onClick={() => onStatusChange(profile.id, s)}
                className={`rounded-full px-4 py-2.5 text-base font-medium transition ${
                  profile.status === s
                    ? "bg-rose-500 text-white shadow-sm"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {STATUS_LABEL[s]}
              </button>
            ))}
          </div>

          <dl className="mt-6 space-y-4 rounded-2xl bg-neutral-50 p-4 text-base">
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
            <label className="mb-2 block text-base font-medium text-neutral-700">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => {
                setNotes(e.target.value);
                setSaved(false);
              }}
              rows={4}
              placeholder="Personal notes about this profile…"
              className="w-full rounded-xl border border-neutral-300 p-3 text-base outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
            />
            <button
              onClick={() => {
                onNotesSave(profile.id, notes);
                setSaved(true);
              }}
              disabled={saved}
              className="mt-3 w-full rounded-xl bg-neutral-900 py-3 text-base font-medium text-white disabled:opacity-40 sm:w-auto sm:px-5"
            >
              {saved ? "Saved" : "Save notes"}
            </button>
          </div>
        </div>
      </div>

      {lightboxOpen && profile.photoFile && (
        <PhotoLightbox
          src={`/api/photo/${profile.photoFile}`}
          alt={profile.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm font-medium uppercase tracking-wide text-neutral-400">{label}</dt>
      <dd className="text-neutral-800">{value}</dd>
    </div>
  );
}
