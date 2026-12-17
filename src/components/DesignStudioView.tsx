import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  GitCompare,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  createProductForLevel,
  type MaterialSpec,
  type OptionGroup,
  type PlayerProfile,
  type ProductSelection,
  type WsmEvaluationResult,
} from '../shared/engineering';
import { evaluateLevelDesign, saveLevelDraft } from '../lib/api';
import { BottleShowroom } from './showrooms/BottleShowroom';
import { LampShowroom } from './showrooms/LampShowroom';
import { BagShowroom } from './showrooms/BagShowroom';
import type { AppRoute } from './Layout';
import type { LevelEvaluationOutcome } from './LevelResultView';

interface DesignStudioViewProps {
  level: number;
  player: PlayerProfile;
  materials: MaterialSpec[];
  onPlayerUpdated: (player: PlayerProfile) => void;
  onEvaluationCompleted: (outcome: LevelEvaluationOutcome) => void;
  onNavigate: (route: AppRoute, level?: number) => void;
}

type WizardStepDef =
  | { id: 'appearance'; label: string; subtitle: string }
  | { id: 'material'; label: string; subtitle: string }
  | { id: `option:${string}`; label: string; subtitle: string; group: OptionGroup }
  | { id: 'features'; label: string; subtitle: string }
  | { id: 'review'; label: string; subtitle: string };

