export type ProductType = 'bottle' | 'lamp' | 'bag';

export interface MaterialSpec {
  id: string;
  productType: ProductType;
  name: string;
  category: string;
  cost: number;
  durability: number; // 1-10
  weightGrams: number;
  sustainability: number; // 1-10
  suitability: string;
  qualityDelta: number;
  functionalityDelta: number;
  description: string;
  swatchHex: string;
  isCustom?: boolean;
}

export class Material {
  public readonly id: string;
  public readonly productType: ProductType;
  public readonly name: string;
  public readonly category: string;
  public readonly cost: number;
  public readonly durability: number;
  public readonly weightGrams: number;
  public readonly sustainability: number;
  public readonly suitability: string;
  public readonly qualityDelta: number;
  public readonly functionalityDelta: number;
  public readonly description: string;
  public readonly swatchHex: string;
  public readonly isCustom: boolean;

  constructor(spec: MaterialSpec) {
    this.id = spec.id;
    this.productType = spec.productType;
    this.name = spec.name;
    this.category = spec.category;
    this.cost = spec.cost;
    this.durability = spec.durability;
    this.weightGrams = spec.weightGrams;
    this.sustainability = spec.sustainability;
    this.suitability = spec.suitability;
    this.qualityDelta = spec.qualityDelta;
    this.functionalityDelta = spec.functionalityDelta;
    this.description = spec.description;
    this.swatchHex = spec.swatchHex;
    this.isCustom = Boolean(spec.isCustom);
  }

  public getValueRatio(): number {
    return Number(((this.durability + this.sustainability) / Math.max(this.cost, 1)).toFixed(2));
  }

  public inspectProperties() {
    return {
      name: this.name,
      category: this.category,
      durability: this.durability,
      weightGrams: this.weightGrams,
      sustainability: this.sustainability,
      cost: this.cost,
      valueRatio: this.getValueRatio(),
      suitability: this.suitability,
      description: this.description,
    };
  }
}

export interface ColorOption {
  id: string;
  name: string;
  hex: string;
  accentHex: string;
}

export interface ProductOptionItem {
  id: string;
  name: string;
  cost: number;
  description: string;
  functionalityDelta: number;
  qualityDelta: number;
  weightDeltaGrams?: number;
  tag?: string;
}

export interface OptionGroup {
  key: 'structureId' | 'capacityId' | 'shapeId' | 'lidId' | 'finishId' | 'baseId' | 'armId' | 'headId' | 'ledSystemId' | 'patternId' | 'compartmentId' | 'closureId';
  label: string;
  helperText: string;
  options: ProductOptionItem[];
}

export interface FeatureOption {
  id: string;
  name: string;
  cost: number;
  description: string;
  functionalityDelta: number;
  qualityDelta: number;
  componentRole: string;
}

export interface ComponentInspectionItem {
  id: string;
  name: string;
  purpose: string;
  materialRole: string;
  designNote: string;
}

export interface ProductSelection {
  materialId: string;
  colorId: string;
  finishId: string;
  structureId?: string;
  capacityId?: string;
  shapeId?: string;
  lidId?: string;
  baseId?: string;
  armId?: string;
  headId?: string;
  ledSystemId?: string;
  patternId?: string;
  compartmentId?: string;
  closureId?: string;
  features: string[];
}

export interface CostLineItem {
  category: string;
  label: string;
  cost: number;
}

export interface CostBreakdown {
  items: CostLineItem[];
  totalCost: number;
  budget: number;
  remainingBudget: number;
  budgetExcess: number;
  withinBudget: boolean;
  utilizationPercent: number;
}

export interface CriterionEvaluation {
  key: 'functionality' | 'materialQuality' | 'costEfficiency';
  label: string;
  weight: number; // e.g. 0.40
  rawScore: number; // 1.0 - 10.0
  weightedScore: number; // weight * rawScore
  explanation: string;
  drivers: string[];
}

export interface EducationalFeedback {
  headline: string;
  statusLabel: string;
  strengths: string[];
  improvements: string[];
  tradeOffSummary: string;
  redesignSuggestions: string[];
}

export interface WsmEvaluationResult {
  level: number;
  productType: ProductType;
  missionTitle: string;
  costBreakdown: CostBreakdown;
  criteria: CriterionEvaluation[];
  wsmScore: number;
  targetWsm: number;
  meetsWsmTarget: boolean;
  withinBudget: boolean;
  passed: boolean;
  estimatedWeightGrams: number;
  feedback: EducationalFeedback;
}

export interface PlayerLevelResult {
  level: number;
  productType: ProductType;
  missionTitle: string;
  wsmScore: number;
  totalCost: number;
  budget: number;
  functionalityScore: number;
  materialQualityScore: number;
  costEfficiencyScore: number;
  passed: boolean;
  completedAt: string;
  selections: ProductSelection;
}

export interface EvaluationAttemptRecord {
  attemptId: string;
  playerId: string;
  level: number;
  productType: ProductType;
  selections: ProductSelection;
  totalCost: number;
  budget: number;
  remainingBudget: number;
  functionalityScore: number;
  materialQualityScore: number;
  costEfficiencyScore: number;
  wsmScore: number;
  targetWsm: number;
  passed: boolean;
  feedbackSummary: string;
  createdAt: string;
}

