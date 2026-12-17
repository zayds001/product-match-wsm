import React from 'react';
import {
  ArrowRight,
  Compass,
  Sliders,
  DollarSign,
  Calculator,
  RefreshCw,
  Award,
} from 'lucide-react';
import type { PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface InstructionsViewProps {
  player: PlayerProfile | null;
  onNavigate: (route: AppRoute, level?: number) => void;
}

export const InstructionsView: React.FC<InstructionsViewProps> = ({
  player,
  onNavigate,
}) => {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-semibold text-[#0E7490]">Simulation Briefing</p>
        <h1 className="mt-1 font-display text-2xl sm:text-4xl font-bold text-slate-900">
          How to Play Product Match
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
          Welcome to Product Match! Your mission is to engineer three everyday products—a Water Bottle, a Study Lamp, and a School Bag—that delight users while staying economically feasible. Remember the core Industrial Engineering lesson: an attractive product only succeeds if it balances functionality, material quality, and production cost.
        </p>
      </div>

      {/* Step Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: Compass,
            title: '1. Inspect the Product Showroom',
            text: 'Use Exterior, Interior Cutaway, Exploded, and 360° controls to inspect how components work together. Test interactive mechanisms like bottle lids, water fill, lamp dimming, or backpack compartments.',
          },
          {
            icon: Sliders,
            title: '2. Select Materials & Features',
            text: 'Compare substrate durability, weight, and cost inside the Material Lab. Every option updates your live prototype preview and technical criterion scores immediately.',
          },
          {
            icon: DollarSign,
            title: '3. Respect the Production Budget',
            text: 'Each mission defines a hard unit cost ceiling. Even a high-scoring design will fail if Total Production Cost exceeds the Available Budget.',
          },
          {
            icon: RefreshCw,
            title: '4. Interpret Feedback & Redesign',
            text: 'If your design fails budget or WSM targets, read the contextual engineering feedback, adjust costly or under-performing parts, and resubmit until passed.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3"
            >
              <Icon className="h-6 w-6 text-[#0E7490]" />
              <h2 className="font-display text-lg font-bold text-slate-900">{card.title}</h2>
              <p className="text-sm text-slate-600 leading-relaxed">{card.text}</p>
            </div>
          );
        })}
      </div>

      {/* WSM Formula Explainer */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2 text-[#0E7490] text-xs font-semibold">
          <Calculator className="h-4 w-4" />
          <span>Industrial Engineering Evaluation Model</span>
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
          Understanding the Weighted Scoring Model (WSM)
        </h2>

        <div className="mt-4 rounded-xl bg-slate-900 text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400">Mathematical Formula</div>
            <div className="mt-1 font-mono text-xl sm:text-2xl font-bold text-[#2DCED9]">
              WSM = Σ ( wᵢ × sᵢ )
            </div>
          </div>
          <div className="text-xs sm:text-sm text-slate-300 max-w-md">
            Each criterion score <span className="font-mono text-white">sᵢ</span> (1.0 to 10.0) is multiplied by its priority weight <span className="font-mono text-white">wᵢ</span> (summing to 100%).
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
            <div className="text-sm font-bold text-slate-900">Functionality (40%–45%)</div>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Practical usability: sealing, thermal retention, lamp brightness/adjustability, laptop safety, and carrying ergonomics.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
            <div className="text-sm font-bold text-slate-900">Material Quality (30%–35%)</div>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Structural strength, surface finish abrasion resistance, hardware longevity, and material sustainability.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4">
            <div className="text-sm font-bold text-slate-900">Cost Efficiency (25%)</div>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Economic value per production dollar relative to the budget ceiling—rewarding smart engineering trade-offs.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
            <Award className="h-4 w-4 text-[#75C98A]" />
            <span>Complete Level 1 → Level 2 → Level 3 sequentially to unlock your Certificate.</span>
          </div>

          <button
            type="button"
            onClick={() =>
              player ? onNavigate('studio', player.currentLevel) : onNavigate('register')
            }
            className="pm-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold text-slate-950 shadow-sm hover:opacity-95"
          >
            <span>{player ? `Launch Level ${player.currentLevel} Studio` : 'Register to Begin'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
