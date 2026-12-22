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
