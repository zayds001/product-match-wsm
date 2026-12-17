import React, { useState } from 'react';
import { UserPlus, KeyRound, Copy, Check, ArrowRight, ShieldCheck } from 'lucide-react';
import { registerPlayer, recoverPlayer } from '../lib/api';
import type { CertificateRecord, EvaluationAttemptRecord, PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface RegistrationViewProps {
  player: PlayerProfile | null;
  recoveryCode: string | null;
  onRegistered: (data: {
    player: PlayerProfile;
    recoveryCode: string | null;
    attempts?: EvaluationAttemptRecord[];
    certificate?: CertificateRecord | null;
  }) => void;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const RegistrationView: React.FC<RegistrationViewProps> = ({
  player,
  recoveryCode,
  onRegistered,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'new' | 'recover'>('new');
  const [fullName, setFullName] = useState('');
  const [codeInput, setCodeInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await registerPlayer(fullName);
      onRegistered({
        player: res.player,
        recoveryCode: res.recoveryCode,
        attempts: [],
        certificate: null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await recoverPlayer(codeInput);
      onRegistered({
        player: res.player,
        recoveryCode: codeInput.trim().toUpperCase(),
        attempts: res.attempts,
        certificate: res.certificate,
      });
      onNavigate('missions');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Recovery failed.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!recoveryCode) return;
    await navigator.clipboard.writeText(recoveryCode).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 sm:py-14">
      {player && recoveryCode ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="h-1.5 w-24 rounded-full pm-gradient mb-5" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Designer Profile Ready
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Welcome, <span className="font-semibold text-slate-900">{player.fullName}</span>. Your unique Player ID and Recovery Code are active. Save your recovery code to restore progress on another device or session.
          </p>

          <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500">Player ID</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 break-all">
                {player.playerId}
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Session Recovery Code</div>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-lg font-bold tracking-wider text-[#0E7490]">
                  {recoveryCode}
                </span>
                <button
                  type="button"
                  onClick={copyCode}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('instructions')}
              className="pm-gradient inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-slate-950 shadow-sm hover:opacity-95"
            >
              <span>Read Instructions & Begin</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('studio', player.currentLevel)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <span>Go Directly to Level {player.currentLevel}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <p className="text-xs font-semibold text-[#0E7490]">Player Access</p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Enter the Design Studio
              </h1>
            </div>

            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('new');
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'new' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>New Designer</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('recover');
                  setError(null);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'recover' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span>Recover Progress</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}

          {mode === 'new' ? (
            <form onSubmit={handleRegister} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="player-full-name"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Full Name (displayed on your Certificate of Completion)
                </label>
                <input
                  id="player-full-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Nadia Pratama"
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-[#2DCED9] focus:outline-none focus:ring-2 focus:ring-[#2DCED9]/30"
                />
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-slate-600">
                <ShieldCheck className="h-5 w-5 text-[#0E7490] shrink-0 mt-0.5" />
                <div>
                  No email, password, or Google sign-in is required. We generate a unique Player ID, a secure guest session, and a personal Recovery Code so your progress stays private and portable.
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="pm-gradient w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm hover:opacity-95 disabled:opacity-60"
              >
                <span>{loading ? 'Creating Designer Profile...' : 'Register & Generate Recovery Code'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRecover} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="recovery-code-input"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Enter Your Recovery Code
                </label>
                <input
                  id="recovery-code-input"
                  type="text"
                  required
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                  placeholder="PM-XXXX-XXXX"
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-base uppercase tracking-wider text-slate-900 placeholder:text-slate-400 focus:border-[#2DCED9] focus:outline-none focus:ring-2 focus:ring-[#2DCED9]/30"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                <span>{loading ? 'Restoring Session...' : 'Restore My Progress'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
