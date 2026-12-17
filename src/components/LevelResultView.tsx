import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type { EvaluationAttemptRecord, PlayerProfile, WsmEvaluationResult } from '../shared/engineering';
import type { AppRoute } from './Layout';

export interface LevelEvaluationOutcome {
  level: number;
  productTitle: string;
  evaluation: WsmEvaluationResult;
  attempt: EvaluationAttemptRecord;
  newlyUnlockedLevel: number | null;
  newBadges: string[];
}

interface LevelResultViewProps {
  outcome: LevelEvaluationOutcome | null;
  player: PlayerProfile | null;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const LevelResultView: React.FC<LevelResultViewProps> = ({
  outcome,
  player,
  onNavigate,
}) => {
  if (!outcome || !player) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold text-slate-900">
            No Recent Evaluation Selected
          </h1>
          <p className="text-sm text-slate-600">
            Open a Design Studio and click Evaluate Product to view your official evaluation results.
          </p>
          <button
            type="button"
            onClick={() => onNavigate(player ? 'missions' : 'register')}
            className="pm-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 min-h-[44px] text-sm font-bold text-slate-950"
          >
            <span>{player ? 'Return to Missions' : 'Start Registration'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const { level, productTitle, evaluation, newBadges } = outcome;
  const passed = evaluation.passed;
  const { totalCost, budget, remainingBudget, budgetExcess } = evaluation.costBreakdown;

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
      {/* Primary Outcome Banner */}
      {passed ? (
        <section className="pm-gradient rounded-2xl p-6 sm:p-9 text-slate-950 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wide text-slate-900/85">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              Level {level} · {productTitle} · PASSED
            </span>
          </div>

          <h1
            className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950"
            style={{ textWrap: 'balance' }}
          >
            🎉 CONGRATULATIONS! LEVEL COMPLETED!
          </h1>

          <p className="text-sm sm:text-base text-slate-900/90 leading-relaxed max-w-2xl">
            Excellent work! You have successfully completed this product-design challenge. Your ability to balance functionality, material quality, and cost efficiency demonstrates an important principle of Industrial Engineering: good design is not simply about choosing the most attractive product; it is about making informed decisions that satisfy requirements within real constraints.
          </p>

          <p className="text-sm font-semibold text-slate-950">
            {level < 3
              ? 'Keep going. Your next design challenge awaits!'
              : 'All three challenges are complete — your final results and verified certificate are ready!'}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            {level === 1 && (
              <button
                type="button"
                onClick={() => onNavigate('studio', 2)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 min-h-[44px] text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors"
              >
                <span>Proceed to Level 2</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
            {level === 2 && (
              <button
                type="button"
                onClick={() => onNavigate('studio', 3)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 min-h-[44px] text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors"
              >
                <span>Proceed to Level 3</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}
            {level >= 3 && (
              <button
                type="button"
                onClick={() => onNavigate('congratulations')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 min-h-[44px] text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors"
              >
                <span>View Final Results and Certificate</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate('studio', level)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/90 px-5 py-3.5 min-h-[44px] text-sm font-semibold text-slate-900 hover:bg-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span>Review Level {level} Studio</span>
            </button>
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-6 sm:p-9 text-slate-900 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold tracking-wide text-amber-900">
            {evaluation.withinBudget ? (
              <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
            ) : (
              <XCircle className="h-5 w-5 text-red-700 shrink-0" />
            )}
            <span>
              Level {level} · {productTitle} · {evaluation.feedback.statusLabel}
            </span>
          </div>

          <h1
            className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950"
            style={{ textWrap: 'balance' }}
          >
            🔄 DESIGN NOT YET PASSED
          </h1>

          <p className="text-sm sm:text-base text-slate-800 leading-relaxed max-w-2xl">
            {evaluation.feedback.headline}. You&apos;re making progress! Every design iteration is an opportunity to improve. Review the evaluation feedback below, reconsider your material and feature selections, and try again.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('studio', level)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 min-h-[44px] text-sm font-bold text-white shadow-sm hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="h-4 w-4 shrink-0" />
              <span>Return to Design Studio / Improve My Design</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3.5 min-h-[44px] text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <span>View Attempt History</span>
            </button>
          </div>
        </section>
      )}

      {/* Key Metrics Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Final WSM Score</div>
          <div className="mt-1 font-mono text-2xl font-bold text-slate-950 tabular-nums">
            {evaluation.wsmScore.toFixed(2)}
            <span className="text-xs font-normal text-slate-500"> / 10.00</span>
          </div>
          <div
            className={`mt-1 text-xs font-semibold ${
              evaluation.meetsWsmTarget ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            Target ≥ {evaluation.targetWsm.toFixed(2)} (
            {evaluation.meetsWsmTarget ? 'Met' : 'Below Target'})
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Manufacturing Cost</div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              evaluation.withinBudget ? 'text-slate-950' : 'text-red-700'
            }`}
          >
            ${totalCost.toFixed(2)}
          </div>
          <div className="mt-1 text-xs text-slate-600 font-mono">
            Budget Limit: ${budget.toFixed(2)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">
            {evaluation.withinBudget ? 'Remaining Budget' : 'Budget Exceeded By'}
          </div>
          <div
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              evaluation.withinBudget ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            ${(evaluation.withinBudget ? remainingBudget : budgetExcess).toFixed(2)}
          </div>
          <div
            className={`mt-1 text-xs font-semibold ${
              evaluation.withinBudget ? 'text-emerald-700' : 'text-red-700'
            }`}
          >
            {evaluation.withinBudget ? 'Within Budget' : 'Over Budget'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Evaluation Outcome</div>
          <div
            className={`mt-1 font-display text-xl font-bold ${
              passed ? 'text-emerald-700' : 'text-amber-700'
            }`}
          >
            {passed ? 'Passed' : 'Needs Redesign'}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Level {level} · {productTitle}
          </div>
        </div>
      </section>

      {/* WSM Criteria Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900">
            Weighted Scoring Model (WSM) Breakdown
          </h2>
          <div className="font-mono text-xs text-slate-600 tabular-nums">
            WSM ={' '}
            {evaluation.criteria
              .map((c) => `(${c.weight.toFixed(2)}×${c.rawScore.toFixed(2)})`)
              .join(' + ')}{' '}
            = <strong className="text-slate-950">{evaluation.wsmScore.toFixed(2)}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {evaluation.criteria.map((c) => (
            <div
              key={c.key}
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-900">
                  {c.label} ({Math.round(c.weight * 100)}%)
                </span>
                <span className="font-mono font-bold text-slate-900 tabular-nums">
                  {c.rawScore.toFixed(2)} / 10
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-[#2DCED9]"
                  style={{ width: `${Math.min(100, c.rawScore * 10)}%` }}
                />
              </div>
              <div className="font-mono text-xs text-slate-600 tabular-nums">
                Weighted Contribution: {c.rawScore.toFixed(2)} × {c.weight.toFixed(2)} ={' '}
                <strong className="text-slate-950">{c.weightedScore.toFixed(2)}</strong>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{c.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Engineering Decision Explanation & Redesign Guidance */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Engineering Feedback & Trade-Off Analysis
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {evaluation.feedback.tradeOffSummary}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          {evaluation.feedback.strengths.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-bold text-slate-900 mb-2">
                Successful Design Decisions
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {evaluation.feedback.strengths.map((s) => (
                  <li key={s}>• {s}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.feedback.improvements.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-bold text-slate-900 mb-2">Areas to Improve</div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {evaluation.feedback.improvements.map((imp) => (
                  <li key={imp}>• {imp}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.feedback.redesignSuggestions.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <div className="text-xs font-bold text-slate-900 mb-2">Redesign Suggestions</div>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {evaluation.feedback.redesignSuggestions.map((sug) => (
                  <li key={sug}>• {sug}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {newBadges.length > 0 && (
          <div className="rounded-xl border border-[#EFC62D]/60 bg-[#EFC62D]/15 p-4 flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-900">
            <Award className="h-5 w-5 text-[#B45309] shrink-0" />
            <span>New Achievement Badge Unlocked: {newBadges.join(', ')}</span>
          </div>
        )}
      </section>
    </div>
  );
};