export interface PlayerProfile {
  playerId: string;
  fullName: string;
  currentLevel: number;
  completedLevels: number[];
  badges: string[];
  levelDesigns: Record<string, ProductSelection>;
  levelResults: Record<string, PlayerLevelResult>;
  attemptIds: string[];
  certificateRef?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateRecord {
  certificateRef: string;
  playerId: string;
  playerName: string;
  averageWsm: number;
  totalCostSaved: number;
  levelResults: PlayerLevelResult[];
  completedAt: string;
}

function clampScore(value: number, min = 1, max = 10): number {
  return Number(Math.max(min, Math.min(max, value)).toFixed(2));
}

export const BUILTIN_MATERIALS: MaterialSpec[] = [
  // Level 1: Water Bottle
  {
    id: 'bottle-bpa-plastic',
    productType: 'bottle',
    name: 'BPA-Free Tritan Copolyester',
    category: 'Polymer',
    cost: 4.5,
    durability: 6.5,
    weightGrams: 135,
    sustainability: 6.8,
    suitability: 'Lightweight daily hydration, shatter-resistant clarity, low unit cost',
    qualityDelta: 0.4,
    functionalityDelta: 0.9,
    description: 'Impact-resistant food-grade polymer ideal for budget-conscious portable bottles.',
    swatchHex: '#7DD3FC',
  },
  {
    id: 'bottle-aluminum',
    productType: 'bottle',
    name: 'Recycled Anodized Aluminum',
    category: 'Light Alloy',
    cost: 6.5,
    durability: 7.8,
    weightGrams: 180,
    sustainability: 8.6,
    suitability: 'Balanced strength-to-weight ratio with recyclable metallic body',
    qualityDelta: 1.5,
    functionalityDelta: 1.0,
    description: 'Lightweight corrosion-resistant alloy offering sturdy everyday protection at moderate cost.',
    swatchHex: '#94A3B8',
  },
  {
    id: 'bottle-stainless',
    productType: 'bottle',
    name: '304 Food-Grade Stainless Steel',
    category: 'Ferrous Alloy',
    cost: 9.5,
    durability: 9.5,
    weightGrams: 285,
    sustainability: 9.0,
    suitability: 'Maximum durability, zero flavor transfer, ideal for insulated vessels',
    qualityDelta: 2.7,
    functionalityDelta: 0.8,
    description: 'Architectural-grade stainless alloy engineered for multi-year thermal performance.',
    swatchHex: '#475569',
  },
  {
    id: 'bottle-glass',
    productType: 'bottle',
    name: 'Borosilicate Glass + Grip Sleeve',
    category: 'Silicate',
    cost: 8.5,
    durability: 6.8,
    weightGrams: 340,
    sustainability: 8.8,
    suitability: 'Purest taste profile, heavier mass, requires protective shock care',
    qualityDelta: 1.7,
    functionalityDelta: 0.3,
    description: 'Chemically inert borosilicate body delivering pure taste with higher mass.',
    swatchHex: '#BAE6FD',
  },

  // Level 2: Study Lamp
  {
    id: 'lamp-abs-plastic',
    productType: 'lamp',
    name: 'High-Impact ABS Polymer',
    category: 'Engineering Polymer',
    cost: 5.5,
    durability: 6.4,
    weightGrams: 420,
    sustainability: 6.0,
    suitability: 'Economical injection-molded housing, lightweight desk footprint',
    qualityDelta: 0.5,
    functionalityDelta: 0.4,
    description: 'Cost-effective thermoplastic suitable for entry-level student lamps.',
    swatchHex: '#CBD5E1',
  },
  {
    id: 'lamp-steel-hybrid',
    productType: 'lamp',
    name: 'Powder-Coated Steel & ABS',
    category: 'Composite Metal',
    cost: 8.5,
    durability: 8.3,
    weightGrams: 760,
    sustainability: 7.9,
    suitability: 'Strong structural neck stability with balanced manufacturing cost',
    qualityDelta: 1.9,
    functionalityDelta: 1.0,
    description: 'Reinforced steel structural tubing paired with precision molded joint housings.',
    swatchHex: '#64748B',
  },
  {
    id: 'lamp-anodized-alu',
    productType: 'lamp',
    name: 'CNC Anodized Aluminum',
    category: 'Precision Alloy',
    cost: 12.0,
    durability: 9.4,
    weightGrams: 690,
    sustainability: 9.1,
    suitability: 'Superior LED heat dissipation, rigid articulation, premium finish',
    qualityDelta: 2.9,
    functionalityDelta: 1.3,
    description: 'Extruded aluminum body acting as a passive heat sink to extend LED lifespan.',
    swatchHex: '#334155',
  },

  // Level 3: School Bag
  {
    id: 'bag-600d-poly',
    productType: 'bag',
    name: '600D Water-Resistant Polyester',
    category: 'Synthetic Textile',
    cost: 8.5,
    durability: 7.2,
    weightGrams: 540,
    sustainability: 6.9,
    suitability: 'Lightweight affordable daily campus fabric with DWR coating',
    qualityDelta: 0.8,
    functionalityDelta: 0.6,
    description: 'Versatile woven polyester balancing weight, moisture resistance, and unit cost.',
    swatchHex: '#64748B',
  },
  {
    id: 'bag-waxed-canvas',
    productType: 'bag',
    name: 'Heavyweight Waxed Cotton Canvas',
    category: 'Natural Textile',
    cost: 11.0,
    durability: 8.2,
    weightGrams: 780,
    sustainability: 8.7,
    suitability: 'Classic abrasion resistance and structured tactile character',
    qualityDelta: 1.9,
    functionalityDelta: 0.8,
    description: 'Tightly loomed 16oz cotton canvas treated for campus rain protection.',
    swatchHex: '#78716C',
  },
  {
    id: 'bag-ballistic-nylon',
    productType: 'bag',
    name: '1680D Ballistic Ripstop Nylon',
    category: 'Technical Textile',
    cost: 14.5,
    durability: 9.5,
    weightGrams: 670,
    sustainability: 8.2,
    suitability: 'Maximum tear strength, weather shielding, and high load longevity',
    qualityDelta: 2.9,
    functionalityDelta: 1.1,
    description: 'High-tenacity basketweave nylon engineered for heavy laptop and textbook loads.',
    swatchHex: '#1E293B',
  },
];

export const COLOR_SWATCHES: Record<ProductType, ColorOption[]> = {
  bottle: [
    { id: 'teal', name: 'Studio Teal', hex: '#2DCED9', accentHex: '#0E7490' },
    { id: 'green', name: 'Sage Mint', hex: '#75C98A', accentHex: '#15803D' },
    { id: 'yellow', name: 'Solar Amber', hex: '#EFC62D', accentHex: '#A16207' },
    { id: 'slate', name: 'Graphite Slate', hex: '#334155', accentHex: '#0F172A' },
    { id: 'coral', name: 'Terracotta Coral', hex: '#E06D53', accentHex: '#9A3412' },
  ],
  lamp: [
    { id: 'slate', name: 'Anodized Slate', hex: '#334155', accentHex: '#0F172A' },
    { id: 'teal', name: 'Studio Teal', hex: '#2DCED9', accentHex: '#0E7490' },
    { id: 'green', name: 'Eucalyptus Green', hex: '#75C98A', accentHex: '#166534' },
    { id: 'yellow', name: 'Ochre Yellow', hex: '#EFC62D', accentHex: '#A16207' },
    { id: 'sand', name: 'Warm Chalk', hex: '#E2E8F0', accentHex: '#475569' },
  ],
  bag: [
    { id: 'teal', name: 'Slate Teal', hex: '#2A8F99', accentHex: '#134E4A' },
    { id: 'green', name: 'Alpine Sage', hex: '#529968', accentHex: '#14532D' },
    { id: 'yellow', name: 'Harvest Ochre', hex: '#D4A822', accentHex: '#713F12' },
    { id: 'navy', name: 'Deep Charcoal', hex: '#273549', accentHex: '#0F172A' },
    { id: 'stone', name: 'Mineral Stone', hex: '#94A3B8', accentHex: '#334155' },
  ],
};

export abstract class Product {
  public readonly level: number;
  public readonly productType: ProductType;
  public readonly title: string;
  public readonly missionTitle: string;
  public readonly difficulty: 'Easy' | 'Medium' | 'Hard';
  public readonly budget: number;
  public readonly targetWsm: number;
  public readonly weights: {
    functionality: number;
    materialQuality: number;
    costEfficiency: number;
  };
  public readonly scenario: string;
  public readonly customerRequirements: string[];
  public readonly imagePath: string;
  public readonly components: ComponentInspectionItem[];

  protected constructor(params: {
    level: number;
    productType: ProductType;
    title: string;
    missionTitle: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    budget: number;
    targetWsm: number;
    weights: { functionality: number; materialQuality: number; costEfficiency: number };
    scenario: string;
    customerRequirements: string[];
    imagePath: string;
    components: ComponentInspectionItem[];
  }) {
    this.level = params.level;
    this.productType = params.productType;
    this.title = params.title;
    this.missionTitle = params.missionTitle;
    this.difficulty = params.difficulty;
    this.budget = params.budget;
    this.targetWsm = params.targetWsm;
    this.weights = params.weights;
    this.scenario = params.scenario;
    this.customerRequirements = params.customerRequirements;
    this.imagePath = params.imagePath;
    this.components = params.components;
  }

  public abstract getOptionGroups(): OptionGroup[];
  public abstract getFeatures(): FeatureOption[];
  public abstract getDefaultSelections(): ProductSelection;
  protected abstract evaluateFunctionality(selections: ProductSelection, material: Material): CriterionEvaluation;
  protected abstract evaluateMaterialQuality(selections: ProductSelection, material: Material): CriterionEvaluation;
  protected abstract computeWeightGrams(selections: ProductSelection, material: Material): number;
  protected abstract buildContextualSuggestions(
    selections: ProductSelection,
    material: Material,
    costBreakdown: CostBreakdown,
    funcEval: CriterionEvaluation,
    qualEval: CriterionEvaluation
  ): { strengths: string[]; improvements: string[]; suggestions: string[]; tradeOffSummary: string };

  public getMaterials(extraMaterials: MaterialSpec[] = []): Material[] {
    const byId = new Map<string, MaterialSpec>();
    for (const spec of [...BUILTIN_MATERIALS, ...extraMaterials]) {
      if (spec.productType === this.productType) {
        byId.set(spec.id, spec);
      }
    }
    return Array.from(byId.values()).map((spec) => new Material(spec));
  }

  public getColorSwatches(): ColorOption[] {
    return COLOR_SWATCHES[this.productType];
  }

  public resolveMaterial(materialId: string, extraMaterials: MaterialSpec[] = []): Material {
    const list = this.getMaterials(extraMaterials);
    return list.find((m) => m.id === materialId) ?? list[0];
  }

