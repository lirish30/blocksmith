"use client";

import { useState } from "react";
import { Button, Card, Input } from "@blocksmith/ui";

type Settings = {
  name: string;
  email: string;
  defaultArchitecture: "block_theme" | "hybrid_acf" | "classic";
  exportReadyEmails: boolean;
  productUpdates: boolean;
};

export function AccountSettingsForm({
  initial,
  hasPasswordProvider
}: {
  initial: Settings;
  hasPasswordProvider: boolean;
}) {
  const [profile, setProfile] = useState<Settings>(initial);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [pwd, setPwd] = useState({
    current: "",
    next: "",
    confirm: ""
  });
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profile.name,
          defaultArchitecture: profile.defaultArchitecture,
          exportReadyEmails: profile.exportReadyEmails,
          productUpdates: profile.productUpdates
        })
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "Failed to save");
      }
      setProfileMsg("Saved");
    } catch (err) {
      setProfileMsg(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingProfile(false);
    }
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg(null);
    if (pwd.next !== pwd.confirm) {
      setPwdMsg("Passwords do not match");
      return;
    }
    if (pwd.next.length < 8) {
      setPwdMsg("New password must be at least 8 characters");
      return;
    }
    setSavingPwd(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: pwd.current,
          newPassword: pwd.next
        })
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        throw new Error(body.error ?? "Failed to update password");
      }
      setPwd({ current: "", next: "", confirm: "" });
      setPwdMsg("Password updated");
    } catch (err) {
      setPwdMsg(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <>
      <Card>
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-bs-full border border-bs-border bg-bs-surface-3">
            <span className="text-sm font-semibold text-bs-accent">
              {initial.name.slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-bs-text-primary">
              Profile
            </h2>
            <p className="text-sm text-bs-text-secondary">
              This profile appears in team membership, invites, and client
              approval activity.
            </p>
          </div>
        </div>
        <form
          className="mt-5 grid gap-4 md:grid-cols-2"
          onSubmit={(e) => void saveProfile(e)}
        >
          <label className="grid gap-2 text-sm">
            Name
            <Input
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              value={profile.name}
            />
          </label>
          <label className="grid gap-2 text-sm">
            Email
            <Input disabled type="email" value={profile.email} />
          </label>
          <p className="text-xs text-bs-text-muted md:col-span-2">
            Email and avatar are managed by your sign-in provider.
          </p>
          <label className="grid gap-2 text-sm md:col-span-2">
            Default architecture
            <select
              className="h-9 rounded-bs border border-bs-border bg-bs-surface-1 px-3 text-sm text-bs-text-primary"
              onChange={(e) =>
                setProfile({
                  ...profile,
                  defaultArchitecture: e.target
                    .value as Settings["defaultArchitecture"]
                })
              }
              value={profile.defaultArchitecture}
            >
              <option value="block_theme">Block Theme / FSE</option>
              <option value="hybrid_acf">Hybrid ACF</option>
              <option value="classic">Classic</option>
            </select>
          </label>
          <div className="flex items-center gap-3 md:col-span-2">
            <Button disabled={savingProfile} type="submit" variant="primary">
              {savingProfile ? "Saving…" : "Save profile"}
            </Button>
            {profileMsg ? (
              <span className="text-sm text-bs-text-secondary">
                {profileMsg}
              </span>
            ) : null}
          </div>
        </form>
      </Card>

      {hasPasswordProvider ? (
        <Card>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-bs-text-primary">
              Password
            </h2>
          </div>
          <form
            className="mt-5 grid gap-4 md:grid-cols-3"
            onSubmit={(e) => void updatePassword(e)}
          >
            <label className="grid gap-2 text-sm">
              Current password
              <Input
                autoComplete="current-password"
                onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                type="password"
                value={pwd.current}
              />
            </label>
            <label className="grid gap-2 text-sm">
              New password
              <Input
                autoComplete="new-password"
                onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                type="password"
                value={pwd.next}
              />
            </label>
            <label className="grid gap-2 text-sm">
              Confirm password
              <Input
                autoComplete="new-password"
                onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                type="password"
                value={pwd.confirm}
              />
            </label>
            <div className="flex items-center gap-3 md:col-span-3">
              <Button disabled={savingPwd} type="submit" variant="ghost">
                {savingPwd ? "Updating…" : "Update password"}
              </Button>
              {pwdMsg ? (
                <span className="text-sm text-bs-text-secondary">{pwdMsg}</span>
              ) : null}
            </div>
          </form>
        </Card>
      ) : null}
    </>
  );
}
