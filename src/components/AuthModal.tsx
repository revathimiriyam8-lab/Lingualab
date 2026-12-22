import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { api, setAuthToken } from '../lib/api';
import type { WorkspacePayload } from '../shared/types';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  onClose: () => void;
  onSuccess: (workspace: WorkspacePayload) => void;
}

const LANGUAGES = ['Spanish', 'French', 'Japanese', 'German', 'Hindi', 'English'];

export function AuthModal({ initialMode, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('Spanish');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result =
        mode === 'register'
          ? await api.register({ name: name.trim(), email: email.trim(), password, preferredLanguage })
          : await api.login({ email: email.trim(), password });
      setAuthToken(result.token);
      onSuccess(result.workspace);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E4DCD0] bg-[#FAF7F2] p-7 text-[#1F2421] dark:border-[#303632] dark:bg-[#1E2220] dark:text-[#F2EFE9]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="auth-modal-title" className="text-2xl font-semibold tracking-tight">
              {mode === 'register' ? 'Create your study space' : 'Welcome back'}
            </h2>
            <p className="mt-1 text-sm text-[#58615C] dark:text-[#AEB5B0]">
              {mode === 'register'
                ? 'Accounts and progress stay saved locally in JSON storage.'
                : 'Sign in to continue your lessons, vocabulary deck, and planner.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign-in dialog"
            className="rounded-lg p-2 text-[#58615C] transition-colors hover:bg-[#F2ECE3] hover:text-[#1F2421] dark:text-[#AEB5B0] dark:hover:bg-[#2A2F2C] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 flex rounded-lg bg-[#F2ECE3] p-1 dark:bg-[#262B28]">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              mode === 'register'
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            Create account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              mode === 'login'
                ? 'bg-white text-[#1F2421] shadow-sm dark:bg-[#161917] dark:text-[#F2EFE9]'
                : 'text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]'
            }`}
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'register' && (
            <div>
              <label htmlFor="auth-name" className="block text-sm font-medium">
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Nair"
                className="mt-1.5 w-full rounded-lg border border-[#E4DCD0] bg-white px-3.5 py-2.5 text-sm text-[#1F2421] placeholder:text-[#8E9691] focus:border-[#E8644C] focus:outline-none dark:border-[#373D39] dark:bg-[#161917] dark:text-[#F2EFE9]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-sm font-medium">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-lg border border-[#E4DCD0] bg-white px-3.5 py-2.5 text-sm text-[#1F2421] placeholder:text-[#8E9691] focus:border-[#E8644C] focus:outline-none dark:border-[#373D39] dark:bg-[#161917] dark:text-[#F2EFE9]"
            />
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-sm font-medium">
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-[#E4DCD0] bg-white py-2.5 pl-3.5 pr-11 text-sm text-[#1F2421] placeholder:text-[#8E9691] focus:border-[#E8644C] focus:outline-none dark:border-[#373D39] dark:bg-[#161917] dark:text-[#F2EFE9]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#58615C] hover:text-[#1F2421] dark:text-[#AEB5B0]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div>
              <label htmlFor="auth-lang" className="block text-sm font-medium">
                Starting focus language
              </label>
              <select
                id="auth-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E4DCD0] bg-white px-3.5 py-2.5 text-sm text-[#1F2421] focus:border-[#E8644C] focus:outline-none dark:border-[#373D39] dark:bg-[#161917] dark:text-[#F2EFE9]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-lg border border-[#E8644C]/40 bg-[#FCECE8] px-3.5 py-2.5 text-sm text-[#9D2E1A] dark:bg-[#3A221D] dark:text-[#F8B4A7]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#E8644C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#CF523C] disabled:opacity-60"
          >
            {loading
              ? mode === 'register'
                ? 'Creating workspace...'
                : 'Signing in...'
              : mode === 'register'
                ? 'Get Started'
                : 'Log In'}
          </button>
        </form>
      </div>
    </div>
  );
}