  public calculateCost(selections: ProductSelection, extraMaterials: MaterialSpec[] = []): CostBreakdown {
    const material = this.resolveMaterial(selections.materialId, extraMaterials);
    const items: CostLineItem[] = [
      { category: 'Material', label: material.name, cost: material.cost },
    ];

    for (const group of this.getOptionGroups()) {
      const selectedId = selections[group.key];
      const option = group.options.find((o) => o.id === selectedId) ?? group.options[0];
      items.push({
        category: group.label,
        label: option.name,
        cost: option.cost,
      });
    }

    const availableFeatures = this.getFeatures();
    for (const featId of selections.features) {
      const feat = availableFeatures.find((f) => f.id === featId);
      if (feat) {
        items.push({
          category: 'Feature',
          label: feat.name,
          cost: feat.cost,
        });
      }
    }

    const totalCost = Number(items.reduce((sum, item) => sum + item.cost, 0).toFixed(2));
    const remainingBudget = Number((this.budget - totalCost).toFixed(2));
    const budgetExcess = totalCost > this.budget ? Number((totalCost - this.budget).toFixed(2)) : 0;
    const withinBudget = totalCost <= this.budget;
    const utilizationPercent = Number(((totalCost / this.budget) * 100).toFixed(1));

    return {
      items,
      totalCost,
      budget: this.budget,
      remainingBudget,
      budgetExcess,
      withinBudget,
      utilizationPercent,
    };
  }

  protected evaluateCostEfficiency(
    costBreakdown: CostBreakdown,
    functionalityScore: number,
    materialQualityScore: number
  ): CriterionEvaluation {
    // Economic value evaluates performance delivered relative to budget utilization,
    // without double-penalizing budget failure inside the criterion itself beyond over-budget margin.
    const avgPerformance = (functionalityScore + materialQualityScore) / 2;
    const utilization = costBreakdown.totalCost / this.budget;

    let raw = 5.0;
    const drivers: string[] = [];

    if (utilization <= 1.0) {
      // Reward designs that use 65%-98% of budget to deliver strong performance, or save money cleanly
      const budgetHeadroomBonus = (1 - utilization) * 5.2;
      const valueDensityBonus = (avgPerformance / Math.max(utilization, 0.45)) * 0.34;
      raw = clampScore(4.2 + budgetHeadroomBonus + valueDensityBonus, 3.0, 9.8);
      drivers.push(
        `Budget utilization at ${costBreakdown.utilizationPercent}% leaves $${costBreakdown.remainingBudget.toFixed(2)} production margin.`
      );
      drivers.push(
        `Value-to-cost ratio delivers ${avgPerformance.toFixed(1)}/10 average technical score within target envelope.`
      );
    } else {
      const overrunRatio = utilization - 1.0;
      raw = clampScore(5.5 - overrunRatio * 12.0, 1.0, 5.5);
      drivers.push(
        `Production cost exceeds $${this.budget.toFixed(2)} budget by $${costBreakdown.budgetExcess.toFixed(2)}, reducing economic feasibility.`
      );
    }

    return {
      key: 'costEfficiency',
      label: 'Cost Efficiency',
      weight: this.weights.costEfficiency,
      rawScore: raw,
      weightedScore: Number((raw * this.weights.costEfficiency).toFixed(3)),
      explanation:
        'Measures economic value per dollar spent relative to the production budget ceiling without double-counting the hard budget gate.',
      drivers,
    };
  }

  public evaluateDesign(selections: ProductSelection, extraMaterials: MaterialSpec[] = []): WsmEvaluationResult {
    const material = this.resolveMaterial(selections.materialId, extraMaterials);
    const costBreakdown = this.calculateCost(selections, extraMaterials);

    const funcEval = this.evaluateFunctionality(selections, material);
    const qualEval = this.evaluateMaterialQuality(selections, material);
    const costEval = this.evaluateCostEfficiency(costBreakdown, funcEval.rawScore, qualEval.rawScore);

    const criteria = [funcEval, qualEval, costEval];
    const wsmScore = Number(
      criteria.reduce((sum, c) => sum + c.weight * c.rawScore, 0).toFixed(2)
    );

    const meetsWsmTarget = wsmScore >= this.targetWsm;
    const withinBudget = costBreakdown.withinBudget;
    const passed = meetsWsmTarget && withinBudget;

    const estimatedWeightGrams = this.computeWeightGrams(selections, material);
    const context = this.buildContextualSuggestions(selections, material, costBreakdown, funcEval, qualEval);

    let headline = 'Design Approved for Production';
    let statusLabel = 'PASSED — Meets WSM & Budget';

    if (!withinBudget && !meetsWsmTarget) {
      headline = 'Design Rejected — Over Budget & Below Target WSM';
      statusLabel = 'FAILED — Budget & WSM Deficit';
    } else if (!withinBudget) {
      headline = 'Design Rejected — Exceeds Production Budget';
      statusLabel = 'FAILED — Over Budget';
    } else if (!meetsWsmTarget) {
      headline = 'Design Rejected — WSM Score Below Target';
      statusLabel = 'FAILED — Below WSM Target';
    }

    return {
      level: this.level,
      productType: this.productType,
      missionTitle: this.missionTitle,
      costBreakdown,
      criteria,
      wsmScore,
      targetWsm: this.targetWsm,
      meetsWsmTarget,
      withinBudget,
      passed,
      estimatedWeightGrams,
      feedback: {
        headline,
        statusLabel,
        strengths: context.strengths,
        improvements: context.improvements,
        tradeOffSummary: context.tradeOffSummary,
        redesignSuggestions: context.suggestions,
      },
    };
  }
}

export class Bottle extends Product {
  constructor() {
    super({
      level: 1,
      productType: 'bottle',
      title: 'Water Bottle',
      missionTitle: 'THE PERFECT BOTTLE',
      difficulty: 'Easy',
      budget: 24.0,
      targetWsm: 7.6,
      weights: { functionality: 0.4, materialQuality: 0.35, costEfficiency: 0.25 },
      scenario:
        'Meet Daniel, a 200-level Industrial Engineering student whose daily university schedule involves back-to-back lectures, laboratory sessions, and long walks across campus buildings. He needs a reliable water bottle that is easy to carry, durable, convenient to use, and practical for everyday campus life—without exceeding a $24.00 unit manufacturing budget. Your mission is to understand his needs, select suitable materials and components, and balance functionality, material quality, and cost efficiency.',
      customerRequirements: [
        'Total production cost must not exceed $24.00 per unit.',
        'Weighted Scoring Model (WSM) must reach at least 7.60 / 10.00.',
        'Must demonstrate reliable sealing and practical daily campus portability.',
        'Material and construction choices must match intended thermal and durability performance.',
      ],
      imagePath: '/src/assets/images/catalog_water_bottle_1797430137639.jpg',
      components: [
        {
          id: 'lid',
          name: 'Closure & Sealing Cap',
          purpose: 'Prevents liquid spills during backpack transit and regulates drinking flow.',
          materialRole: 'BPA-free polypropylene collar with food-grade silicone O-ring.',
          designNote: 'Screw lids maximize sealing compression; flip-top lids optimize one-handed access.',
        },
        {
          id: 'wall',
          name: 'Inner & Outer Wall Shell',
          purpose: 'Contains liquid safely and governs thermal insulation and dent resistance.',
          materialRole: 'Single-wall polymer/alloy or double-wall vacuum-sealed shell.',
          designNote: 'Double-wall construction stops condensation and preserves temperature at higher unit cost.',
        },
        {
          id: 'body',
          name: 'Ergonomic Vessel Body',
          purpose: 'Shapes grip comfort, cup-holder fit, and internal volume capacity.',
          materialRole: 'Formed vessel with optional textured powder coating.',
          designNote: '750 ml contoured profiles balance hydration capacity against campus backpack weight.',
        },
        {
          id: 'base',
          name: 'Protective Base Assembly',
          purpose: 'Absorbs desk impact noise and reduces bottom denting or slipping.',
          materialRole: 'Stamped metallic bottom or removable elastomer silicone boot.',
          designNote: 'Adds stability on library desks and lowers drop damage rates.',
        },
      ],
    });
  }

