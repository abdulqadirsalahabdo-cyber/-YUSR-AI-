import React, { useEffect, useState } from 'react';
import { KeyRound, Mail, ShieldCheck, X } from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import { requestOtp, verifyOtp } from '../services/api.ts';
import type { Language, UserProfile, UserSegment } from '../types/yusr.ts';

interface OtpAuthModalProps {
  isOpen: boolean;
  lang: Language;
  onClose: () => void;
  onAuthenticated: (profile: UserProfile) => void;
}

export const OtpAuthModal: React.FC<OtpAuthModalProps> = ({
  isOpen,
  lang,
  onClose,
  onAuthenticated,
}) => {
  const t = UI_COPY[lang];
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [segment, setSegment] = useState<UserSegment>('small_business');
  const [otpCode, setOtpCode] = useState('');
  const [demoPreviewCode, setDemoPreviewCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setError(null);
      return;
    }
  }, [isOpen]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  if (!isOpen) return null;

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
      setError(t.auth.invalidEmail);
      return;
    }
    setLoading(true);
    try {
      const res = await requestOtp({
        email: trimmed,
        fullName: fullName.trim() || undefined,
        segment,
        preferredLanguage: lang,
      });
      setDemoPreviewCode(res.demoPreviewCode ?? null);
      setStep('otp');
      setCountdown(60);
      setOtpCode('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError(t.auth.invalidOtp);
      return;
    }
    setLoading(true);
    try {
      const res = await verifyOtp({
        email: email.trim().toLowerCase(),
        code: otpCode.trim(),
      });
      onAuthenticated(res.profile);
      setStep('email');
      setOtpCode('');
      setDemoPreviewCode(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const segments: UserSegment[] = [
    'individual_family',
    'small_business',
    'freelancer_creator',
    'investor',
    'green_initiative',
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="otp-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0F294A] text-white">
              {step === 'email' ? <Mail className="h-5 w-5" /> : <KeyRound className="h-5 w-5" />}
            </div>
            <div>
              <h2 id="otp-modal-title" className="text-lg font-bold text-slate-900">
                {step === 'email' ? t.auth.modalTitle : t.auth.otpTitle}
              </h2>
              <p className="text-xs text-slate-500">
                {step === 'email' ? t.auth.modalSubtitle : `${t.auth.otpSubtitle} ${email}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#0F294A]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                {t.auth.emailLabel}
              </label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                {t.auth.nameLabel}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.auth.namePlaceholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                {t.auth.segmentLabel}
              </label>
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as UserSegment)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
              >
                {segments.map((seg) => (
                  <option key={seg} value={seg}>
                    {t.segments[seg]}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
            >
              {loading ? t.auth.sendingOtp : t.auth.sendOtpBtn}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
            {demoPreviewCode && (
              <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-teal-900">
                  <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                  <span>{t.auth.demoHelperTitle}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-teal-800">
                  {t.auth.demoHelperDesc}
                </p>
                <div className="mt-2.5 flex items-center justify-between gap-3">
                  <span className="font-mono-tabular text-lg font-bold tracking-widest text-[#0F294A]">
                    {demoPreviewCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOtpCode(demoPreviewCode)}
                    className="whitespace-nowrap rounded-md border border-teal-300 bg-white px-3 py-1.5 text-xs font-semibold text-teal-900 transition-colors hover:bg-teal-100"
                  >
                    {t.auth.fillDemoCode}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-800">
                {t.auth.otpInputLabel}
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                dir="ltr"
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="font-mono-tabular w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-xl font-bold tracking-[0.45em] text-slate-900 focus:border-[#0F294A] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="w-full whitespace-nowrap rounded-lg bg-[#0D9488] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0F766E] disabled:opacity-60"
            >
              {loading ? t.auth.verifying : t.auth.verifyBtn}
            </button>

            <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setError(null);
                }}
                className="font-medium text-slate-700 underline-offset-4 hover:underline"
              >
                {t.auth.changeEmail}
              </button>

              {countdown > 0 ? (
                <span className="tabular-nums text-slate-500">
                  {t.auth.resendIn} {countdown}s
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => handleRequestOtp()}
                  disabled={loading}
                  className="font-semibold text-[#0F294A] underline-offset-4 hover:underline"
                >
                  {t.auth.resendBtn}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
