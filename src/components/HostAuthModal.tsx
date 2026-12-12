import { FormEvent, useEffect, useRef, useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { KeyRound, Loader2, Lock, Mail, X } from 'lucide-react';
import { auth } from '../lib/firebase';

interface HostAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment before trying again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled in Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return 'Sign-in failed. Please verify your Firebase Host credentials.';
  }
}

export function HostAuthModal({ isOpen, onClose, onSuccess }: HostAuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setEmail('');
      setPassword('');
      setIsSubmitting(false);
      setError(null);
      return;
    }
    const timer = window.setTimeout(() => {
      emailInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please enter both your host email and password.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      onSuccess();
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-auth-title"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-sm bg-[#F6ECEC] rounded-xl border-2 border-[#7C1D1D] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5 pb-3 border-b border-[#7C1D1D]/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#7C1D1D] text-white flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="host-auth-title"
                className="font-marker text-lg text-[#7C1D1D]"
              >
                Host Login
              </h2>
              <p className="font-hand text-sm text-[#2B2523]/75">
                Sign in with your admin email & password
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-md text-[#7C1D1D] hover:bg-[#7C1D1D]/10 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="host-email-input"
              className="block font-hand text-sm font-semibold text-[#2B2523] mb-1.5"
            >
              Host Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#7C1D1D]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={emailInputRef}
                id="host-email-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="host@example.com"
                className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-lg bg-white border border-[#7C1D1D]/30 text-sm text-[#2B2523] focus:outline-none focus:border-[#7C1D1D]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="host-password-input"
              className="block font-hand text-sm font-semibold text-[#2B2523] mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#7C1D1D]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="host-password-input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="••••••••"
                className="w-full min-h-[46px] pl-10 pr-3.5 py-2 rounded-lg bg-white border border-[#7C1D1D]/30 text-sm text-[#2B2523] focus:outline-none focus:border-[#7C1D1D]"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5 font-hand"
            >
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-[12px] border border-[#7C1D1D]/30 font-hand text-base text-[#2B2523] hover:bg-white transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white font-hand italic text-base inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