  public getOptionGroups(): OptionGroup[] {
    return [
      {
        key: 'structureId',
        label: 'Wall Structure',
        helperText: 'Controls thermal retention, condensation, and structural rigidity.',
        options: [
          {
            id: 'single-wall',
            name: 'Single-Wall Shell',
            cost: 2.0,
            description: 'Lightweight single layer; sweats with ice water, minimal insulation.',
            functionalityDelta: 0.4,
            qualityDelta: 0.5,
            weightDeltaGrams: 0,
          },
          {
            id: 'double-wall',
            name: 'Double-Wall Vacuum',
            cost: 5.5,
            description: 'Insulated airless cavity keeps beverages cold for 18+ hours with zero condensation.',
            functionalityDelta: 1.8,
            qualityDelta: 1.9,
            weightDeltaGrams: 95,
          },
        ],
      },
      {
        key: 'capacityId',
        label: 'Capacity',
        helperText: 'Balances hydration duration against portability.',
        options: [
          {
            id: '500ml',
            name: '500 ml Compact',
            cost: 1.5,
            description: 'Fits small sling bags easily; requires more frequent refills.',
            functionalityDelta: 0.7,
            qualityDelta: 0.4,
            weightDeltaGrams: -30,
          },
          {
            id: '750ml',
            name: '750 ml Campus Standard',
            cost: 2.5,
            description: 'Ideal balance of all-day campus hydration and side-pocket fit.',
            functionalityDelta: 1.5,
            qualityDelta: 0.6,
            weightDeltaGrams: 20,
          },
          {
            id: '1000ml',
            name: '1000 ml Endurance',
            cost: 3.5,
            description: 'Maximum volume for full-day labs, heavier when filled.',
            functionalityDelta: 1.2,
            qualityDelta: 0.6,
            weightDeltaGrams: 75,
          },
        ],
      },
      {
        key: 'shapeId',
        label: 'Body Profile',
        helperText: 'Impacts grip ergonomics and backpack pocket fit.',
        options: [
          {
            id: 'cylindrical',
            name: 'Classic Cylindrical',
            cost: 1.0,
            description: 'Universal cupholder and backpack side-sleeve geometry.',
            functionalityDelta: 0.8,
            qualityDelta: 0.5,
          },
          {
            id: 'ergonomic',
            name: 'Contoured Grip',
            cost: 2.2,
            description: 'Tapered waist improves one-hand grip security.',
            functionalityDelta: 1.4,
            qualityDelta: 0.9,
          },
          {
            id: 'wide-mouth',
            name: 'Wide-Mouth Trail',
            cost: 1.8,
            description: 'Simplifies ice loading and internal brush cleaning.',
            functionalityDelta: 1.2,
            qualityDelta: 0.7,
          },
        ],
      },
      {
        key: 'lidId',
        label: 'Lid Mechanism',
        helperText: 'Determines spill safety and drinking ergonomics.',
        options: [
          {
            id: 'screw-lid',
            name: 'Precision Screw Cap',
            cost: 1.8,
            description: 'High-torque threaded closure offering maximum leak safety.',
            functionalityDelta: 1.2,
            qualityDelta: 1.0,
            weightDeltaGrams: 25,
          },
          {
            id: 'flip-top',
            name: 'One-Hand Flip-Top',
            cost: 2.8,
            description: 'Spring-latch spout for rapid hydration between lectures.',
            functionalityDelta: 1.6,
            qualityDelta: 0.8,
            weightDeltaGrams: 35,
          },
          {
            id: 'straw-lid',
            name: 'Integrated Straw Cap',
            cost: 3.2,
            description: 'Upright sip straw; higher part count requires careful cleaning.',
            functionalityDelta: 1.5,
            qualityDelta: 0.7,
            weightDeltaGrams: 42,
          },
        ],
      },
      {
        key: 'finishId',
        label: 'Surface Finish',
        helperText: 'Protects outer shell from scratches and improves tactile grip.',
        options: [
          {
            id: 'matte-standard',
            name: 'Standard Satin Coat',
            cost: 0.8,
            description: 'Clean economical finish suitable for indoor daily use.',
            functionalityDelta: 0.3,
            qualityDelta: 0.4,
          },
          {
            id: 'powder-coat',
            name: 'Textured Powder Coat',
            cost: 2.0,
            description: 'Abrasion-resistant textured coating prevents wet-hand slips.',
            functionalityDelta: 0.8,
            qualityDelta: 1.3,
          },
          {
            id: 'brushed-raw',
            name: 'Brushed Satin Finish',
            cost: 1.4,
            description: 'Showcases natural substrate grain with moderate scuff resistance.',
            functionalityDelta: 0.5,
            qualityDelta: 0.9,
          },
        ],
      },
    ];
  }

  public getFeatures(): FeatureOption[] {
    return [
      {
        id: 'thermal-insulation',
        name: 'Copper-Lined Thermal Shield',
        cost: 2.5,
        description: 'Reflective inner foil layer boosts hot/cold retention.',
        functionalityDelta: 1.1,
        qualityDelta: 0.9,
        componentRole: 'Inner Cavity Liner',
      },
      {
        id: 'silicone-seal',
        name: 'Dual Silicone Leak Gasket',
        cost: 1.2,
        description: 'Compression O-ring eliminates bag leaks.',
        functionalityDelta: 1.2,
        qualityDelta: 0.8,
        componentRole: 'Lid Thread Gasket',
      },
      {
        id: 'carry-loop',
        name: 'Integrated Carry Handle',
        cost: 1.3,
        description: 'Reinforced finger loop for effortless transit.',
        functionalityDelta: 0.9,
        qualityDelta: 0.4,
        componentRole: 'Cap Collar Loop',
      },
      {
        id: 'protective-base',
        name: 'Shock-Absorbing Base Boot',
        cost: 1.5,
        description: 'Silicone base bumper prevents desk clatter and dents.',
        functionalityDelta: 0.6,
        qualityDelta: 1.0,
        componentRole: 'Lower Base Guard',
      },
    ];
  }

  public getDefaultSelections(): ProductSelection {
    return {
      materialId: 'bottle-aluminum',
      colorId: 'teal',
      structureId: 'single-wall',
      capacityId: '500ml',
      shapeId: 'cylindrical',
      lidId: 'screw-lid',
      finishId: 'matte-standard',
      features: [],
    };
  }

  protected computeWeightGrams(selections: ProductSelection, material: Material): number {
    let weight = material.weightGrams;
    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]);
      if (opt?.weightDeltaGrams) weight += opt.weightDeltaGrams;
    }
    if (selections.features.includes('protective-base')) weight += 32;
    if (selections.features.includes('carry-loop')) weight += 18;
    return Math.max(90, weight);
  }

  protected evaluateFunctionality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 2.6 + material.functionalityDelta;
    const drivers: string[] = [];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.functionalityDelta * 0.72;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.functionalityDelta * 0.72;
      }
    }

    const weight = this.computeWeightGrams(selections, material);
    if (weight > 400) {
      score -= 0.45;
      drivers.push(`Empty mass (${weight}g) slightly reduces lightweight campus portability.`);
    } else {
      drivers.push(`Balanced empty mass (${weight}g) supports convenient daily carry.`);
    }

    if (selections.structureId === 'double-wall') {
      drivers.push('Double-wall cavity prevents exterior condensation and maintains drink temperature.');
    } else {
      drivers.push('Single-wall shell keeps mass low but offers minimal thermal insulation.');
    }

    if (selections.features.includes('silicone-seal')) {
      drivers.push('Dual silicone gasket protects laptops and notebooks from leaks.');
    } else {
      drivers.push('No auxiliary leak gasket selected—relies strictly on cap threads.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'functionality',
      label: 'Functionality',
      weight: this.weights.functionality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.functionality).toFixed(3)),
      explanation: 'Evaluates thermal usability, leak protection, capacity suitability, grip ergonomics, and portability.',
      drivers,
    };
  }

  protected evaluateMaterialQuality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 2.4 + material.durability * 0.34 + material.qualityDelta * 0.45;
    const drivers: string[] = [
      `${material.name} provides ${material.durability}/10 structural durability and ${material.sustainability}/10 recyclability.`,
    ];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.qualityDelta * 0.58;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.qualityDelta * 0.62;
      }
    }

    if (selections.finishId === 'powder-coat') {
      drivers.push('Textured powder coat resists surface abrasion during campus transit.');
    }
    if (selections.features.includes('protective-base')) {
      drivers.push('Protective silicone base boot reduces impact fatigue.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'materialQuality',
      label: 'Material Quality',
      weight: this.weights.materialQuality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.materialQuality).toFixed(3)),
      explanation: 'Measures structural durability, surface finish resilience, wall build integrity, and material longevity.',
      drivers,
    };
  }

  protected buildContextualSuggestions(
    selections: ProductSelection,
    material: Material,
    costBreakdown: CostBreakdown,
    funcEval: CriterionEvaluation,
    qualEval: CriterionEvaluation
  ) {
    const strengths: string[] = [];
    const improvements: string[] = [];
    const suggestions: string[] = [];

    if (costBreakdown.withinBudget) {
      strengths.push(`Stayed within the $${this.budget.toFixed(2)} budget ($${costBreakdown.remainingBudget.toFixed(2)} remaining).`);
    } else {
      improvements.push(`Exceeded the $${this.budget.toFixed(2)} production budget by $${costBreakdown.budgetExcess.toFixed(2)}.`);
      suggestions.push('Step down non-essential add-ons or swap to Recycled Anodized Aluminum ($6.50) to reclaim $3.00 in budget.');
    }

    if (funcEval.rawScore >= 7.8) {
      strengths.push(`Strong functionality (${funcEval.rawScore}/10) with practical capacity and user handling.`);
    } else {
      improvements.push(`Functionality (${funcEval.rawScore}/10) lacks key usability features expected by campus users.`);
      if (!selections.features.includes('silicone-seal')) {
        suggestions.push('Add the Dual Silicone Leak Gasket ($1.20) for high functionality gain per dollar.');
      }
      if (selections.structureId === 'single-wall') {
        suggestions.push('Upgrade to Double-Wall Vacuum ($5.50) if thermal retention is needed without breaking budget.');
      }
    }

    if (qualEval.rawScore >= 7.8) {
      strengths.push(`High material quality (${qualEval.rawScore}/10) backed by ${material.name}.`);
    } else {
      improvements.push(`Material quality (${qualEval.rawScore}/10) can be reinforced against daily drops and wear.`);
      suggestions.push('Consider Textured Powder Coat ($2.00) or 304 Stainless Steel / Recycled Aluminum for better durability.');
    }

    const tradeOffSummary = `Using ${material.name} ($${material.cost.toFixed(2)}) with ${selections.structureId === 'double-wall' ? 'double-wall vacuum construction' : 'single-wall construction'} yields a ${this.computeWeightGrams(selections, material)}g bottle at $${costBreakdown.totalCost.toFixed(2)}.`;

    return { strengths, improvements, suggestions, tradeOffSummary };
  }
}

