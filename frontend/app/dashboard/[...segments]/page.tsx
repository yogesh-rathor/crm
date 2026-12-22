"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "../../../lib/api";
import { CURRENCY_OPTIONS, type CurrencyCode, formatMoney, getWorkspaceCurrency } from "../../../lib/money";
import { getUserRole, type UserRole } from "../../../lib/demoAuth";

type SavedRecord = { id: string; name: string; details: string; createdAt: string };

function titleCase(value: string) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toRecord(root: string, value: Record<string, unknown>): SavedRecord {
  if (value.project_id) {
    return {
      id: String(value.id),
      name: `${value.project_code ?? 'PRJ'} — ${value.project_name ?? 'Project'}`,
      details: `${value.dev_code ?? 'DEV'} — ${value.developer_name ?? 'Developer'} · ${value.hours_logged ?? 0} / ${value.hours_allocated ?? 0} hours · ${value.status ?? "assigned"}`,
      createdAt: String(value.created_at ?? ""),
    };
  }
  const name = value.name ?? value.title ?? value.description ?? value.category ?? "Record";
  const amount = typeof value.amount === "number" || typeof value.amount === "string" ? value.amount : 0;
  const currency = typeof value.currency === "string" ? value.currency : getWorkspaceCurrency();
  const details = root === "developers"
    ? value.email ?? (Array.isArray(value.skills) ? value.skills.join(", ") : "")
    : root === "expenses"
      ? `${formatMoney(amount, currency)} ${value.category ?? ""}`.trim()
      : root === "payments"
        ? `${formatMoney(amount, currency)} ${value.type ?? ""}`.trim()
      : value.description ?? "";
  return {
    id: String(value.id),
    name: String(name),
    details: String(details),
    createdAt: String(value.created_at ?? value.date ?? ""),
  };
}

export default function DashboardSectionPage({ params }: { params: { segments: string[] } }) {
  const [records, setRecords] = useState<SavedRecord[]>([]);
  const [recordName, setRecordName] = useState("");
  const [recordDetails, setRecordDetails] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("pending");
  const segments = params.segments;
  const root = segments[0] || "dashboard";
  const sectionName = titleCase(root);
  const sectionPath = `/dashboard/${root}`;
  const subSection = segments[1];
  const isNewRecord = segments[segments.length - 1] === "new";
  const isAssignmentPage = (root === "developers" && subSection === "assignments") || root === "developer-progress";
  const supportsRecords = ["developers", "expenses", "payments", "tasks", "developer-progress"].includes(root);
  const canCreateRecord = supportsRecords && root !== "developer-progress" && (root === "tasks" || userRole === "owner") && (!isAssignmentPage || userRole === "owner");
  const pageTitle = segments
    .filter((segment) => segment !== "new")
    .map(titleCase)
    .join(" ");
  const entityLabel = isAssignmentPage ? "assignment" : root === "expenses" ? "expense" : root === "developers" ? "developer" : root === "payments" ? "payment" : "task";

  useEffect(() => {
    setCurrency(getWorkspaceCurrency());
    setUserRole(getUserRole());
  }, []);

  useEffect(() => {
    if (!supportsRecords || isNewRecord) {
      setLoading(false);
      return;
    }
    const resourcePath = isAssignmentPage ? "/assignments" : `/${root}`;
    api.get<Record<string, unknown>[]>(resourcePath)
      .then((rows) => {
        const category = root === "payments" ? subSection : undefined;
        const filteredRows = category && ["developer", "client", "api", "backend"].includes(category)
          ? rows.filter((row) => String(row.type).toLowerCase() === category)
          : rows;
        setRecords(filteredRows.map((row) => toRecord(root, row)));
      })
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, [isAssignmentPage, isNewRecord, root, subSection, supportsRecords]);

  const saveRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = recordName.trim();
    if (!name) {
      setError("Enter a name before saving.");
      return;
    }

    setError("");
    setSavedMessage("");
    try {
      const body = root === "tasks"
        ? { title: name, description: recordDetails.trim() }
        : root === "payments"
          ? { description: name, type: "Other", amount: Number(recordDetails) || 0, currency }
          : root === "expenses"
            ? { category: name, description: name, amount: Number(recordDetails) || 0, currency }
          : { name, details: recordDetails.trim() };
      await api.post(`/${root}`, body);
      setRecordName("");
      setRecordDetails("");
      setSavedMessage(`${titleCase(entityLabel)} saved.`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : `Unable to save ${entityLabel}.`);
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
        <div className="flex items-center gap-3">
          {isAssignmentPage && canCreateRecord && <Link href={`${sectionPath}/assignments/new`} className="btn-primary">+ Add Assignment</Link>}
          <Link href={sectionPath} className="btn-secondary">Back to {sectionName}</Link>
        </div>
      </div>

      {isNewRecord ? (
        <section className="mt-8 max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold">New {titleCase(entityLabel)}</h2>
          <form onSubmit={saveRecord} className="mt-5 space-y-4">
            <label className="block text-sm font-medium" htmlFor="record-name">
              {root === "developers" ? "Developer name" : root === "expenses" ? "Expense description" : root === "payments" ? "Payment description" : "Task title"}
              <input id="record-name" className="input mt-1" value={recordName} onChange={(event) => setRecordName(event.target.value)} required />
            </label>
            <label className="block text-sm font-medium" htmlFor="record-details">
              {root === "expenses" || root === "payments" ? "Amount" : root === "developers" ? "Email" : "Details"}
              <input id="record-details" className="input mt-1" type={root === "expenses" || root === "payments" ? "number" : "text"} min={root === "expenses" || root === "payments" ? 0 : undefined} step={root === "expenses" || root === "payments" ? "0.01" : undefined} value={recordDetails} onChange={(event) => setRecordDetails(event.target.value)} placeholder="Optional" />
            </label>
            {(root === "expenses" || root === "payments") && <label className="block text-sm font-medium" htmlFor="record-currency">Currency
              <select id="record-currency" className="input mt-1" value={currency} onChange={(event) => setCurrency(event.target.value as CurrencyCode)}>{CURRENCY_OPTIONS.map((option) => <option key={option.code} value={option.code}>{option.label}</option>)}</select>
            </label>}
            <button type="submit" className="btn-primary">Save {titleCase(entityLabel)}</button>
            {savedMessage && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">{savedMessage}</p>}
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          </form>
        </section>
      ) : (
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold">{segments.length > 1 ? `${pageTitle} overview` : `${sectionName} overview`}</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-zinc-400">
            Records shown here are loaded from your StudioCRM workspace.
          </p>
          {canCreateRecord && !isAssignmentPage && <Link href={`${sectionPath}/new`} className="mt-5 inline-flex btn-primary">Add {titleCase(entityLabel)}</Link>}
          {loading ? <p className="mt-6 text-sm text-slate-500 dark:text-zinc-400">Loading records...</p> : null}
          {supportsRecords && !loading && records.length > 0 && (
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
          {supportsRecords && !loading && records.length === 0 && !error && (
            <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm text-slate-600 dark:bg-[#09090B] dark:text-zinc-400">
              <p>No records yet. Use Add {titleCase(entityLabel)} to create one.</p>
              {isAssignmentPage && canCreateRecord && <Link href={`${sectionPath}/assignments/new`} className="mt-3 inline-flex btn-primary">+ Add Assignment</Link>}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
