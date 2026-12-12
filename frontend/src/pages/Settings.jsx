import { motion } from 'framer-motion';
import { AlertCircle, Check, KeyRound, LogOut, Moon, Sun, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import * as userService from '../services/userService';
import { itemVariants, containerVariants } from '../animations/variants';
import { cn } from '../utils/cn';

function Section({ icon: Icon, title, description, children }) {
  return (
    <motion.section variants={itemVariants} className="card p-5 sm:p-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div>
          <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">{title}</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500 dark:text-ink-400">{description}</p>
        </div>
      </div>
      {children}
    </motion.section>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
      <span>
        <span className="block text-[13px] font-medium text-ink-800 dark:text-ink-100">{label}</span>
        <span className="mt-0.5 block text-[12px] text-ink-400">{description}</span>
      </span>
      <span className="relative mt-0.5 flex-none">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="block h-[22px] w-[38px] rounded-full bg-ink-200 transition-colors peer-checked:bg-brand-600 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400/50 dark:bg-ink-700" />
        <span
          className={cn(
            'absolute left-[3px] top-[3px] flex h-4 w-4 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200',
            checked && 'translate-x-4'
          )}
        >
          {checked && <Check className="h-2.5 w-2.5 text-brand-600" strokeWidth={3} />}
        </span>
      </span>
    </label>
  );
}

export default function Settings() {
  const { user, updateProfile, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [profile, setProfile] = useState({ name: '', email: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [prefs, setPrefs] = useState({ email: true, dueReminders: true, weeklySummary: false });
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (!user) return;
    setProfile({ name: user.name, email: user.email });
    setPrefs({
      email: user.notifications?.email ?? true,
      dueReminders: user.notifications?.dueReminders ?? true,
      weeklySummary: user.notifications?.weeklySummary ?? false,
    });
  }, [user]);

  const handleProfile = async (event) => {
    event.preventDefault();
    const errors = {};
    if (profile.name.trim().length < 2) errors.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(profile.email.trim())) {
      errors.email = 'Enter a valid email address.';
    }
    if (Object.keys(errors).length > 0) {
      setProfileErrors(errors);
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({ name: profile.name.trim(), email: profile.email.trim() });
      toast.success('Profile updated.');
    } catch (error) {
      setProfileErrors(error.errors ?? {});
      toast.error(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleTheme = async (next) => {
    setTheme(next);
    try {
      await userService.updateProfile({ theme: next });
    } catch {
      toast.error('Theme saved on this device only.');
    }
  };

  const handlePrefs = async (next) => {
    setPrefs(next);
    setSavingPrefs(true);
    try {
      await updateProfile({ notifications: next });
      toast.success('Notification preferences saved.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePassword = async (event) => {
    event.preventDefault();
    const errors = {};
    if (!passwords.currentPassword) errors.currentPassword = 'Enter your current password.';
    if (passwords.newPassword.length < 8) errors.newPassword = 'Use at least 8 characters.';
    if (passwords.newPassword !== passwords.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (Object.keys(errors).length > 0) {
      setPasswordErrors(errors);
      return;
    }
    setSavingPassword(true);
    try {
      await userService.changePassword(passwords);
      toast.success('Password changed.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordErrors({});
    } catch (error) {
      setPasswordErrors(error.errors ?? {});
      toast.error(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <motion.div variants={containerVariants} initial="initial" animate="animate" className="max-w-3xl space-y-4">
      <div>
        <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-ink-900 dark:text-white">Settings</h1>
        <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-400">
          Manage your account, appearance and notifications.
        </p>
      </div>

      <Section icon={User} title="Profile" description="Your name and email address.">
        <form onSubmit={handleProfile} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              name="name"
              value={profile.name}
              onChange={(event) => setProfile((c) => ({ ...c, name: event.target.value }))}
              error={profileErrors.name}
              autoComplete="name"
            />
            <Input
              label="Email"
              name="email"
              type="email"
              value={profile.email}
              onChange={(event) => setProfile((c) => ({ ...c, email: event.target.value }))}
              error={profileErrors.email}
              autoComplete="email"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={savingProfile}>
              Save profile
            </Button>
          </div>
        </form>
      </Section>

      <Section icon={Moon} title="Appearance" description="Choose how TaskFlow looks.">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { value: 'light', label: 'Light', icon: Sun },
            { value: 'dark', label: 'Dark', icon: Moon },
          ].map((option) => {
            const Icon = option.icon;
            const active = theme === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleTheme(option.value)}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all duration-200',
                  active
                    ? 'border-brand-400 bg-brand-50/60 ring-2 ring-brand-500/10 dark:border-brand-500/50 dark:bg-brand-500/10'
                    : 'border-ink-200 hover:border-ink-300 dark:border-white/10 dark:hover:border-white/20'
                )}
                aria-pressed={active}
              >
                <Icon className={cn('h-4 w-4', active ? 'text-brand-600 dark:text-brand-300' : 'text-ink-400')} />
                <span className="text-[13px] font-medium text-ink-800 dark:text-ink-100">{option.label}</span>
                {active && <Check className="ml-auto h-4 w-4 text-brand-600 dark:text-brand-300" />}
              </button>
            );
          })}
        </div>
      </Section>

      <Section icon={AlertCircle} title="Notifications" description="Choose what TaskFlow tells you about.">
        <div className="divide-y divide-ink-100 dark:divide-white/10">
          <Toggle
            label="Email notifications"
            description="Account and task updates by email."
            checked={prefs.email}
            onChange={(value) => handlePrefs({ ...prefs, email: value })}
          />
          <Toggle
            label="Due date reminders"
            description="A reminder when a task is due today."
            checked={prefs.dueReminders}
            onChange={(value) => handlePrefs({ ...prefs, dueReminders: value })}
          />
          <Toggle
            label="Weekly summary"
            description="A weekly digest of completed tasks."
            checked={prefs.weeklySummary}
            onChange={(value) => handlePrefs({ ...prefs, weeklySummary: value })}
          />
        </div>
        {savingPrefs && <p className="mt-2 text-[11.5px] text-ink-400">Saving…</p>}
      </Section>

      <Section icon={KeyRound} title="Password" description="Use at least 8 characters.">
        <form onSubmit={handlePassword} className="space-y-4" noValidate>
          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            value={passwords.currentPassword}
            onChange={(event) => setPasswords((c) => ({ ...c, currentPassword: event.target.value }))}
            error={passwordErrors.currentPassword}
            autoComplete="current-password"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="New password"
              name="newPassword"
              type="password"
              value={passwords.newPassword}
              onChange={(event) => setPasswords((c) => ({ ...c, newPassword: event.target.value }))}
              error={passwordErrors.newPassword}
              autoComplete="new-password"
            />
            <Input
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              value={passwords.confirmPassword}
              onChange={(event) => setPasswords((c) => ({ ...c, confirmPassword: event.target.value }))}
              error={passwordErrors.confirmPassword}
              autoComplete="new-password"
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" loading={savingPassword}>
              Change password
            </Button>
          </div>
        </form>
      </Section>

      <motion.section variants={itemVariants} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-[14px] font-semibold text-ink-900 dark:text-white">Sign out</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-500 dark:text-ink-400">
            End this session on this device.
          </p>
        </div>
        <Button variant="outline" Icon={LogOut} onClick={() => logout()}>
          Sign out
        </Button>
      </motion.section>
    </motion.div>
  );
}