export class Lamp extends Product {
  constructor() {
    super({
      level: 2,
      productType: 'lamp',
      title: 'Study Lamp',
      missionTitle: 'ILLUMINATE THE WORKSPACE',
      difficulty: 'Medium',
      budget: 38.0,
      targetWsm: 7.8,
      weights: { functionality: 0.45, materialQuality: 0.3, costEfficiency: 0.25 },
      scenario:
        'Meet Maya, a 200-level Computer Science student living in a shared university hostel who often reviews code and technical readings late at night while her roommate sleeps. Her current desk light flickers, tips easily on her crowded study table, and creates harsh screen glare. She needs an affordable, eye-safe, and adjustable study lamp that provides stable desk placement and energy-conscious LED illumination within a $38.00 manufacturing budget.',
      customerRequirements: [
        'Total production cost must stay at or below $38.00.',
        'Weighted Scoring Model (WSM) must achieve at least 7.80 / 10.00.',
        'Must support stable desk placement and glare-free study illumination.',
        'Balances LED performance, color temperature control, and energy efficiency.',
      ],
      imagePath: '/src/assets/images/catalog_study_lamp_1797430137647.jpg',
      components: [
        {
          id: 'head',
          name: 'Lamp Head & Optical Diffuser',
          purpose: 'Houses the LED emitter array and spreads light evenly across textbooks without harsh glare.',
          materialRole: 'Heat-dissipating metal or polymer shroud with frosted polycarbonate diffuser.',
          designNote: 'Swivel linear bars illuminate wide desk spreads more evenly than narrow cone shades.',
        },
        {
          id: 'led',
          name: 'LED Array & Power Driver',
          purpose: 'Converts low-voltage DC power into flicker-free illumination across warm, neutral, and cool modes.',
          materialRole: 'Surface-mount SMD LED PCB with constant-current thermal driver.',
          designNote: 'High-CRI LEDs improve reading contrast while keeping wattage disciplined.',
        },
        {
          id: 'arm',
          name: 'Articulated Support Arm',
          purpose: 'Positions the lamp head ergonomically above monitors or notebooks and routes internal wiring.',
          materialRole: 'Concealed low-voltage wire harness inside structural metal or gooseneck arm.',
          designNote: 'Dual-joint arms maintain exact height without drooping over time.',
        },
        {
          id: 'base',
          name: 'Weighted Base & Switch Console',
          purpose: 'Anchors the center of gravity to prevent tipping when the arm extends forward.',
          materialRole: 'Steel-ballasted base housing capacitive touch dimmer and temperature controls.',
          designNote: 'Weighted disc or tray bases prevent forward tip-over at full arm extension.',
        },
      ],
    });
  }

  public getOptionGroups(): OptionGroup[] {
    return [
      {
        key: 'baseId',
        label: 'Base Architecture',
        helperText: 'Governs desk footprint and anti-tip stability when the arm extends.',
        options: [
          {
            id: 'compact-clip',
            name: 'Desk-Edge Clamp Base',
            cost: 3.0,
            description: 'Zero desk footprint; clamps to desks up to 45mm thick.',
            functionalityDelta: 0.9,
            qualityDelta: 0.7,
            weightDeltaGrams: -140,
          },
          {
            id: 'weighted-disc',
            name: 'Weighted Disc Base',
            cost: 5.2,
            description: 'Steel-ballasted low-profile base resists forward tipping.',
            functionalityDelta: 1.3,
            qualityDelta: 1.4,
            weightDeltaGrams: 340,
          },
          {
            id: 'organizer-tray',
            name: 'Weighted Organizer Tray',
            cost: 6.5,
            description: 'Ballasted base with integrated pen & stationery recess.',
            functionalityDelta: 1.6,
            qualityDelta: 1.3,
            weightDeltaGrams: 410,
          },
        ],
      },
      {
        key: 'armId',
        label: 'Neck & Arm Structure',
        helperText: 'Controls reach, height flexibility, and mechanical hinge durability.',
        options: [
          {
            id: 'fixed-post',
            name: 'Fixed Angled Stem',
            cost: 2.5,
            description: 'Rigid single-piece stem; low cost but zero reach adjustment.',
            functionalityDelta: 0.3,
            qualityDelta: 0.8,
            weightDeltaGrams: 80,
          },
          {
            id: 'gooseneck',
            name: 'Flexible Gooseneck',
            cost: 4.5,
            description: 'Silicone-sleeved coiled neck allows quick 360° bending.',
            functionalityDelta: 1.3,
            qualityDelta: 0.9,
            weightDeltaGrams: 150,
          },
          {
            id: 'dual-articulated',
            name: 'Dual-Joint Articulated Arm',
            cost: 6.8,
            description: 'Precision machined tension hinges for exact task positioning.',
            functionalityDelta: 1.9,
            qualityDelta: 1.6,
            weightDeltaGrams: 240,
          },
        ],
      },
      {
        key: 'headId',
        label: 'Lamp Head Geometry',
        helperText: 'Determines light spread width and glare control.',
        options: [
          {
            id: 'fixed-cone',
            name: 'Focused Cone Shade',
            cost: 2.5,
            description: 'Compact spotlight hood; narrower illumination zone.',
            functionalityDelta: 0.6,
            qualityDelta: 0.7,
            weightDeltaGrams: 70,
          },
          {
            id: 'swivel-bar',
            name: 'Swivel Linear Diffuser',
            cost: 4.8,
            description: 'Wide anti-glare optical bar covers an entire open textbook & keyboard.',
            functionalityDelta: 1.7,
            qualityDelta: 1.4,
            weightDeltaGrams: 130,
          },
        ],
      },
      {
        key: 'ledSystemId',
        label: 'LED Lighting System',
        helperText: 'Balances illumination quality, eye comfort, and energy draw.',
        options: [
          {
            id: 'standard-led',
            name: '6W Standard Single-Tone LED',
            cost: 3.2,
            description: 'Basic 450-lumen output with fixed neutral color.',
            functionalityDelta: 0.5,
            qualityDelta: 0.6,
          },
          {
            id: 'high-cri-led',
            name: '9W High-CRI 95+ Eye-Care LED',
            cost: 5.8,
            description: 'Flicker-free 800-lumen study beam with low thermal load.',
            functionalityDelta: 1.8,
            qualityDelta: 1.6,
          },
          {
            id: 'dual-spectrum-led',
            name: '12W High-Output Studio LED',
            cost: 7.8,
            description: 'Maximum 1100-lumen output; higher wattage draws more energy.',
            functionalityDelta: 1.6,
            qualityDelta: 1.5,
          },
        ],
      },
      {
        key: 'finishId',
        label: 'Surface Finish',
        helperText: 'Enhances visual refinement and scratch resistance.',
        options: [
          {
            id: 'matte-bead',
            name: 'Matte Bead-Blast',
            cost: 1.2,
            description: 'Diffuses ambient glare off the lamp body.',
            functionalityDelta: 0.4,
            qualityDelta: 0.8,
          },
          {
            id: 'satin-coat',
            name: 'Satin Protective Coat',
            cost: 1.8,
            description: 'Fingerprint-resistant smooth satin coat.',
            functionalityDelta: 0.5,
            qualityDelta: 1.0,
          },
          {
            id: 'brushed-anodized',
            name: 'Brushed Metallic Finish',
            cost: 2.4,
            description: 'Crisp studio-grade brushed surface treatment.',
            functionalityDelta: 0.6,
            qualityDelta: 1.3,
          },
        ],
      },
    ];
  }

