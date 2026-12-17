import React from 'react';
import { Award, CheckCircle2, ArrowRight } from 'lucide-react';
import type { PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface CongratulationsViewProps {
  player: PlayerProfile | null;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const CongratulationsView: React.FC<CongratulationsViewProps> = ({
  player,
  onNavigate,
}) => {
  const allCompleted =
    player &&
    player.completedLevels.includes(1) &&
    player.completedLevels.includes(2) &&
    player.completedLevels.includes(3);

  if (!allCompleted) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Complete All Three Challenges First
          </h1>
          <p className="text-sm text-slate-600">
            Finish Level 1 (Water Bottle), Level 2 (Study Lamp), and Level 3 (School Bag) before accessing the final completion summary.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(player ? 'missions' : 'register')}
            className="pm-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950"
          >
            <span>{player ? 'Return to Missions' : 'Register to Start'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const results = [1, 2, 3].map((lvl) => player.levelResults[String(lvl)]).filter(Boolean);
  const avgWsm =
    results.length > 0
      ? results.reduce((s, r) => s + r.wsmScore, 0) / results.length
      : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <section className="pm-gradient rounded-2xl p-6 sm:p-10 text-slate-950 shadow-sm">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-900/80">
          <Award className="h-4 w-4" />
          <span>Simulation Completed</span>
        </div>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          Congratulations, {player.fullName}!
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-900/90 max-w-2xl leading-relaxed">
          You successfully engineered all three Industrial Engineering product prototypes under budget and above every Weighted Scoring Model target.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onNavigate('certificate')}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            <span>Open & Download Certificate</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-5 py-3.5 text-sm font-semibold text-slate-900 hover:bg-white"
          >
            <span>Review Full History</span>
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-slate-900">
            Verified Mission Results (3 / 3 Completed)
          </h2>
          <div className="font-mono text-sm font-bold text-[#0E7490]">
            Average WSM: {avgWsm.toFixed(2)} / 10.00
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {results.map((res) => (
            <div
              key={res.level}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">Level {res.level}</span>
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              </div>
              <div className="font-display text-base font-bold text-slate-900 capitalize">
                {res.productType} · {res.missionTitle}
              </div>
              <div className="font-mono text-xs text-slate-700 space-y-1 pt-1 border-t border-slate-200">
                <div>Final WSM: {res.wsmScore.toFixed(2)}</div>
                <div>
                  Cost: ${res.totalCost.toFixed(2)} / ${res.budget.toFixed(2)}
                </div>
                <div>
                  F: {res.functionalityScore.toFixed(1)} · Q: {res.materialQualityScore.toFixed(1)} · C:{' '}
                  {res.costEfficiencyScore.toFixed(1)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
