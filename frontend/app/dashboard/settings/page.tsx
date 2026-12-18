"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { clearAuthSession, DEMO_EMAIL, updateDemoPassword } from "../../../lib/demoAuth";
import { useTheme } from "../../components/ThemeToggle";

type SettingsData = {
  workspaceName: string;
  currency: "INR" | "USD";
  dateFormat: string;
  timezone: string;
  notifications: {
    email: boolean;
    leads: boolean;
    payments: boolean;
    tasks: boolean;
  };
};

const STORAGE_KEY = "studio_crm_settings";
const DEFAULT_SETTINGS: SettingsData = {
  workspaceName: "StudioCRM",
  currency: "INR",
  dateFormat: "DD/MM/YYYY",
  timezone: "Asia/Kolkata",
  notifications: { email: true, leads: true, payments: true, tasks: true },
};

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-slate-50 px-3 py-2 text-sm text-zinc-900 outline-none transition-colors focus:border-blue-600 dark:border-[#27272A] dark:bg-[#09090B] dark:text-zinc-100";

export default function SettingsPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [name, setName] = useState("Demo User");
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_KEY);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings) as Partial<SettingsData> & {
        notifications?: Partial<SettingsData["notifications"]>;
      };
      setSettings({
        ...DEFAULT_SETTINGS,
        ...parsed,
        notifications: { ...DEFAULT_SETTINGS.notifications, ...parsed.notifications },
      });
    }

    const user = localStorage.getItem("user");
    if (user) {
      const parsedUser = JSON.parse(user) as { name?: string; email?: string };
      setName(parsedUser.name || "Demo User");
      setEmail(parsedUser.email || DEMO_EMAIL);
    }
    setReady(true);
  }, []);

  const saveSettings = (next: SettingsData) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSettings(next);
  };

  const saveProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextName = name.trim();
    const nextEmail = email.trim().toLowerCase();
    if (!nextName || !nextEmail) {
      setProfileMessage("Enter your name and a valid email address.");
      return;
    }

    const savedSettings = localStorage.getItem(STORAGE_KEY);
    const stored = savedSettings ? JSON.parse(savedSettings) : {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, name: nextName, email: nextEmail }));
    localStorage.setItem("user", JSON.stringify({ name: nextName, email: nextEmail }));
    setName(nextName);
    setEmail(nextEmail);
    setProfileMessage("Profile changes saved.");
  };

  const updateSetting = <K extends keyof SettingsData>(key: K, value: SettingsData[K]) => {
    const next = { ...settings, [key]: value };
    saveSettings(next);
  };

  const updateNotification = (key: keyof SettingsData["notifications"], checked: boolean) => {
    updateSetting("notifications", { ...settings.notifications, [key]: checked });
  };

  const changePassword = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordMessage("");
    if (newPassword.length < 5) {
      setPasswordMessage("Your new password must be at least 5 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New password and confirmation do not match.");
      return;
    }
    if (!updateDemoPassword(currentPassword, newPassword)) {
      setPasswordMessage("Current password is incorrect.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordMessage("Password updated. Use it the next time you sign in.");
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

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Profile</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Update your account name and email.</p>
          </div>
          <form onSubmit={saveProfile} className="space-y-4">
            <label className="block text-sm font-medium" htmlFor="profile-name">
              Name
              <input id="profile-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} required disabled={!ready} />
            </label>
            <label className="block text-sm font-medium" htmlFor="profile-email">
              Email
              <input id="profile-email" className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={!ready} />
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
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">These preferences are saved in this browser.</p>
          </div>
          <label className="block text-sm font-medium" htmlFor="workspace-name">
            Workspace Name
            <input id="workspace-name" className={inputClass} value={settings.workspaceName} disabled={!ready} onChange={(event) => updateSetting("workspaceName", event.target.value)} />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium" htmlFor="currency">
              Default Currency
              <select id="currency" className={inputClass} value={settings.currency} disabled={!ready} onChange={(event) => updateSetting("currency", event.target.value as SettingsData["currency"])}>
                <option value="INR">INR - Indian Rupee</option>
                <option value="USD">USD - US Dollar</option>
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
              <input
                type="checkbox"
                className={toggleClass}
                checked={settings.notifications[key]}
                disabled={!ready}
                onChange={(event) => updateNotification(key, event.target.checked)}
              />
            </label>
          ))}
        </section>

        <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-[#27272A] dark:bg-[#111114]">
          <div>
            <h2 className="text-lg font-semibold">Security</h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">Update your local demo password or sign out.</p>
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
              <button type="submit" className="btn-secondary">Update Password</button>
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
