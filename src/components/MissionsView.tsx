import React from 'react';
import { ArrowRight, CheckCircle2, Lock, Target, DollarSign } from 'lucide-react';
import type { LevelCatalogEntry } from '../lib/api';
import type { PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface MissionsViewProps {
  levels: LevelCatalogEntry[];
  player: PlayerProfile | null;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  levels,
  player,
  onNavigate,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7490]">Sequential Campaign</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Product Design Missions
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Complete each challenge in sequence. Levels unlock automatically once your submitted design passes both the Production Budget and Target WSM checks.
          </p>
        </div>

        {!player && (
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="pm-gradient rounded-xl px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm self-start sm:self-auto"
          >
            Register Player to Start
          </button>
        )}
      </div>

      <div className="space-y-6">
        {levels.map((lvl) => {
          const isCompleted = player?.completedLevels.includes(lvl.level) ?? false;
          const isUnlocked = player
            ? lvl.level <= player.currentLevel || isCompleted
            : false;
          const result = player?.levelResults?.[String(lvl.level)];

          return (
            <section
              key={lvl.level}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="lg:col-span-4 aspect-[4/3] lg:aspect-auto bg-slate-100 flex items-center justify-center">
                <img
                  src={lvl.imagePath}
                  alt={lvl.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain block"
                />
              </div>

              <div className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-5 min-w-0">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-bold text-slate-900">Level {lvl.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lvl.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#0E7490]">{lvl.missionTitle}</span>
                    </div>

                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Completed</span>
                      </span>
                    ) : !isUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                        <Lock className="h-4 w-4" />
                        <span>{player ? `Complete Level ${lvl.level - 1} First` : 'Registration Required'}</span>
                      </span>
                    ) : null}
                  </div>

                  <h2 className="mt-2 font-display text-2xl font-bold text-slate-900">
                    {lvl.title} Design Challenge
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{lvl.scenario}</p>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex items-center gap-3">
                      <DollarSign className="h-5 w-5 text-[#0E7490] shrink-0" />
                      <div>
                        <div className="text-xs text-slate-500">Available Budget</div>
                        <div className="font-mono text-base font-bold text-slate-900">
                          ${lvl.budget.toFixed(2)} / unit
                        </div>
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 flex items-center gap-3">
                      <Target className="h-5 w-5 text-[#75C98A] shrink-0" />
                      <div>
                        <div className="text-xs text-slate-500">Required WSM Score</div>
                        <div className="font-mono text-base font-bold text-slate-900">
                          ≥ {lvl.targetWsm.toFixed(2)} / 10.00
                        </div>
                      </div>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs sm:text-sm text-slate-600">
                    {lvl.customerRequirements.map((req) => (
                      <li key={req} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#2DCED9] shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  {result ? (
                    <div className="text-xs font-mono text-slate-600">
                      Best Verified Run: WSM {result.wsmScore.toFixed(2)} · Cost ${result.totalCost.toFixed(2)}
                    </div>
                  ) : (
                    <div className="text-xs text-slate-500">
                      Weights: Functionality {Math.round(lvl.weights.functionality * 100)}% · Material{' '}
                      {Math.round(lvl.weights.materialQuality * 100)}% · Cost{' '}
                      {Math.round(lvl.weights.costEfficiency * 100)}%
                    </div>
                  )}

                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('studio', lvl.level)}
                      className="pm-gradient inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-bold text-slate-950 shadow-sm hover:opacity-95"
                    >
                      <span>{isCompleted ? 'Reopen Design Studio' : `Start Level ${lvl.level}`}</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : !player ? (
                    <button
                      type="button"
                      onClick={() => onNavigate('register')}
                      className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800"
                    >
                      Register to Unlock
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="rounded-xl bg-slate-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-400 cursor-not-allowed"
                    >
                      Locked
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
