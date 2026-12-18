"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

type SavedRecord = { id: string; name: string; details: string; createdAt: string };

function titleCase(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export default function DashboardSectionPage({ params }: { params: { segments: string[] } }) {
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [recordName, setRecordName] = useState("");
  const [recordDetails, setRecordDetails] = useState("");
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const segments = params.segments;
  const root = segments[0] || "dashboard";
  const sectionName = titleCase(root);
  const sectionPath = `/dashboard/${root}`;
  const isNewRecord = segments[segments.length - 1] === "new";
  const supportsLocalRecords = root === "developers" || root === "expenses";
  const storageKey = `studio_crm_records_${root}`;
  const pageTitle = segments
    .filter((segment) => segment !== "new")
    .map(titleCase)
    .join(" ");
  const entityLabel = root === "expenses" ? "expense" : root === "developers" ? "developer" : "record";

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      setRecords(stored ? JSON.parse(stored) as SavedRecord[] : []);
    } catch (storageError) {
      console.error("Unable to load saved workspace records.", storageError);
      setError("Saved records could not be loaded from this browser.");
    }
  }, [storageKey]);

  const saveRecord = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = recordName.trim();
    if (!name) {
      setError("Enter a name before saving.");
      return;
    }

    const nextRecords = [
      { id: `${Date.now()}`, name, details: recordDetails.trim(), createdAt: new Date().toLocaleDateString() },
      ...records,
    ];
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextRecords));
      setRecords(nextRecords);
      setRecordName("");
      setRecordDetails("");
      setError("");
      setSavedMessage(`${titleCase(entityLabel)} saved to this browser.`);
    } catch (storageError) {
      console.error("Unable to save workspace record.", storageError);
      setError("The record could not be saved. Check browser storage and try again.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8 text-slate-900 dark:bg-[#09090B] dark:text-zinc-100 sm:px-10">
      <p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-blue-700">{sectionName}</p>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{isNewRecord ? `Add ${titleCase(entityLabel)}` : pageTitle}</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
            {isNewRecord
              ? `Create a ${entityLabel} record for your StudioCRM workspace.`
              : `Workspace ${sectionName.toLowerCase()} details and related activity.`}
          </p>
        </div>
        <Link href={sectionPath} className="btn-secondary">Back to {sectionName}</Link>
      </div>

      {isNewRecord ? (
        <section className="mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold">New {titleCase(entityLabel)}</h2>
          <form onSubmit={saveRecord} className="mt-5 space-y-4">
            <label className="block text-sm font-medium" htmlFor="record-name">
              {root === "developers" ? "Developer name" : root === "expenses" ? "Expense description" : "Name"}
              <input id="record-name" className="input mt-1" value={recordName} onChange={(event) => setRecordName(event.target.value)} required />
            </label>
            <label className="block text-sm font-medium" htmlFor="record-details">
              {root === "expenses" ? "Amount or category" : root === "developers" ? "Role or email" : "Details"}
              <input id="record-details" className="input mt-1" value={recordDetails} onChange={(event) => setRecordDetails(event.target.value)} placeholder="Optional" />
            </label>
            <button type="submit" className="btn-primary">Save {titleCase(entityLabel)}</button>
            {savedMessage && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">{savedMessage}</p>}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          </form>
        </section>
      ) : (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold">{segments.length > 1 ? `${pageTitle} overview` : `${sectionName} overview`}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-zinc-400">
            This section is ready for workspace records. Add and manage information here; records created in this demo are saved locally in your browser.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {supportsLocalRecords && <Link href={`${sectionPath}/new`} className="btn-primary">Add {titleCase(entityLabel)}</Link>}
            <Link href="/dashboard/settings" className="btn-secondary">Workspace settings</Link>
          </div>
          {supportsLocalRecords && records.length > 0 && (
            <ul className="mt-6 divide-y divide-slate-100 dark:divide-[#27272A]">
              {records.map((record) => (
                <li key={record.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <span className="font-medium">{record.name}<span className="ml-2 text-sm font-normal text-slate-500 dark:text-zinc-400">{record.details}</span></span>
                  <time className="text-xs text-slate-500 dark:text-zinc-400">{record.createdAt}</time>
                </li>
              ))}
            </ul>
          )}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
          {supportsLocalRecords && records.length === 0 && <p className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-[#09090B] dark:text-zinc-400">No local records yet. Use Add {titleCase(entityLabel)} to create one.</p>}
        </section>
      )}
    </div>
  );
}