export const DesignStudioView: React.FC<DesignStudioViewProps> = ({
  level,
  player,
  materials,
  onPlayerUpdated,
  onEvaluationCompleted,
  onNavigate,
}) => {
  const product = useMemo(() => createProductForLevel(level), [level]);
  const productMaterials = useMemo(() => product.getMaterials(materials), [product, materials]);
  const colorSwatches = useMemo(() => product.getColorSwatches(), [product]);
  const optionGroups = useMemo(() => product.getOptionGroups(), [product]);
  const featureList = useMemo(() => product.getFeatures(), [product]);

  // Organize product categories into sequential wizard steps without changing any options
  const wizardSteps = useMemo<WizardStepDef[]>(() => {
    const finishGroup = optionGroups.find((g) => g.key === 'finishId');
    const patternGroup = optionGroups.find((g) => g.key === 'patternId');
    const remainingGroups = optionGroups.filter(
      (g) => g.key !== 'finishId' && g.key !== 'patternId'
    );

    const appearanceStep: WizardStepDef =
      level === 3 && patternGroup && finishGroup
        ? {
            id: 'appearance',
            label: 'Colour, Pattern & Coating',
            subtitle: 'Choose the primary fabric colourway, surface weave pattern, and protective coating.',
          }
        : {
            id: 'appearance',
            label: 'Colour & Finish',
            subtitle: 'Select the exterior colour laboratory swatch and surface finish treatment.',
          };

    const steps: WizardStepDef[] = [
      appearanceStep,
      {
        id: 'material',
        label: 'Primary Material',
        subtitle: 'Compare substrate durability, mass, sustainability, and manufacturing cost.',
      },
      ...remainingGroups.map((group) => ({
        id: `option:${group.key}` as const,
        label: group.label,
        subtitle: group.helperText,
        group,
      })),
      {
        id: 'features',
        label: 'Additional Features',
        subtitle: `Toggle optional engineering features while staying within the $${product.budget.toFixed(2)} budget.`,
      },
      {
        id: 'review',
        label: 'Final Design Review',
        subtitle: 'Verify all configured components, production cost, and WSM readiness before submission.',
      },
    ];

    return steps;
  }, [level, optionGroups, product.budget]);

  const initialDesign =
    player.levelDesigns?.[String(level)] ?? product.getDefaultSelections();

  const [selections, setSelections] = useState<ProductSelection>(initialDesign);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [snapshot, setSnapshot] = useState<{
    selections: ProductSelection;
    evaluation: WsmEvaluationResult;
  } | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [showMaterialLab, setShowMaterialLab] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSavedNotice, setDraftSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const evalInFlightRef = useRef(false);

  useEffect(() => {
    const savedDesign = player.levelDesigns?.[String(level)];
    setSelections(savedDesign ?? product.getDefaultSelections());
    setActiveStepIndex(0);
    setCompletedSteps([]);
    setSnapshot(null);
    setDraftSavedNotice(false);
    setError(null);
    evalInFlightRef.current = false;
  }, [level, product]);

  // Live mathematical evaluation using OOP Product subclass
  const liveEvaluation = useMemo(
    () => product.evaluateDesign(selections, materials),
    [product, selections, materials]
  );

  const activeColor =
    colorSwatches.find((c) => c.id === selections.colorId) ?? colorSwatches[0];
  const activeMaterial =
    productMaterials.find((m) => m.id === selections.materialId) ?? productMaterials[0];
  const finishGroup = optionGroups.find((g) => g.key === 'finishId');
  const patternGroup = optionGroups.find((g) => g.key === 'patternId');

  const markStepCompleted = (index: number) => {
    setCompletedSteps((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  const updateSelection = (patch: Partial<ProductSelection>) => {
    setSelections((prev) => ({ ...prev, ...patch }));
    setDraftSavedNotice(false);
    markStepCompleted(activeStepIndex);
  };

  const toggleFeature = (featId: string) => {
    setSelections((prev) => {
      const exists = prev.features.includes(featId);
      return {
        ...prev,
        features: exists
          ? prev.features.filter((f) => f !== featId)
          : [...prev.features, featId],
      };
    });
    setDraftSavedNotice(false);
    markStepCompleted(activeStepIndex);
  };

  const goToStep = (targetIndex: number) => {
    if (targetIndex < 0 || targetIndex >= wizardSteps.length) return;
    if (targetIndex > activeStepIndex) {
      markStepCompleted(activeStepIndex);
    }
    setActiveStepIndex(targetIndex);
  };

  const handleNextStep = () => {
    markStepCompleted(activeStepIndex);
    if (activeStepIndex < wizardSteps.length - 1) {
      setActiveStepIndex((prev) => prev + 1);
    }
  };

  const handlePreviousStep = () => {
    if (activeStepIndex > 0) {
      setActiveStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setSelections(product.getDefaultSelections());
    setCompletedSteps([]);
    setActiveStepIndex(0);
    setDraftSavedNotice(false);
    setError(null);
  };

  const handleSaveSnapshot = () => {
    setSnapshot({
      selections: { ...selections, features: [...selections.features] },
      evaluation: liveEvaluation,
    });
    setShowComparison(true);
  };

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setError(null);
    setDraftSavedNotice(false);
    try {
      const res = await saveLevelDraft(level, selections);
      onPlayerUpdated(res.player);
      setDraftSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleEvaluateProduct = async () => {
    if (evalInFlightRef.current || submitting) {
      return;
    }
    evalInFlightRef.current = true;
    setSubmitting(true);
    setError(null);

    const submissionId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `sub_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    try {
      const res = await evaluateLevelDesign(level, selections, submissionId);
      markStepCompleted(activeStepIndex);
      onEvaluationCompleted({
        level,
        productTitle: product.title,
        evaluation: res.evaluation,
        attempt: res.attempt,
        newlyUnlockedLevel: res.newlyUnlockedLevel,
        newBadges: res.newBadges,
      });
      // Refresh player state after callback hands result route control
      onPlayerUpdated(res.player);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Evaluation could not be completed. Please review your selections and try again.'
      );
    } finally {
      evalInFlightRef.current = false;
      setSubmitting(false);
    }
  };

  const displayEval = liveEvaluation;
  const activeStep = wizardSteps[activeStepIndex] ?? wizardSteps[0];
  const progressPercent = Math.round(((activeStepIndex + 1) / wizardSteps.length) * 100);

  // Build structured review rows for Final Design Review step
  const reviewRows = useMemo(() => {
    const rows: Array<{
      stepIndex: number;
      category: string;
      selection: string;
      cost: string;
    }> = [];

    const finishOpt = finishGroup?.options.find((o) => o.id === selections.finishId);
    const patternOpt = patternGroup?.options.find((o) => o.id === selections.patternId);

    const appearanceParts = [activeColor.name];
    let appearanceCost = 0;
    if (patternOpt) {
      appearanceParts.push(patternOpt.name);
      appearanceCost += patternOpt.cost;
    }
    if (finishOpt) {
      appearanceParts.push(finishOpt.name);
      appearanceCost += finishOpt.cost;
    }

    rows.push({
      stepIndex: 0,
      category: wizardSteps[0].label,
      selection: appearanceParts.join(' · '),
      cost: `$${appearanceCost.toFixed(2)}`,
    });

    rows.push({
      stepIndex: 1,
      category: 'Primary Material',
      selection: `${activeMaterial.name} (Durability ${activeMaterial.durability}/10)`,
      cost: `$${activeMaterial.cost.toFixed(2)}`,
    });

    wizardSteps.forEach((step, idx) => {
      if (step.id.startsWith('option:') && 'group' in step) {
        const chosenOpt =
          step.group.options.find((o) => o.id === selections[step.group.key]) ??
          step.group.options[0];
        rows.push({
          stepIndex: idx,
          category: step.label,
          selection: chosenOpt.name,
          cost: `$${chosenOpt.cost.toFixed(2)}`,
        });
      }
    });

    const featuresStepIndex = wizardSteps.findIndex((s) => s.id === 'features');
    const selectedFeatures = featureList.filter((f) => selections.features.includes(f.id));
    const featuresTotal = selectedFeatures.reduce((sum, f) => sum + f.cost, 0);
    rows.push({
      stepIndex: featuresStepIndex >= 0 ? featuresStepIndex : wizardSteps.length - 2,
      category: 'Additional Features',
      selection:
        selectedFeatures.length > 0
          ? selectedFeatures.map((f) => f.name).join(', ')
          : 'None selected',
      cost: `+$${featuresTotal.toFixed(2)}`,
    });

    return rows;
  }, [
    activeColor.name,
    activeMaterial.cost,
    activeMaterial.durability,
    activeMaterial.name,
    featureList,
    finishGroup,
    patternGroup,
    selections,
    wizardSteps,
  ]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 sm:px-6 py-5 sm:py-7 space-y-5">
      {/* Studio Header Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate('missions')}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-slate-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Missions</span>
            </button>
            <span aria-hidden="true">·</span>
            <span>Level {product.level}</span>
            <span aria-hidden="true">·</span>
            <span>{product.difficulty}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#0E7490]">{product.missionTitle}</span>
          </div>
          <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-slate-900">
            {product.title} Design Studio
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 max-w-3xl">{product.scenario}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowMaterialLab((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors ${
              showMaterialLab
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FlaskConical className="h-3.5 w-3.5" />
            <span>Material Lab</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <GitCompare className="h-3.5 w-3.5" />
            <span>{snapshot ? 'Update Snapshot' : 'Compare Snapshot'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={savingDraft}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{savingDraft ? 'Saving...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 min-h-[40px] text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Optional Material Laboratory Panel */}
      {showMaterialLab && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Material Laboratory — {product.title} Substrates
              </h2>
              <p className="text-xs text-slate-500">
                Inspect engineering metrics across available substrates before locking in your build.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMaterialLab(false)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Close Lab
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-semibold">Material</th>
                  <th className="py-2 px-3 font-semibold">Category</th>
                  <th className="py-2 px-3 font-semibold">Cost</th>
                  <th className="py-2 px-3 font-semibold">Durability</th>
                  <th className="py-2 px-3 font-semibold">Base Mass</th>
                  <th className="py-2 px-3 font-semibold">Sustainability</th>
                  <th className="py-2 pl-3 font-semibold">Engineering Suitability</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {productMaterials.map((mat) => (
                  <tr
                    key={mat.id}
                    className={mat.id === selections.materialId ? 'bg-[#2DCED9]/10' : ''}
                  >
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">{mat.name}</td>
                    <td className="py-2.5 px-3 text-slate-600">{mat.category}</td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-900">
                      ${mat.cost.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-3 font-mono">{mat.durability}/10</td>
                    <td className="py-2.5 px-3 font-mono">{mat.weightGrams}g</td>
                    <td className="py-2.5 px-3 font-mono">{mat.sustainability}/10</td>
                    <td className="py-2.5 pl-3 text-slate-600">{mat.suitability}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Optional Snapshot Comparison */}
      {showComparison && snapshot && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Design Comparison: Saved Snapshot vs. Current Configuration
            </h2>
            <button
              type="button"
              onClick={() => setShowComparison(false)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Hide
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              {
                label: 'Production Cost',
                prev: `$${snapshot.evaluation.costBreakdown.totalCost.toFixed(2)}`,
                curr: `$${liveEvaluation.costBreakdown.totalCost.toFixed(2)}`,
              },
              {
                label: 'Functionality',
                prev: `${snapshot.evaluation.criteria[0].rawScore.toFixed(2)} / 10`,
                curr: `${liveEvaluation.criteria[0].rawScore.toFixed(2)} / 10`,
              },
              {
                label: 'Material Quality',
                prev: `${snapshot.evaluation.criteria[1].rawScore.toFixed(2)} / 10`,
                curr: `${liveEvaluation.criteria[1].rawScore.toFixed(2)} / 10`,
              },
              {
                label: 'Final WSM Score',
                prev: snapshot.evaluation.wsmScore.toFixed(2),
                curr: liveEvaluation.wsmScore.toFixed(2),
              },
            ].map((row) => (
              <div key={row.label} className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3">
                <div className="text-slate-500 font-medium">{row.label}</div>
                <div className="mt-1 flex items-baseline justify-between font-mono">
                  <span className="text-slate-500">Snap: {row.prev}</span>
                  <span className="font-bold text-slate-900">Now: {row.curr}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TOP SECTION: Design Evaluation Panel (Prominent live metrics & submission above Showroom/Wizard) */}
      <section
        aria-label="Design Evaluation Panel"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Design Evaluation Panel
            </h2>
            <p className="text-xs text-slate-500">
              Live Production Cost & Weighted Scoring Model (WSM) performance as you configure each step.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-3 text-xs font-mono text-slate-700">
              <span
                className={`font-semibold ${
                  displayEval.withinBudget ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {displayEval.withinBudget ? 'Within Budget' : 'Over Budget'}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span
                className={`font-semibold ${
                  displayEval.meetsWsmTarget ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {displayEval.meetsWsmTarget ? 'Meets WSM Target' : 'Below Target'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleEvaluateProduct}
              disabled={submitting}
              className="pm-gradient inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-slate-950 shadow-sm hover:opacity-95 disabled:opacity-60 whitespace-nowrap"
            >
              <span>{submitting ? 'Evaluating Your Design...' : 'Evaluate Product'}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Budget Card + Cost Breakdown */}
          <div
            className={`lg:col-span-5 rounded-xl border p-4 flex flex-col justify-between gap-3 min-w-0 ${
              displayEval.withinBudget
                ? 'border-slate-200 bg-[#F8FAFC]'
                : 'border-red-300 bg-red-50'
            }`}
          >
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                <span>Production Budget Check</span>
                <span className="font-mono font-semibold">
                  {displayEval.costBreakdown.utilizationPercent}% used
                </span>
              </div>

              <div className="mt-2.5 grid grid-cols-3 gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500">Total Cost</div>
                  <div
                    className={`font-mono text-base sm:text-lg font-bold tabular-nums ${
                      displayEval.withinBudget ? 'text-slate-900' : 'text-red-700'
                    }`}
                  >
                    ${displayEval.costBreakdown.totalCost.toFixed(2)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500">Budget</div>
                  <div className="font-mono text-base sm:text-lg font-bold text-slate-900 tabular-nums">
                    ${displayEval.costBreakdown.budget.toFixed(2)}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500">
                    {displayEval.withinBudget ? 'Remaining' : 'Over By'}
                  </div>
                  <div
                    className={`font-mono text-base sm:text-lg font-bold tabular-nums ${
                      displayEval.withinBudget ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    $
                    {(displayEval.withinBudget
                      ? displayEval.costBreakdown.remainingBudget
                      : displayEval.costBreakdown.budgetExcess
                    ).toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full transition-all duration-200 ${
                    displayEval.withinBudget ? 'pm-gradient' : 'bg-red-600'
                  }`}
                  style={{
                    width: `${Math.min(100, displayEval.costBreakdown.utilizationPercent)}%`,
                  }}
                />
              </div>
            </div>

            <details className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
              <summary className="cursor-pointer font-semibold text-slate-800">
                Itemized Production Cost Breakdown ({displayEval.costBreakdown.items.length} items)
              </summary>
              <div className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2 max-h-48 overflow-y-auto">
                {displayEval.costBreakdown.items.map((item, idx) => (
                  <div key={`${item.category}-${idx}`} className="flex justify-between gap-2">
                    <span className="text-slate-600 truncate">
                      {item.category}: <span className="text-slate-800">{item.label}</span>
                    </span>
                    <span className="font-mono font-semibold text-slate-900 shrink-0 tabular-nums">
                      ${item.cost.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </details>
          </div>

          {/* WSM Breakdown Card */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-xs font-medium text-slate-500">Live WSM Score</div>
                <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                  {displayEval.wsmScore.toFixed(2)}
                  <span className="text-sm font-normal text-slate-500"> / 10.00</span>
                </div>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-xs text-slate-500">Required Target</div>
                <div className="font-mono text-sm sm:text-base font-bold text-slate-800 tabular-nums">
                  ≥ {displayEval.targetWsm.toFixed(2)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-slate-200 pt-3">
              {displayEval.criteria.map((c) => (
                <div key={c.key} className="space-y-1.5 min-w-0">
                  <div className="flex items-center justify-between gap-1 text-xs">
                    <span className="font-semibold text-slate-800 truncate">
                      {c.label} ({Math.round(c.weight * 100)}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full bg-[#2DCED9] transition-all duration-200"
                      style={{ width: `${c.rawScore * 10}%` }}
                    />
                  </div>
                  <div className="font-mono text-[11px] text-slate-700 tabular-nums">
                    {c.rawScore.toFixed(2)} × {c.weight.toFixed(2)} ={' '}
                    <strong className="text-slate-950">{c.weightedScore.toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-2.5 text-xs font-mono text-slate-600 break-words tabular-nums">
              WSM ={' '}
              {displayEval.criteria
                .map((c) => `(${c.weight.toFixed(2)}×${c.rawScore.toFixed(2)})`)
                .join(' + ')}{' '}
              = <strong className="text-slate-950">{displayEval.wsmScore.toFixed(2)}</strong>
            </div>
          </div>
        </div>

        {draftSavedNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
            Design draft saved to your player profile.
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
          >
            {error}
          </div>
        )}
      </section>

      {/* MAIN STUDIO WORKSPACE: Interactive Showroom + Step-by-Step Configuration Wizard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Product Showroom (always mounted & responsive to wizard choices) */}
        <section
          aria-label="Interactive Product Showroom"
          className="lg:col-span-5 lg:sticky lg:top-20 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 min-w-0"
        >
          <div className="mb-3">
            <h2 className="font-display text-base font-bold text-slate-900">
              Interactive Product Showroom
            </h2>
            <p className="text-xs text-slate-500">
              Test mechanisms and inspect exterior, interior, and exploded assemblies live.
            </p>
          </div>

          {level === 1 && (
            <BottleShowroom
              selections={selections}
              materials={materials}
              estimatedWeightGrams={liveEvaluation.estimatedWeightGrams}
            />
          )}
          {level === 2 && (
            <LampShowroom
              selections={selections}
              materials={materials}
              estimatedWeightGrams={liveEvaluation.estimatedWeightGrams}
            />
          )}
          {level === 3 && (
            <BagShowroom
              selections={selections}
              materials={materials}
              estimatedWeightGrams={liveEvaluation.estimatedWeightGrams}
            />
          )}
        </section>

        {/* Step-by-Step Design Configuration Wizard */}
        <section
          aria-label="Step-by-Step Design Configuration"
          className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5 min-w-0"
        >
          {/* Wizard Progress Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#0E7490] font-mono">
                  Step {activeStepIndex + 1} of {wizardSteps.length} · {progressPercent}% Guided Progress
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 mt-0.5">
                  {activeStep.label}
                </h2>
              </div>
              <div className="text-xs text-slate-500 font-mono">
                {completedSteps.length}/{wizardSteps.length - 1} stages configured
              </div>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="pm-gradient h-full transition-all duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Step Navigation Bar */}
            <nav
              aria-label="Design Configuration Steps"
              className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-1 sm:flex-wrap"
            >
              {wizardSteps.map((step, idx) => {
                const isActive = idx === activeStepIndex;
                const isCompleted = !isActive && completedSteps.includes(idx);

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => goToStep(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                        : isCompleted
                        ? 'border-[#75C98A] bg-[#75C98A]/15 text-slate-900 hover:bg-[#75C98A]/25'
                        : 'border-slate-200 bg-[#F8FAFC] text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <span
                      className={`inline-flex h-5 w-5 items-center justify-center rounded-md font-mono text-[11px] font-bold shrink-0 ${
                        isActive
                          ? 'bg-[#2DCED9] text-slate-950'
                          : isCompleted
                          ? 'bg-[#75C98A] text-slate-950'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
                    </span>
                    <span>{step.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Active Step Content (Only one configuration category shown at a time) */}
          <div className="border-t border-slate-100 pt-4 space-y-5 min-w-0">
            <p className="text-xs sm:text-sm text-slate-600">{activeStep.subtitle}</p>

            {/* STEP: Colour & Finish (plus Surface Pattern on Bag) */}
            {activeStep.id === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center justify-between text-xs mb-2.5">
                    <span className="font-semibold text-slate-800">Color Laboratory</span>
                    <span className="font-semibold text-[#0E7490]">{activeColor.name}</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {colorSwatches.map((swatch) => {
                      const selected = selections.colorId === swatch.id;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => updateSelection({ colorId: swatch.id })}
                          aria-label={`Select color ${swatch.name}`}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 min-h-[44px] text-xs font-medium transition-all ${
                            selected
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span className="whitespace-nowrap">{swatch.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {patternGroup && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{patternGroup.label}</div>
                    <p className="text-xs text-slate-500 mb-2.5">{patternGroup.helperText}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {patternGroup.options.map((opt) => {
                        const selected = selections[patternGroup.key] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateSelection({ [patternGroup.key]: opt.id })}
                            className={`w-full text-left rounded-xl border p-3.5 min-h-[44px] transition-colors ${
                              selected
                                ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs sm:text-sm font-semibold text-slate-900">
                                {opt.name}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-900 shrink-0 tabular-nums">
                                ${opt.cost.toFixed(2)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {finishGroup && (
                  <div>
                    <div className="text-xs font-semibold text-slate-800">{finishGroup.label}</div>
                    <p className="text-xs text-slate-500 mb-2.5">{finishGroup.helperText}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {finishGroup.options.map((opt) => {
                        const selected = selections[finishGroup.key] === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updateSelection({ [finishGroup.key]: opt.id })}
                            className={`w-full text-left rounded-xl border p-3.5 min-h-[44px] transition-colors ${
                              selected
                                ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-xs sm:text-sm font-semibold text-slate-900">
                                {opt.name}
                              </span>
                              <span className="font-mono text-xs font-bold text-slate-900 shrink-0 tabular-nums">
                                ${opt.cost.toFixed(2)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">{opt.description}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* STEP: Primary Material */}
            {activeStep.id === 'material' && (
              <div>
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-semibold text-slate-800">Available Engineering Substrates</span>
                  <span className="font-mono text-slate-500">
                    Selected Durability: {activeMaterial.durability}/10
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {productMaterials.map((mat) => {
                    const selected = selections.materialId === mat.id;
                    return (
                      <button
                        key={mat.id}
                        type="button"
                        onClick={() => updateSelection({ materialId: mat.id })}
                        className={`w-full text-left rounded-xl border p-4 min-h-[44px] transition-colors ${
                          selected
                            ? 'border-[#2DCED9] bg-[#2DCED9]/10 ring-1 ring-[#2DCED9]/30'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <span className="text-sm font-semibold text-slate-900">{mat.name}</span>
                            <div className="mt-0.5 text-[11px] font-mono text-slate-500">
                              {mat.category} · Durability {mat.durability}/10 · Sustainability{' '}
                              {mat.sustainability}/10 · {mat.weightGrams}g
                            </div>
                          </div>
                          <span className="font-mono text-sm font-bold text-slate-900 shrink-0 tabular-nums">
                            ${mat.cost.toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                          {mat.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP: Product-Specific Option Group */}
            {activeStep.id.startsWith('option:') && 'group' in activeStep && (
              <div className="grid grid-cols-1 gap-2.5">
                {activeStep.group.options.map((opt) => {
                  const selected = selections[activeStep.group.key] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateSelection({ [activeStep.group.key]: opt.id })}
                      className={`w-full text-left rounded-xl border p-4 min-h-[44px] transition-colors ${
                        selected
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900/10'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-semibold text-slate-900">{opt.name}</span>
                        <span className="font-mono text-sm font-bold text-slate-900 shrink-0 tabular-nums">
                          ${opt.cost.toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* STEP: Additional Functional Features */}
            {activeStep.id === 'features' && (
              <div className="space-y-2.5">
                {featureList.map((feat) => {
                  const checked = selections.features.includes(feat.id);
                  return (
                    <label
                      key={feat.id}
                      className={`flex items-start gap-3 rounded-xl border p-4 min-h-[44px] cursor-pointer transition-colors ${
                        checked
                          ? 'border-[#75C98A] bg-[#75C98A]/10'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFeature(feat.id)}
                        className="mt-0.5 h-4 w-4 rounded accent-slate-900 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">{feat.name}</span>
                          <span className="font-mono text-sm font-bold text-slate-900 shrink-0 tabular-nums">
                            +${feat.cost.toFixed(2)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {/* STEP: Final Design Review */}
            {activeStep.id === 'review' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] divide-y divide-slate-200">
                  {reviewRows.map((row) => (
                    <div
                      key={row.category}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-500">{row.category}</div>
                        <div className="mt-0.5 font-semibold text-slate-900 break-words">
                          {row.selection}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <span className="font-mono font-bold text-slate-900 tabular-nums">
                          {row.cost}
                        </span>
                        <button
                          type="button"
                          onClick={() => goToStep(row.stepIndex)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span>
                    Configuration checklist complete ({product.title} · Est. Mass{' '}
                    <span className="font-mono font-semibold text-slate-900">
                      {liveEvaluation.estimatedWeightGrams}g
                    </span>
                    ). Click <strong className="text-slate-900">Evaluate Product</strong> in the Design Evaluation Panel above when ready.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Wizard Footer Controls (Previous / Next) */}
          <div className="border-t border-slate-200 pt-4 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={handlePreviousStep}
              disabled={activeStepIndex === 0}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4 shrink-0" />
              <span>Previous Step</span>
            </button>

            {activeStepIndex < wizardSteps.length - 1 ? (
              <button
                type="button"
                onClick={handleNextStep}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 min-h-[44px] text-xs sm:text-sm font-bold text-white hover:bg-slate-800"
              >
                <span>Next: {wizardSteps[activeStepIndex + 1].label}</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToStep(0)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <span>Review From Step 1</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
