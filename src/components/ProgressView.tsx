import React from 'react';
import { Award, CheckCircle2, Clock, ArrowRight, LogOut } from 'lucide-react';
import type { EvaluationAttemptRecord, PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface ProgressViewProps {
  player: PlayerProfile | null;
  recoveryCode: string | null;
  attempts: EvaluationAttemptRecord[];
  onSwitchPlayer: () => void;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  player,
  recoveryCode,
  attempts,
  onSwitchPlayer,
  onNavigate,
}) => {
  if (!player) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            No Active Designer Session
          </h1>
          <p className="text-sm text-slate-600">
            Register with your full name or enter a saved Recovery Code to view your progress and evaluation history.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="pm-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950"
          >
            <span>Register or Recover Session</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const pct = Math.round((player.completedLevels.length / 3) * 100);
  const uniqueBadges = Array.from(new Set(player.badges ?? []));
  const uniqueAttempts = Array.from(
    new Map(attempts.map((att) => [att.attemptId, att])).values()
  );

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      {/* Player Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7490]">Designer Record</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {player.fullName}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono">
            <span>ID: {player.playerId}</span>
            {recoveryCode && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-800 font-semibold">
                  Recovery Code: {recoveryCode}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {player.completedLevels.length === 3 && (
            <button
              type="button"
              onClick={() => onNavigate('certificate')}
              className="pm-gradient rounded-xl px-4 py-2.5 text-xs font-bold text-slate-950"
            >
              View Certificate
            </button>
          )}
          <button
            type="button"
            onClick={onSwitchPlayer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Switch / New Player</span>
          </button>
        </div>
      </div>

      {/* Mission Completion Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Campaign Progress ({player.completedLevels.length} / 3 Missions)
          </h2>
          <span className="font-mono text-sm font-bold text-slate-900">{pct}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full pm-gradient transition-all" style={{ width: `${pct}%` }} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {[1, 2, 3].map((lvl) => {
            const res = player.levelResults?.[String(lvl)];
            return (
              <div
                key={lvl}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">Level {lvl}</span>
                  {res ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Passed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <Clock className="h-3.5 w-3.5" />
                      {lvl <= player.currentLevel ? 'In Progress' : 'Locked'}
                    </span>
                  )}
                </div>
                {res ? (
                  <div className="font-mono text-xs text-slate-700 space-y-0.5">
                    <div>WSM Score: {res.wsmScore.toFixed(2)} / 10</div>
                    <div>
                      Cost: ${res.totalCost.toFixed(2)} / ${res.budget.toFixed(2)}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No verified passing run yet.</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-3">
          Earned Engineering Badges
        </h2>
        {uniqueBadges.length === 0 ? (
          <p className="text-sm text-slate-500">
            Complete Level 1 to unlock your first achievement badge.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {uniqueBadges.map((badge) => (
              <div
                key={badge}
                className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 flex items-center gap-3"
              >
                <Award className="h-5 w-5 text-[#EFC62D] shrink-0" />
                <span className="text-sm font-semibold text-slate-900">{badge}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Evaluation Attempt History (Desktop table + Mobile cards) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
          Evaluation History ({uniqueAttempts.length})
        </h2>
        {uniqueAttempts.length === 0 ? (
          <p className="text-sm text-slate-500">
            No evaluation submissions recorded yet. Open a Design Studio to evaluate your prototype.
          </p>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-semibold">Level</th>
                    <th className="py-2 px-3 font-semibold">Product</th>
                    <th className="py-2 px-3 font-semibold">Cost / Budget</th>
                    <th className="py-2 px-3 font-semibold">WSM Score</th>
                    <th className="py-2 px-3 font-semibold">Outcome</th>
                    <th className="py-2 pl-3 font-semibold">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {uniqueAttempts.map((att) => (
                    <tr key={att.attemptId}>
                      <td className="py-2.5 pr-3 font-semibold">Level {att.level}</td>
                      <td className="py-2.5 px-3 capitalize">{att.productType}</td>
                      <td className="py-2.5 px-3 font-mono">
                        ${att.totalCost.toFixed(2)} / ${att.budget.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold">
                        {att.wsmScore.toFixed(2)} (target {att.targetWsm.toFixed(2)})
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`font-semibold ${
                            att.passed ? 'text-emerald-700' : 'text-red-700'
                          }`}
                        >
                          {att.passed ? 'Passed' : 'Needs Redesign'}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-slate-500 font-mono">
                        {new Date(att.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden space-y-3">
              {uniqueAttempts.map((att) => (
                <div
                  key={att.attemptId}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="capitalize">
                      Level {att.level} · {att.productType}
                    </span>
                    <span className={att.passed ? 'text-emerald-700' : 'text-red-700'}>
                      {att.passed ? 'Passed' : 'Needs Redesign'}
                    </span>
                  </div>
                  <div className="font-mono text-slate-700">
                    WSM {att.wsmScore.toFixed(2)} · Cost ${att.totalCost.toFixed(2)} / $
                    {att.budget.toFixed(2)}
                  </div>
                  <div className="text-slate-500">{att.feedbackSummary}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
