import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { User as UserIcon, Mail, Lock, Eye, EyeOff } from "lucide-react";

export function SettingsTab({ user }: { user: User }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("name, email")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setName(data.name ?? user.user_metadata?.name ?? "");
        setEmail(data.email ?? user.email ?? "");
      } else {
        setName(user.user_metadata?.name ?? "");
        setEmail(user.email ?? "");
      }
    })();
  }, [user.id, user.email, user.user_metadata]);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: user.id, name: name.trim(), email });
    setSavingProfile(false);
    if (error) return toast.error(error.message);
    toast.success("Account details saved");
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      return toast.error("Password must be at least 8 characters");
    }
    if (newPassword !== confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);

    if (error) return toast.error(error.message);
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated successfully");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="rounded-2xl border border-border bg-panel p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-brand)]"
            style={{ background: "var(--gradient-brand)" }}
          >
            <UserIcon className="h-6 w-6" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold">Account Settings</h2>
            <p className="text-sm text-foreground/60">
              Manage your name, Gmail address, and password.
            </p>
          </div>
        </div>
      </header>

      <form onSubmit={saveProfile} className="space-y-6 rounded-2xl border border-border bg-panel p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground/70">
          Account Information
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs uppercase tracking-wider text-foreground/60">
              Full Name
            </Label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="pl-9"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs uppercase tracking-wider text-foreground/60">
              Gmail Address
            </Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <Input
                id="email"
                type="email"
                value={email}
                disabled
                className="pl-9 opacity-75"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={savingProfile}
            className="font-semibold"
            style={{ background: "var(--gradient-brand)" }}
          >
            {savingProfile ? "Saving…" : "Save Name"}
          </Button>
        </div>
      </form>

      <form onSubmit={updatePassword} className="space-y-6 rounded-2xl border border-border bg-panel p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground/70">
          Update Password
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="new-password" className="text-xs uppercase tracking-wider text-foreground/60">
              New Password
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                minLength={8}
                className="pl-9 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/60 hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirm-password" className="text-xs uppercase tracking-wider text-foreground/60">
              Confirm Password
            </Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground/40" />
              <Input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                minLength={8}
                className="pl-9"
                required
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={savingPassword}
            className="font-semibold"
            style={{ background: "var(--gradient-brand)" }}
          >
            {savingPassword ? "Updating…" : "Update Password"}
          </Button>
        </div>
      </form>
    </div>
  );
}