  public getFeatures(): FeatureOption[] {
    return [
      {
        id: 'dimmer-control',
        name: 'Stepless Touch Dimmer',
        cost: 2.2,
        description: 'Smoothly scales brightness from 20% night mode to 100% study focus.',
        functionalityDelta: 1.1,
        qualityDelta: 0.5,
        componentRole: 'Base Control Module',
      },
      {
        id: 'temp-selector',
        name: '3-Mode Color Temp Switch',
        cost: 2.4,
        description: 'Switches between Warm (3000K), Neutral (4500K), and Cool (6000K).',
        functionalityDelta: 1.2,
        qualityDelta: 0.5,
        componentRole: 'LED Spectrum Controller',
      },
      {
        id: 'energy-eco',
        name: 'Eco-Power Constant Driver',
        cost: 2.0,
        description: 'Reduces standby draw and improves LED driver efficiency by 22%.',
        functionalityDelta: 0.9,
        qualityDelta: 1.0,
        componentRole: 'Internal Power PCB',
      },
      {
        id: 'anti-slip-pad',
        name: 'Micro-Suction Base Pad',
        cost: 1.3,
        description: 'Prevents sliding on slick laminate study desks.',
        functionalityDelta: 0.6,
        qualityDelta: 0.7,
        componentRole: 'Under-Base Ring',
      },
    ];
  }

  public getDefaultSelections(): ProductSelection {
    return {
      materialId: 'lamp-abs-plastic',
      colorId: 'slate',
      finishId: 'matte-bead',
      baseId: 'compact-clip',
      armId: 'fixed-post',
      headId: 'fixed-cone',
      ledSystemId: 'standard-led',
      features: [],
    };
  }

  protected computeWeightGrams(selections: ProductSelection, material: Material): number {
    let weight = material.weightGrams;
    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]);
      if (opt?.weightDeltaGrams) weight += opt.weightDeltaGrams;
    }
    return Math.max(320, weight);
  }

  protected evaluateFunctionality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 2.0 + material.functionalityDelta;
    const drivers: string[] = [];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.functionalityDelta * 0.74;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.functionalityDelta * 0.65;
      }
    }

    if (selections.ledSystemId === 'high-cri-led') {
      drivers.push('9W High-CRI LED maximizes visual reading clarity without excessive energy draw.');
    } else if (selections.ledSystemId === 'dual-spectrum-led' && !selections.features.includes('energy-eco')) {
      score -= 0.35;
      drivers.push('12W LED delivers high brightness, though lacking an Eco-Power driver raises energy draw.');
    }

    if (selections.armId === 'fixed-post') {
      drivers.push('Fixed vertical stem restricts ergonomic beam angle adjustment.');
    } else {
      drivers.push('Adjustable arm geometry lets students direct light onto books without screen glare.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'functionality',
      label: 'Functionality',
      weight: this.weights.functionality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.functionality).toFixed(3)),
      explanation: 'Evaluates illumination quality, beam adjustability, desk stability, dimming/temperature control, and energy discipline.',
      drivers,
    };
  }

  protected evaluateMaterialQuality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 2.1 + material.durability * 0.34 + material.qualityDelta * 0.45;
    const drivers: string[] = [
      `${material.name} offers ${material.durability}/10 structural rigidity and thermal management.`,
    ];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.qualityDelta * 0.56;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.qualityDelta * 0.58;
      }
    }

    if (selections.baseId === 'weighted-disc' || selections.baseId === 'organizer-tray') {
      drivers.push('Ballasted base lowers center of gravity to resist forward tipping.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'materialQuality',
      label: 'Material Quality',
      weight: this.weights.materialQuality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.materialQuality).toFixed(3)),
      explanation: 'Evaluates chassis durability, hinge longevity, thermal dissipation, and base stability.',
      drivers,
    };
  }

  protected buildContextualSuggestions(
    selections: ProductSelection,
    material: Material,
    costBreakdown: CostBreakdown,
    funcEval: CriterionEvaluation,
    qualEval: CriterionEvaluation
  ) {
    const strengths: string[] = [];
    const improvements: string[] = [];
    const suggestions: string[] = [];

    if (costBreakdown.withinBudget) {
      strengths.push(`Production cost ($${costBreakdown.totalCost.toFixed(2)}) remains under the $${this.budget.toFixed(2)} target.`);
    } else {
      improvements.push(`Unit cost exceeds the $${this.budget.toFixed(2)} budget by $${costBreakdown.budgetExcess.toFixed(2)}.`);
      suggestions.push('Pair Powder-Coated Steel & ABS ($8.50) with the 9W High-CRI LED ($5.80) instead of the costliest 12W/CNC combination.');
    }

    if (funcEval.rawScore >= 8.0) {
      strengths.push(`High illumination & ergonomic functionality (${funcEval.rawScore}/10).`);
    } else {
      improvements.push(`Functionality (${funcEval.rawScore}/10) can be improved for multi-hour student study sessions.`);
      if (selections.headId === 'fixed-cone') {
        suggestions.push('Upgrade to the Swivel Linear Diffuser head ($4.80) for wider anti-glare desk coverage.');
      }
      if (!selections.features.includes('temp-selector') || !selections.features.includes('dimmer-control')) {
        suggestions.push('Include both Dimmer and 3-Mode Color Temperature controls to support day and late-night study.');
      }
    }

    if (qualEval.rawScore >= 7.8) {
      strengths.push(`Solid mechanical build quality (${qualEval.rawScore}/10) using ${material.name}.`);
    } else {
      improvements.push(`Structural quality (${qualEval.rawScore}/10) relies on lighter polymers or basic joints.`);
      suggestions.push('Select a Weighted Disc Base or Dual-Joint Articulated Arm to improve mechanical longevity.');
    }

    const tradeOffSummary = `Combining ${material.name} with ${selections.ledSystemId === 'high-cri-led' ? '9W High-CRI LED' : selections.ledSystemId === 'dual-spectrum-led' ? '12W High-Output LED' : '6W Standard LED'} balances thermal management and illumination at $${costBreakdown.totalCost.toFixed(2)}.`;

    return { strengths, improvements, suggestions, tradeOffSummary };
  }
}

