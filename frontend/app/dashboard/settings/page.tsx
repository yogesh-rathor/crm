"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { clearAuthSession, isUserRole, type UserRole } from "../../../lib/demoAuth";
import { api } from "../../../lib/api";
import { useTheme } from "../../components/ThemeToggle";
import { CURRENCY_OPTIONS, type CurrencyCode, setWorkspaceCurrency } from "../../../lib/money";

type SettingsData = {
  workspaceName: string;
  currency: CurrencyCode;
  dateFormat: string;
  timezone: string;
  notifications: {
    email: boolean;
    leads: boolean;
    payments: boolean;
    tasks: boolean;
  };
};
type ProfileData = { name: string; email: string };
type WorkspaceUser = { id: string; user_code?: string | null; dev_code?: string | null; email: string; full_name: string | null; role: UserRole; created_at: string };

const ROLE_OPTIONS: UserRole[] = ["owner", "sales", "developer", "pending"];

const DEFAULT_SETTINGS: SettingsData = {
  workspaceName: "StudioCRM",
  currency: "INR",
  dateFormat: "DD/MM/YYYY",
  timezone: "Asia/Kolkata",
  notifications: { email: true, leads: true, payments: true, tasks: true },
};

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition-colors focus:border-blue-600 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100";

const roleBadgeClass: Record<UserRole, string> = {
  owner: "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300",
  sales: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
  developer: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
};

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [users, setUsers] = useState<WorkspaceUser[]>([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState("");
  const [savingRoleId, setSavingRoleId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get<{ preferences?: Partial<SettingsData> }>("/settings"),
      api.get<ProfileData>("/settings/profile"),
    ])
      .then(([saved, profile]) => {
        const preferences = saved.preferences || {};
        setSettings({
          ...DEFAULT_SETTINGS,
          ...preferences,
          notifications: { ...DEFAULT_SETTINGS.notifications, ...preferences.notifications },
        });
        setWorkspaceCurrency(preferences.currency || DEFAULT_SETTINGS.currency);
        setName(profile.name);
        setEmail(profile.email);
      })
      .catch((loadError: Error) => setError(loadError.message))
      .finally(() => setReady(true));

    api.get<WorkspaceUser[]>("/users")
      .then(setUsers)
      .catch((loadError: Error) => setTeamError(loadError.message))
      .finally(() => setTeamLoading(false));
  }, []);

  const saveSettings = async (next: SettingsData) => {
    setSettings(next);
    setError("");
    try {
      await api.put("/settings", { preferences: next });
      setWorkspaceCurrency(next.currency);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save workspace preferences.");
    }
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileMessage("");
    try {
      const profile = await api.put<ProfileData>("/settings/profile", { name: name.trim(), email });
      setName(profile.name);
      setEmail(profile.email);
      setProfileMessage("Profile changes saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save profile changes.");
    }
  };

  const updateSetting = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    void saveSettings({ ...settings, [key]: value });
  };

  const updateNotification = (key: keyof SettingsData["notifications"], checked: boolean) => {
    void saveSettings({ ...settings, notifications: { ...settings.notifications, [key]: checked } });
  };

  const changePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage("");
    setError("");
    if (newPassword.length < 5) {
      setPasswordMessage("Your new password must be at least 5 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New password and confirmation do not match.");
      return;
    }
    try {
      await api.put("/settings/password", { current_password: currentPassword, new_password: newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Password updated.");
    } catch (saveError) {
      setPasswordMessage(saveError instanceof Error ? saveError.message : "Unable to update password.");
    }
  };

  const changeUserRole = async (userId: string, value: string) => {
    if (!isUserRole(value)) return;
    setTeamError("");
    setSavingRoleId(userId);
    try {
      const updated = await api.put<WorkspaceUser>(`/users/${encodeURIComponent(userId)}/role`, { role: value });
      setUsers((current) => current.map((user) => user.id === userId ? { ...user, role: updated.role } : user));
    } catch (saveError) {
      setTeamError(saveError instanceof Error ? saveError.message : "Unable to update this user's role.");
    } finally {
      setSavingRoleId(null);
    }
  };

  const signOut = () => {
    clearAuthSession();
    router.replace("/auth/login");
  };

  const toggleClass =
    "h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-600 dark:border-zinc-600";

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-zinc-900 transition-colors dark:bg-[#09090B] dark:text-zinc-100 sm:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage your profile, workspace, notifications, and security.
          </p>
        </header>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <section id="team-roles" className="scroll-mt-6 space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Team &amp; Role Management</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Assign workspace access. New accounts remain pending until approved.</p>
          </div>
          {teamError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{teamError}</p>}
          {teamLoading ? <p className="py-4 text-sm text-zinc-500 dark:text-zinc-400">Loading team members...</p> : users.length === 0 ? (
            <p className="py-4 text-sm text-zinc-500 dark:text-zinc-400">No workspace users found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[32rem] text-left text-sm">
                <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500 dark:border-[#27272A] dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-3 font-semibold">User</th>
                    <th className="px-3 py-3 font-semibold">Readable ID</th>
                    <th className="px-3 py-3 font-semibold">Joined</th>
                    <th className="px-3 py-3 font-semibold">Workspace Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-[#27272A]">
                  {users.map((user) => (
                    <tr key={user.id}>
                      <td className="px-3 py-3">
                        <span className="block font-medium">{user.full_name || "New user"}</span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">{user.email}</span>
                      </td>
                      <td className="px-3 py-3"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-zinc-800 dark:text-zinc-300">{user.role === "developer" ? user.dev_code || user.user_code || "—" : user.user_code || "—"}</span></td>
                      <td className="px-3 py-3 text-zinc-500 dark:text-zinc-400">
                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${roleBadgeClass[user.role]}`}>{user.role}</span>
                          <select
                            aria-label={`Assign role for ${user.email}`}
                            className={`${inputClass} mt-0 w-36`}
                            value={user.role}
                            disabled={savingRoleId === user.id}
                            onChange={(event) => void changeUserRole(user.id, event.target.value)}
                          >
                            {ROLE_OPTIONS.map((role) => <option key={role} value={role}>{role[0].toUpperCase() + role.slice(1)}</option>)}
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Profile</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Update your account name.</p>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <label className="block text-sm font-medium" htmlFor="profile-name">
              Name
              <input id="profile-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required disabled={!ready} />
            </label>
            <label className="block text-sm font-medium" htmlFor="profile-email">
              Email
              <input id="profile-email" className={inputClass} type="email" value={email} readOnly disabled={!ready} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="btn-primary" disabled={!ready}>Save Changes</button>
              {profileMessage && <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">{profileMessage}</p>}
            </div>
          </form>
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Workspace Preferences</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Preferences are saved to your workspace.</p>
          </div>
          <label className="block text-sm font-medium" htmlFor="workspace-name">
            Workspace Name
            <input id="workspace-name" className={inputClass} value={settings.workspaceName} disabled={!ready} onChange={(event) => setSettings({ ...settings, workspaceName: event.target.value })} onBlur={() => void saveSettings(settings)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium" htmlFor="currency">
              Default Currency
              <select id="currency" className={inputClass} value={settings.currency} disabled={!ready} onChange={(event) => updateSetting("currency", event.target.value as SettingsData["currency"])}>
                {CURRENCY_OPTIONS.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium" htmlFor="date-format">
              Date Format
              <select id="date-format" className={inputClass} value={settings.dateFormat} disabled={!ready} onChange={(event) => updateSetting("dateFormat", event.target.value)}>
                <option>DD/MM/YYYY</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium" htmlFor="timezone">
            Timezone
            <select id="timezone" className={inputClass} value={settings.timezone} disabled={!ready} onChange={(event) => updateSetting("timezone", event.target.value)}>
              <option value="Asia/Kolkata">Asia/Kolkata (UTC+05:30)</option>
              <option value="UTC">UTC</option>
              <option value="America/New_York">America/New_York</option>
              <option value="Europe/London">Europe/London</option>
            </select>
          </label>
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Notifications</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Choose which updates you want to receive.</p>
          </div>
          {([
            ["email", "Email notifications"],
            ["leads", "Lead alerts"],
            ["payments", "Payment updates"],
            ["tasks", "Task reminders"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center justify-between gap-4 border-t border-zinc-100 pt-3 text-sm dark:border-[#27272A]">
              <span>{label}</span>
              <input type="checkbox" className={toggleClass} checked={settings.notifications[key]} disabled={!ready} onChange={(event) => updateNotification(key, event.target.checked)} />
            </label>
          ))}
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Security</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Update your account password or sign out.</p>
          </div>
          <form onSubmit={changePassword} className="space-y-4">
            <label className="block text-sm font-medium" htmlFor="current-password">
              Current Password
              <input id="current-password" className={inputClass} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium" htmlFor="new-password">
                New Password
                <input id="new-password" className={inputClass} type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
              </label>
              <label className="block text-sm font-medium" htmlFor="confirm-password">
                Confirm New Password
                <input id="confirm-password" className={inputClass} type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required />
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" className="btn-secondary" disabled={!ready}>Update Password</button>
              {passwordMessage && <p role="status" className="text-sm text-zinc-600 dark:text-zinc-300">{passwordMessage}</p>}
            </div>
          </form>
          <div className="border-t border-zinc-100 pt-4 dark:border-[#27272A]">
            <button type="button" onClick={signOut} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700">
              Sign Out
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <h2 className="text-lg font-semibold">Appearance</h2>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Theme</p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">Currently: {theme === "dark" ? "Dark" : "Light"}</p>
            </div>
            <button type="button" onClick={toggleTheme} className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-slate-100 px-4 py-2 text-sm transition-colors hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700">
              {theme === "dark" ? <><Sun className="h-4 w-4" />Switch to Light</> : <><Moon className="h-4 w-4" />Switch to Dark</>}
            </button>
          </div>
          <div className="flex items-center gap-3 border-t border-zinc-100 pt-4 dark:border-[#27272A]">
            <span className="h-6 w-6 rounded-full bg-[#2563eb]" aria-hidden="true" />
            <p className="text-sm text-zinc-600 dark:text-zinc-300">Primary accent color: Blue (#2563eb)</p>
          </div>
        </section>
      </div>
    </div>
  );
}
