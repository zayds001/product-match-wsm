import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Sliders,
  Calculator,
  Award,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import type { LevelCatalogEntry } from '../lib/api';
import type { PlayerProfile } from '../shared/engineering';
import type { AppRoute } from './Layout';

interface DashboardViewProps {
  levels: LevelCatalogEntry[];
  player: PlayerProfile | null;
  onNavigate: (route: AppRoute, level?: number) => void;
}

const ProductPhoto: React.FC<{ src: string; alt: string; className?: string }> = ({
  src,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-slate-100 text-slate-500 p-6 ${className}`}
      >
        <Compass className="h-8 w-8 mb-2 text-[#2DCED9]" />
        <span className="text-xs font-medium text-center">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  levels,
  player,
  onNavigate,
}) => {
  const completedCount = player?.completedLevels.length ?? 0;

  return (
    <div className="flex flex-col">
      {/* Main Hero with Official Gradient */}
      <section className="pm-gradient text-slate-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col justify-center min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-slate-900/80 mb-2.5">
                IISE Area 13 · Industrial Engineering Simulation
              </p>
              <h1
                className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-slate-950 leading-[1.12]"
                style={{ textWrap: 'balance' }}
              >
                PRODUCT MATCH – GUESS AND DESIGN A PRODUCT
              </h1>
              <p className="mt-3.5 text-sm sm:text-base lg:text-lg text-slate-900/90 leading-relaxed max-w-xl">
                Step inside an interactive engineering studio. Inspect real product assemblies, choose materials and features, manage manufacturing budgets, and validate your decisions with the Weighted Scoring Model (WSM).
              </p>

              <div className="mt-6 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    player
                      ? onNavigate(
                          completedCount === 3 ? 'congratulations' : 'studio',
                          player.currentLevel
                        )
                      : onNavigate('register')
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 min-h-[44px] text-sm sm:text-base font-bold text-white shadow-sm hover:bg-slate-800 transition-colors"
                >
                  <span>{player ? 'Continue Design Studio' : 'Start Game'}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('instructions')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/95 px-5 py-3.5 min-h-[44px] text-sm sm:text-base font-semibold text-slate-900 shadow-sm hover:bg-white transition-colors"
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>How to Play</span>
                </button>
              </div>

              {player && (
                <div className="mt-5 rounded-xl bg-white/90 backdrop-blur px-4 py-3 text-sm text-slate-900 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold">{player.fullName}</span>
                    <span className="mx-2 text-slate-400">·</span>
                    <span className="font-mono text-xs sm:text-sm">
                      {completedCount}/3 Missions Completed
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('progress')}
                    className="text-xs font-bold text-slate-900 underline underline-offset-4 hover:opacity-75 shrink-0"
                  >
                    View Progress
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 min-w-0">
              <div className="overflow-hidden rounded-2xl border border-white/60 bg-white/35 shadow-lg">
                <ProductPhoto
                  src="/images/hero_design_studio_1797430136690.jpg"
                  alt="Product Match Industrial Engineering design workbench with water bottle, study lamp, and school bag prototypes"
                  className="w-full aspect-video object-contain block"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Summary Strip Below Split */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Three Product Missions',
                value: 'Bottle · Lamp · Bag',
              },
              {
                label: 'Evaluation Engine',
                value: 'WSM = Σ(wᵢ × sᵢ)',
              },
              {
                label: 'Core Trade-Offs',
                value: 'Function · Quality · Cost',
              },
              {
                label: 'Academic Standard',
                value: 'IISE Area 13 Aligned',
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-white/90 px-4 py-3.5 text-slate-900 shadow-sm"
              >
                <div className="text-xs font-medium text-slate-600">{stat.label}</div>
                <div className="mt-1 font-display text-sm sm:text-base font-bold text-slate-950">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How to Play Section */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#0E7490]">Simulation Workflow</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              How Product Match Works
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('instructions')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-[#0E7490] transition-colors self-start sm:self-auto"
          >
            <span>Read Full Instructions</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              step: '01',
              title: 'Inspect the Showroom',
              body: 'Explore exterior, interior cutaway, and exploded component views before choosing parts.',
              icon: Compass,
            },
            {
              step: '02',
              title: 'Configure Engineering Specs',
              body: 'Select materials, finishes, structures, and functional features while monitoring unit cost.',
              icon: Sliders,
            },
            {
              step: '03',
              title: 'Evaluate with WSM',
              body: 'Balance Functionality, Material Quality, and Cost Efficiency to hit the target score under budget.',
              icon: Calculator,
            },
            {
              step: '04',
              title: 'Unlock & Earn Certificate',
              body: 'Complete Level 1, 2, and 3 sequentially to receive your verified completion certificate.',
              icon: Award,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-400">
                    Step {item.step}
                  </span>
                  <Icon className="h-5 w-5 text-[#0E7490]" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Three Product Mission Cards */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
          <div className="mb-8">
            <p className="text-xs font-semibold text-[#0E7490]">Sequential Challenges</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Three Engineering Missions
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
              An attractive design alone is never enough—every mission tests whether your configuration satisfies customer requirements, durability, and budget limits.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {levels.map((lvl) => {
              const isCompleted = player?.completedLevels.includes(lvl.level) ?? false;
              const isUnlocked =
                !player
                  ? lvl.level === 1
                  : lvl.level <= player.currentLevel || isCompleted;

              return (
                <article
                  key={lvl.level}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] overflow-hidden flex flex-col min-w-0"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <ProductPhoto
                      src={lvl.imagePath}
                      alt={`${lvl.title} engineering challenge`}
                      className="h-full w-full object-contain block"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-800">Level {lvl.level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lvl.difficulty}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">Budget ${lvl.budget.toFixed(2)}</span>
                      </div>
                      <h3 className="mt-2 font-display text-xl font-bold text-slate-900">
                        {lvl.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-semibold text-[#0E7490]">
                        {lvl.missionTitle}
                      </p>
                      <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                        {lvl.scenario}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-200 pt-4 gap-2">
                      <div className="text-xs font-mono text-slate-600">
                        Target WSM ≥ {lvl.targetWsm.toFixed(2)}
                      </div>
                      {isCompleted ? (
                        <button
                          type="button"
                          onClick={() => onNavigate('studio', lvl.level)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Completed · Redesign</span>
                        </button>
                      ) : isUnlocked ? (
                        <button
                          type="button"
                          onClick={() =>
                            player ? onNavigate('studio', lvl.level) : onNavigate('register')
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 transition-colors"
                        >
                          <span>{player ? 'Enter Studio' : 'Start Level 1'}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
                          <Lock className="h-3.5 w-3.5" />
                          <span>Locked</span>
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