export class Bag extends Product {
  constructor() {
    super({
      level: 3,
      productType: 'bag',
      title: 'School Bag',
      missionTitle: 'THE ULTIMATE SCHOOL BAG',
      difficulty: 'Hard',
      budget: 48.0,
      targetWsm: 8.0,
      weights: { functionality: 0.4, materialQuality: 0.35, costEfficiency: 0.25 },
      scenario:
        'Meet Aisha, a 300-level Engineering student whose university day begins with morning lectures, continues through laboratory sessions, and ends with late group-project meetings. She carries a 16-inch laptop, several engineering textbooks, stationery, and a water bottle, yet her current backpack strains her shoulders and leaves her equipment poorly protected. Design a comfortable, durable, well-organized university backpack that meets her everyday academic needs within a $48.00 manufacturing budget.',
      customerRequirements: [
        'Total manufacturing cost must not exceed $48.00 per unit.',
        'Weighted Scoring Model (WSM) must reach at least 8.00 / 10.00.',
        'Must protect electronics, organize study accessories, and distribute shoulder load ergonomically.',
        'Balances compartment complexity against fabric weight, stitching quality, and budget.',
      ],
      imagePath: '/src/assets/images/catalog_school_bag_1797430137369.jpg',
      components: [
        {
          id: 'main-shell',
          name: 'Outer Shell & Base Fabric',
          purpose: 'Shields books and electronics from rain, abrasion, and heavy floor drops.',
          materialRole: 'Denier-rated polyester, waxed canvas, or 1680D ballistic ripstop nylon.',
          designNote: 'Higher denier weaves raise tear resistance and cost while managing tare weight.',
        },
        {
          id: 'laptop-sleeve',
          name: 'Suspended Padded Laptop Sleeve',
          purpose: 'Suspends a 16-inch laptop above the bag floor to absorb vertical impact.',
          materialRole: 'Closed-cell EVA foam cradle lined with brushed tricot.',
          designNote: 'Essential for modern university students carrying laptops daily.',
        },
        {
          id: 'compartments',
          name: 'Main Cavity & Organizer Pockets',
          purpose: 'Separates textbooks, chargers, notebooks, and small stationery to speed access.',
          materialRole: 'Ripstop nylon dividers with mesh slip sleeves and reinforced zip tracks.',
          designNote: 'Tri-zone layouts improve organization but add cut-and-sew labor cost.',
        },
        {
          id: 'harness',
          name: 'Ergonomic Strap & Back Harness',
          purpose: 'Distributes 6–10 kg book loads evenly across shoulders and maintains lumbar airflow.',
          materialRole: 'Dual-density EVA shoulder foam paired with 3D breathable air-mesh back pad.',
          designNote: 'Critical ergonomic investment that reduces student shoulder strain.',
        },
      ],
    });
  }

  public getOptionGroups(): OptionGroup[] {
    return [
      {
        key: 'patternId',
        label: 'Surface Pattern',
        helperText: 'Visual aesthetic motif and panel construction.',
        options: [
          {
            id: 'solid-clean',
            name: 'Minimalist Solid Weave',
            cost: 0.0,
            description: 'Clean single-panel dye finish with lowest cut waste.',
            functionalityDelta: 0.3,
            qualityDelta: 0.5,
          },
          {
            id: 'tech-grid',
            name: 'Micro-Ripstop Grid',
            cost: 1.8,
            description: 'Crosshatch reinforcement weave limits tear propagation.',
            functionalityDelta: 0.5,
            qualityDelta: 1.0,
          },
          {
            id: 'two-tone',
            name: 'Two-Tone Panel Contrast',
            cost: 2.2,
            description: 'Reinforced dark lower boot panel hides floor scuffs.',
            functionalityDelta: 0.6,
            qualityDelta: 1.1,
          },
        ],
      },
      {
        key: 'shapeId',
        label: 'Bag Silhouette',
        helperText: 'Determines upright balance, internal packing geometry, and profile.',
        options: [
          {
            id: 'slim-daypack',
            name: 'Slim Commuter Profile',
            cost: 4.5,
            description: 'Streamlined frame keeps weight close to the spine; tighter book depth.',
            functionalityDelta: 0.8,
            qualityDelta: 0.9,
            weightDeltaGrams: -60,
          },
          {
            id: 'structured-box',
            name: 'Structured Campus Pack',
            cost: 6.5,
            description: 'Self-standing box silhouette protects binders and stands upright beside desks.',
            functionalityDelta: 1.5,
            qualityDelta: 1.4,
            weightDeltaGrams: 70,
          },
          {
            id: 'rolltop-expand',
            name: 'Expandable Roll-Top',
            cost: 7.5,
            description: 'Variable volume collar adapts to lab gear; slower quick-access.',
            functionalityDelta: 1.4,
            qualityDelta: 1.3,
            weightDeltaGrams: 95,
          },
        ],
      },
      {
        key: 'capacityId',
        label: 'Storage Capacity',
        helperText: 'Defines textbook + laptop carrying volume.',
        options: [
          {
            id: '18L',
            name: '18L Light Carry',
            cost: 2.5,
            description: 'Suits tablet + 2 notebooks; tight for heavy engineering textbooks.',
            functionalityDelta: 0.7,
            qualityDelta: 0.6,
            weightDeltaGrams: -50,
          },
          {
            id: '24L',
            name: '24L University Standard',
            cost: 4.2,
            description: 'Optimal volume for 16" laptop, 3 textbooks, charger pouch, and bottle.',
            functionalityDelta: 1.6,
            qualityDelta: 0.9,
            weightDeltaGrams: 40,
          },
          {
            id: '30L',
            name: '30L Full Expedition',
            cost: 5.8,
            description: 'High volume for books + gym gear; bulkier on crowded transit.',
            functionalityDelta: 1.3,
            qualityDelta: 0.9,
            weightDeltaGrams: 140,
          },
        ],
      },
      {
        key: 'compartmentId',
        label: 'Compartment Layout',
        helperText: 'Balances internal organization against stitching labor and tare weight.',
        options: [
          {
            id: 'single-main',
            name: 'Single Main Cavity',
            cost: 2.0,
            description: 'One large bay; lowest manufacturing complexity, minimal sorting.',
            functionalityDelta: 0.4,
            qualityDelta: 0.6,
            weightDeltaGrams: 0,
          },
          {
            id: 'dual-divided',
            name: 'Dual Tech & Book Bays',
            cost: 4.5,
            description: 'Dedicated padded tech zone separated from bulky textbooks.',
            functionalityDelta: 1.5,
            qualityDelta: 1.1,
            weightDeltaGrams: 85,
          },
          {
            id: 'tri-modular',
            name: 'Tri-Zone Modular Layout',
            cost: 6.8,
            description: 'Maximum separation with three main zip bays; adds fabric layers and weight.',
            functionalityDelta: 1.7,
            qualityDelta: 1.2,
            weightDeltaGrams: 170,
          },
        ],
      },
      {
        key: 'closureId',
        label: 'Zippers & Hardware',
        helperText: 'Zippers are the #1 failure point in student backpacks.',
        options: [
          {
            id: 'standard-zip',
            name: 'Standard Coil Zippers',
            cost: 2.0,
            description: 'Economical zippers suitable for light loads.',
            functionalityDelta: 0.5,
            qualityDelta: 0.5,
          },
          {
            id: 'ykk-weather',
            name: 'Weather-Sealed YKK Zippers',
            cost: 4.2,
            description: 'Self-healing heavy-gauge tracks with storm flaps and metal pulls.',
            functionalityDelta: 1.2,
            qualityDelta: 1.7,
          },
        ],
      },
      {
        key: 'finishId',
        label: 'Protective Coating',
        helperText: 'Shields woven fibers from rain and surface staining.',
        options: [
          {
            id: 'matte-standard',
            name: 'Standard DWR Spray',
            cost: 1.0,
            description: 'Light drizzle beading treatment.',
            functionalityDelta: 0.3,
            qualityDelta: 0.5,
          },
          {
            id: 'pu-weather',
            name: 'PU Weatherproof Backing',
            cost: 2.5,
            description: 'Hydrostatic inner lamination keeps lecture notes dry in downpours.',
            functionalityDelta: 0.9,
            qualityDelta: 1.3,
          },
        ],
      },
    ];
  }

  public getFeatures(): FeatureOption[] {
    return [
      {
        id: 'laptop-sleeve',
        name: 'Suspended 16" Laptop Sleeve',
        cost: 3.8,
        description: 'False-bottom EVA foam pocket protects laptops from floor drops.',
        functionalityDelta: 1.4,
        qualityDelta: 0.9,
        componentRole: 'Rear Tech Bay',
      },
      {
        id: 'bottle-pocket',
        name: 'Side Water Bottle Pocket',
        cost: 1.8,
        description: 'Elastic gusseted side sleeve isolates liquids outside main bay.',
        functionalityDelta: 0.9,
        qualityDelta: 0.4,
        componentRole: 'Exterior Side Gusset',
      },
      {
        id: 'front-organizer',
        name: 'Front Admin Organizer',
        cost: 2.4,
        description: 'Pen slots, key tether, and calculator/mouse zip pocket.',
        functionalityDelta: 1.0,
        qualityDelta: 0.4,
        componentRole: 'Front Zip Panel',
      },
      {
        id: 'padded-straps',
        name: 'Contoured Padded Straps',
        cost: 3.2,
        description: 'S-curve EVA foam straps prevent collarbone pressure.',
        functionalityDelta: 1.1,
        qualityDelta: 0.9,
        componentRole: 'Shoulder Harness',
      },
      {
        id: 'airflow-back',
        name: 'Ventilated Back Padding',
        cost: 3.0,
        description: 'Channeled 3D air-mesh lumbar support improves all-day comfort.',
        functionalityDelta: 1.0,
        qualityDelta: 0.9,
        componentRole: 'Lumbar Back Panel',
      },
    ];
  }

  public getDefaultSelections(): ProductSelection {
    return {
      materialId: 'bag-600d-poly',
      colorId: 'teal',
      patternId: 'solid-clean',
      shapeId: 'slim-daypack',
      capacityId: '18L',
      compartmentId: 'single-main',
      closureId: 'standard-zip',
      finishId: 'matte-standard',
      features: ['bottle-pocket'],
    };
  }

  protected computeWeightGrams(selections: ProductSelection, material: Material): number {
    let weight = material.weightGrams;
    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]);
      if (opt?.weightDeltaGrams) weight += opt.weightDeltaGrams;
    }
    if (selections.features.includes('laptop-sleeve')) weight += 90;
    if (selections.features.includes('padded-straps')) weight += 75;
    if (selections.features.includes('airflow-back')) weight += 85;
    return Math.max(450, weight);
  }

  protected evaluateFunctionality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 1.6 + material.functionalityDelta;
    const drivers: string[] = [];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.functionalityDelta * 0.62;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.functionalityDelta * 0.62;
      }
    }

    const weight = this.computeWeightGrams(selections, material);
    if (weight > 1100 && !selections.features.includes('padded-straps')) {
      score -= 0.45;
      drivers.push(`Heavier pack mass (${weight}g) without padded straps causes shoulder fatigue.`);
    } else {
      drivers.push(`Tare weight (${weight}g) pairs cleanly with selected ergonomic support.`);
    }

    if (selections.features.includes('laptop-sleeve')) {
      drivers.push('Suspended laptop sleeve protects electronics from bottom impact.');
    } else {
      drivers.push('No dedicated laptop protection sleeve selected—electronics share main book cavity.');
    }

    if (selections.compartmentId === 'single-main') {
      drivers.push('Single main cavity simplifies assembly but reduces study item organization.');
    } else {
      drivers.push('Multi-zone interior organizes textbooks, tech, and accessories effectively.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'functionality',
      label: 'Functionality',
      weight: this.weights.functionality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.functionality).toFixed(3)),
      explanation: 'Measures storage organization, laptop protection, bottle carriage, zipper reliability, and ergonomic strap/back comfort.',
      drivers,
    };
  }

  protected evaluateMaterialQuality(selections: ProductSelection, material: Material): CriterionEvaluation {
    let score = 1.7 + material.durability * 0.34 + material.qualityDelta * 0.44;
    const drivers: string[] = [
      `${material.name} delivers ${material.durability}/10 abrasion and tear durability.`,
    ];

    for (const group of this.getOptionGroups()) {
      const opt = group.options.find((o) => o.id === selections[group.key]) ?? group.options[0];
      score += opt.qualityDelta * 0.52;
    }

    for (const feat of this.getFeatures()) {
      if (selections.features.includes(feat.id)) {
        score += feat.qualityDelta * 0.5;
      }
    }

    if (selections.closureId === 'ykk-weather') {
      drivers.push('Weather-sealed YKK zippers substantially improve seam and track longevity.');
    } else {
      drivers.push('Standard coil zippers are economical but wear faster under heavy textbook loads.');
    }

    const rawScore = clampScore(score);
    return {
      key: 'materialQuality',
      label: 'Material Quality',
      weight: this.weights.materialQuality,
      rawScore,
      weightedScore: Number((rawScore * this.weights.materialQuality).toFixed(3)),
      explanation: 'Evaluates fabric tear strength, waterproof backing, zipper durability, and structural reinforcement.',
      drivers,
    };
  }

  protected buildContextualSuggestions(
    selections: ProductSelection,
    material: Material,
    costBreakdown: CostBreakdown,
    funcEval: CriterionEvaluation,
    qualEval: CriterionEvaluation
  ) {
    const strengths: string[] = [];
    const improvements: string[] = [];
    const suggestions: string[] = [];

    if (costBreakdown.withinBudget) {
      strengths.push(`Unit cost ($${costBreakdown.totalCost.toFixed(2)}) fits under the $${this.budget.toFixed(2)} budget ceiling.`);
    } else {
      improvements.push(`Cost exceeds the $${this.budget.toFixed(2)} ceiling by $${costBreakdown.budgetExcess.toFixed(2)}.`);
      suggestions.push('Try Dual Tech & Book Bays ($4.50) instead of Tri-Zone ($6.80) or 600D Polyester ($8.50) paired with YKK Zippers.');
    }

    if (funcEval.rawScore >= 8.2) {
      strengths.push(`Strong campus ergonomics & organization (${funcEval.rawScore}/10).`);
    } else {
      improvements.push(`Functionality (${funcEval.rawScore}/10) misses critical student carry features.`);
      if (!selections.features.includes('laptop-sleeve')) {
        suggestions.push('Add the Suspended 16" Laptop Sleeve ($3.80) for major student utility gain.');
      }
      if (!selections.features.includes('padded-straps')) {
        suggestions.push('Add Contoured Padded Straps ($3.20) to support heavier textbook loads.');
      }
    }

    if (qualEval.rawScore >= 8.0) {
      strengths.push(`Durable weather-ready build (${qualEval.rawScore}/10) anchored by ${material.name}.`);
    } else {
      improvements.push(`Material & hardware quality (${qualEval.rawScore}/10) could suffer under daily heavy loads.`);
      if (selections.closureId !== 'ykk-weather') {
        suggestions.push('Upgrade to Weather-Sealed YKK Zippers ($4.20) to eliminate the #1 backpack failure mode.');
      }
    }

    const tradeOffSummary = `${material.name} with ${selections.capacityId} volume and ${selections.features.length} specialized features weighs ${this.computeWeightGrams(selections, material)}g at $${costBreakdown.totalCost.toFixed(2)}.`;

    return { strengths, improvements, suggestions, tradeOffSummary };
  }
}

export class Designer {
  public readonly playerId: string;
  public readonly fullName: string;
  public readonly currentLevel: number;
  public readonly completedLevels: number[];

  constructor(profile: Pick<PlayerProfile, 'playerId' | 'fullName' | 'currentLevel' | 'completedLevels'>) {
    this.playerId = profile.playerId;
    this.fullName = profile.fullName;
    this.currentLevel = profile.currentLevel;
    this.completedLevels = profile.completedLevels;
  }

  public canAccessLevel(level: number): boolean {
    if (level < 1 || level > 3) return false;
    return level <= this.currentLevel || this.completedLevels.includes(level);
  }

  public hasEarnedCertificate(): boolean {
    return (
      this.completedLevels.includes(1) &&
      this.completedLevels.includes(2) &&
      this.completedLevels.includes(3)
    );
  }
}

export function createProductForLevel(level: number): Product {
  switch (level) {
    case 1:
      return new Bottle();
    case 2:
      return new Lamp();
    case 3:
      return new Bag();
    default:
      throw new Error(`Invalid level ${level}. Expected 1, 2, or 3.`);
  }
}

export const ALL_PRODUCTS: Product[] = [new Bottle(), new Lamp(), new Bag()];

export const DEVELOPER_CREDITS = [
  { name: 'Arinta Kalyca Atinnaputri', nim: '2610312026' },
  { name: 'Zahratu Asyita', nim: '2610312007' },
  { name: 'Abdulkareem Zayd Saleem', nim: '2610312901' },
];
