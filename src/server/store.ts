import crypto from 'crypto';
import {
  BUILTIN_MATERIALS,
  createProductForLevel,
  Designer,
  type CertificateRecord,
  type EvaluationAttemptRecord,
  type MaterialSpec,
  type PlayerLevelResult,
  type PlayerProfile,
  type ProductSelection,
  type ProductType,
  type WsmEvaluationResult,
} from '../shared/engineering.js';
import { isDatabaseConfigured } from './db.js';
import { withDbModels, Certificate, EvaluationAttempt, Material, Player } from './models.js';

function resolveSessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET;
  }
  if (process.env.DATABASE_URL) {
    return crypto
      .createHash('sha256')
      .update(`product-match-session:${process.env.DATABASE_URL}`)
      .digest('hex');
  }
  return crypto.randomBytes(32).toString('hex');
}

const SESSION_SECRET = resolveSessionSecret();

const inFlightSubmissions = new Map<
  string,
  Promise<{
    player: PlayerProfile;
    evaluation: WsmEvaluationResult;
    attempt: EvaluationAttemptRecord;
    newlyUnlockedLevel: number | null;
    newBadges: string[];
  }>
>();

const completedSubmissions = new Map<
  string,
  {
    player: PlayerProfile;
    evaluation: WsmEvaluationResult;
    attempt: EvaluationAttemptRecord;
    newlyUnlockedLevel: number | null;
    newBadges: string[];
  }
>();

function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function generateRecoveryCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.randomBytes(8);
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += chars[bytes[i] % chars.length];
    part2 += chars[bytes[i + 4] % chars.length];
  }
  return `PM-${part1}-${part2}`;
}

export function signSessionToken(playerId: string): string {
  const issuedAt = Date.now().toString(36);
  const nonce = crypto.randomBytes(8).toString('hex');
  const payload = `${playerId}.${issuedAt}.${nonce}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [playerId, issuedAt, nonce, sig] = parts;
  if (!playerId || !issuedAt || !nonce || !sig) return null;
  const payload = `${playerId}.${issuedAt}.${nonce}`;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  try {
    const sigBuf = Buffer.from(sig, 'hex');
    const expBuf = Buffer.from(expected, 'hex');
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    return playerId;
  } catch {
    return null;
  }
}

function toPlayerProfile(row: Player): PlayerProfile {
  return {
    playerId: row.playerId,
    fullName: row.fullName,
    currentLevel: row.currentLevel,
    completedLevels: Array.isArray(row.completedLevels) ? row.completedLevels : [],
    badges: Array.isArray(row.badges) ? row.badges : [],
    levelDesigns: (row.levelDesigns as Record<string, ProductSelection>) ?? {},
    levelResults: (row.levelResults as Record<string, PlayerLevelResult>) ?? {},
    attemptIds: Array.isArray(row.attemptIds) ? row.attemptIds : [],
    certificateRef: row.certificateRef ?? undefined,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt ?? new Date().toISOString()),
    updatedAt:
      row.updatedAt instanceof Date
        ? row.updatedAt.toISOString()
        : String(row.updatedAt ?? new Date().toISOString()),
  };
}

function toAttemptRecord(row: EvaluationAttempt): EvaluationAttemptRecord {
  return {
    attemptId: row.attemptId,
    playerId: row.playerId,
    level: row.level,
    productType: row.productType as ProductType,
    selections: row.selections,
    totalCost: row.totalCost,
    budget: row.budget,
    remainingBudget: row.remainingBudget,
    functionalityScore: row.functionalityScore,
    materialQualityScore: row.materialQualityScore,
    costEfficiencyScore: row.costEfficiencyScore,
    wsmScore: row.wsmScore,
    targetWsm: row.targetWsm,
    passed: row.passed,
    feedbackSummary: row.feedbackSummary,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt ?? new Date().toISOString()),
  };
}

function toCertificateRecord(row: Certificate): CertificateRecord {
  return {
    certificateRef: row.certificateRef,
    playerId: row.playerId,
    playerName: row.playerName,
    averageWsm: row.averageWsm,
    totalCostSaved: row.totalCostSaved,
    levelResults: Array.isArray(row.levelResults) ? row.levelResults : [],
    completedAt: row.completedAt,
  };
}

function toMaterialSpec(row: Material): MaterialSpec {
  return {
    id: row.id,
    productType: row.productType as ProductType,
    name: row.name,
    category: row.category,
    cost: row.cost,
    durability: row.durability,
    weightGrams: row.weightGrams,
    sustainability: row.sustainability,
    suitability: row.suitability,
    qualityDelta: row.qualityDelta,
    functionalityDelta: row.functionalityDelta,
    description: row.description,
    swatchHex: row.swatchHex,
    isCustom: Boolean(row.isCustom),
  };
}

function deduplicateAttemptsList(list: EvaluationAttemptRecord[]): EvaluationAttemptRecord[] {
  const byId = new Map<string, EvaluationAttemptRecord>();
  for (const item of list) {
    if (item && item.attemptId && !byId.has(item.attemptId)) {
      byId.set(item.attemptId, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listAllMaterials(): Promise<MaterialSpec[]> {
  if (!isDatabaseConfigured()) {
    return [...BUILTIN_MATERIALS];
  }
  const rows = await withDbModels(() =>
    Material.findAll({
      where: { isCustom: true },
      order: [
        ['createdAt', 'ASC'],
        ['id', 'ASC'],
      ],
    })
  );
  const byId = new Map<string, MaterialSpec>();
  for (const base of BUILTIN_MATERIALS) {
    byId.set(base.id, base);
  }
  for (const row of rows) {
    const spec = toMaterialSpec(row);
    byId.set(spec.id, spec);
  }
  return Array.from(byId.values());
}

export async function loadCustomMaterials(): Promise<MaterialSpec[]> {
  if (!isDatabaseConfigured()) {
    return [];
  }
  const rows = await withDbModels(() =>
    Material.findAll({
      where: { isCustom: true },
      order: [['createdAt', 'ASC']],
    })
  );
  return rows.map(toMaterialSpec);
}

export async function createCustomMaterial(input: {
  productType: ProductType;
  name: string;
  category: string;
  cost: number;
  durability: number;
  weightGrams: number;
  sustainability: number;
  suitability: string;
  description: string;
  swatchHex: string;
}): Promise<MaterialSpec> {
  const materialId = `custom-${input.productType}-${crypto.randomBytes(4).toString('hex')}`;
  const qualityDelta = Number(((input.durability - 5) * 0.45).toFixed(2));
  const functionalityDelta = Number(((input.sustainability - 5) * 0.25).toFixed(2));

  const created = await withDbModels(() =>
    Material.create({
      id: materialId,
      productType: input.productType,
      name: input.name.trim(),
      category: input.category.trim(),
      cost: Number(input.cost.toFixed(2)),
      durability: Number(input.durability.toFixed(1)),
      weightGrams: Math.round(input.weightGrams),
      sustainability: Number(input.sustainability.toFixed(1)),
      suitability: input.suitability.trim(),
      qualityDelta,
      functionalityDelta,
      description: input.description.trim(),
      swatchHex: input.swatchHex,
      isCustom: true,
    })
  );

  return toMaterialSpec(created);
}

export async function updateCustomMaterial(
  materialId: string,
  updates: Partial<{
    name: string;
    category: string;
    cost: number;
    durability: number;
    weightGrams: number;
    sustainability: number;
    suitability: string;
    description: string;
    swatchHex: string;
  }>
): Promise<MaterialSpec | null> {
  return withDbModels(async () => {
    const existing = await Material.findByPk(materialId);
    if (!existing || !existing.isCustom) return null;

    const durability =
      updates.durability !== undefined ? Number(updates.durability.toFixed(1)) : existing.durability;
    const sustainability =
      updates.sustainability !== undefined
        ? Number(updates.sustainability.toFixed(1))
        : existing.sustainability;

    await existing.update({
      name: updates.name?.trim() || existing.name,
      category: updates.category?.trim() || existing.category,
      cost: updates.cost !== undefined ? Number(updates.cost.toFixed(2)) : existing.cost,
      durability,
      weightGrams:
        updates.weightGrams !== undefined ? Math.round(updates.weightGrams) : existing.weightGrams,
      sustainability,
      suitability: updates.suitability?.trim() || existing.suitability,
      description: updates.description?.trim() || existing.description,
      swatchHex:
        updates.swatchHex && /^#[0-9A-Fa-f]{6}$/.test(updates.swatchHex)
          ? updates.swatchHex
          : existing.swatchHex,
      qualityDelta: Number(((durability - 5) * 0.45).toFixed(2)),
      functionalityDelta: Number(((sustainability - 5) * 0.25).toFixed(2)),
    });

    return toMaterialSpec(existing);
  });
}

export async function deleteCustomMaterial(materialId: string): Promise<boolean> {
  return withDbModels(async () => {
    const existing = await Material.findByPk(materialId);
    if (!existing || !existing.isCustom) return false;
    await existing.destroy();
    return true;
  });
}

export async function registerNewPlayer(fullName: string): Promise<{
  player: PlayerProfile;
  recoveryCode: string;
  sessionToken: string;
}> {
  const cleanedName = fullName.trim().replace(/\s+/g, ' ');
  const playerId = `p_${crypto.randomBytes(12).toString('hex')}`;
  const recoveryCode = generateRecoveryCode();
  const recoveryCodeHash = sha256(recoveryCode);

  const initialDesigns: Record<string, ProductSelection> = {
    '1': createProductForLevel(1).getDefaultSelections(),
    '2': createProductForLevel(2).getDefaultSelections(),
    '3': createProductForLevel(3).getDefaultSelections(),
  };

  const created = await withDbModels(() =>
    Player.create({
      playerId,
      fullName: cleanedName,
      recoveryCodeHash,
      currentLevel: 1,
      completedLevels: [],
      badges: [],
      levelDesigns: initialDesigns,
      levelResults: {},
      attemptIds: [],
      certificateRef: null,
    })
  );

  return {
    player: toPlayerProfile(created),
    recoveryCode,
    sessionToken: signSessionToken(playerId),
  };
}

export async function recoverPlayerSession(recoveryCode: string): Promise<{
  player: PlayerProfile;
  attempts: EvaluationAttemptRecord[];
  certificate: CertificateRecord | null;
  sessionToken: string;
} | null> {
  const normalized = recoveryCode.trim().toUpperCase();
  const hash = sha256(normalized);

  const playerRow = await withDbModels(() =>
    Player.findOne({
      where: { recoveryCodeHash: hash },
      include: [
        { model: EvaluationAttempt, as: 'attempts', separate: true, order: [['createdAt', 'DESC']], limit: 25 },
        { model: Certificate, as: 'certificate' },
      ],
    })
  );
  if (!playerRow) return null;

  const attemptsRaw = (playerRow.get('attempts') as EvaluationAttempt[] | undefined) ?? [];
  const certRow = (playerRow.get('certificate') as Certificate | null | undefined) ?? null;

  return {
    player: toPlayerProfile(playerRow),
    attempts: deduplicateAttemptsList(attemptsRaw.map(toAttemptRecord)),
    certificate: certRow ? toCertificateRecord(certRow) : null,
    sessionToken: signSessionToken(playerRow.playerId),
  };
}

export async function getPlayerProfileOnly(playerId: string): Promise<PlayerProfile | null> {
  const row = await withDbModels(() => Player.findByPk(playerId));
  return row ? toPlayerProfile(row) : null;
}

export async function getPlayerBundle(playerId: string): Promise<{
  player: PlayerProfile;
  attempts: EvaluationAttemptRecord[];
  certificate: CertificateRecord | null;
} | null> {
  const playerRow = await withDbModels(() =>
    Player.findByPk(playerId, {
      include: [
        { model: EvaluationAttempt, as: 'attempts', separate: true, order: [['createdAt', 'DESC']], limit: 25 },
        { model: Certificate, as: 'certificate' },
      ],
    })
  );
  if (!playerRow) return null;

  const attemptsRaw = (playerRow.get('attempts') as EvaluationAttempt[] | undefined) ?? [];
  const certRow = (playerRow.get('certificate') as Certificate | null | undefined) ?? null;

  return {
    player: toPlayerProfile(playerRow),
    attempts: deduplicateAttemptsList(attemptsRaw.map(toAttemptRecord)),
    certificate: certRow ? toCertificateRecord(certRow) : null,
  };
}

export async function getEvaluationAttemptForPlayer(
  playerId: string,
  attemptId?: string
): Promise<EvaluationAttemptRecord | null> {
  const row = await withDbModels(() =>
    attemptId
      ? EvaluationAttempt.findOne({ where: { playerId, attemptId } })
      : EvaluationAttempt.findOne({
          where: { playerId },
          order: [['createdAt', 'DESC']],
        })
  );
  return row ? toAttemptRecord(row) : null;
}

export async function savePlayerDesignDraft(
  playerId: string,
  level: number,
  selections: ProductSelection
): Promise<PlayerProfile | null> {
  return withDbModels(async () => {
    const playerRow = await Player.findByPk(playerId);
    if (!playerRow) return null;

    const profile = toPlayerProfile(playerRow);
    const designer = new Designer(profile);
    if (!designer.canAccessLevel(level)) {
      throw new Error('Level is locked. Complete the previous level first.');
    }

    const updatedDesigns = {
      ...profile.levelDesigns,
      [String(level)]: selections,
    };

    await playerRow.update({
      levelDesigns: updatedDesigns,
    });

    return toPlayerProfile(playerRow);
  });
}

export async function evaluateAndRecordDesign(
  playerId: string,
  level: number,
  selections: ProductSelection,
  submissionId?: string
): Promise<{
  player: PlayerProfile;
  evaluation: WsmEvaluationResult;
  attempt: EvaluationAttemptRecord;
  newlyUnlockedLevel: number | null;
  newBadges: string[];
}> {
  const idempotencyKey =
    submissionId && submissionId.trim().length > 0
      ? `${playerId}:${level}:${submissionId.trim()}`
      : null;

  if (idempotencyKey) {
    const alreadyCompleted = completedSubmissions.get(idempotencyKey);
    if (alreadyCompleted) return alreadyCompleted;
    const pending = inFlightSubmissions.get(idempotencyKey);
    if (pending) return pending;
  }

  const runEvaluation = async () => withDbModels(async () => {
    const playerRow = await Player.findByPk(playerId);
    if (!playerRow) {
      throw new Error('Player session not found.');
    }

    const profile = toPlayerProfile(playerRow);
    const designer = new Designer(profile);
    if (!designer.canAccessLevel(level)) {
      throw new Error('Level is locked. Complete previous challenges first.');
    }

    const extraMaterials = await loadCustomMaterials();
    const product = createProductForLevel(level);
    const evaluation = product.evaluateDesign(selections, extraMaterials);
    const now = new Date().toISOString();
    const attemptId = `att_${crypto.randomBytes(10).toString('hex')}`;

    const funcScore = evaluation.criteria.find((c) => c.key === 'functionality')?.rawScore ?? 0;
    const qualScore = evaluation.criteria.find((c) => c.key === 'materialQuality')?.rawScore ?? 0;
    const costScore = evaluation.criteria.find((c) => c.key === 'costEfficiency')?.rawScore ?? 0;

    const createdAttempt = await EvaluationAttempt.create({
      attemptId,
      playerId,
      level,
      productType: product.productType,
      selections,
      totalCost: evaluation.costBreakdown.totalCost,
      budget: evaluation.costBreakdown.budget,
      remainingBudget: evaluation.costBreakdown.remainingBudget,
      functionalityScore: funcScore,
      materialQualityScore: qualScore,
      costEfficiencyScore: costScore,
      wsmScore: evaluation.wsmScore,
      targetWsm: evaluation.targetWsm,
      passed: evaluation.passed,
      feedbackSummary: evaluation.feedback.headline,
    });

    const updatedAttemptIds = Array.from(
      new Set([...(profile.attemptIds ?? []), attemptId])
    ).slice(-25);
    const updatedDesigns = { ...profile.levelDesigns, [String(level)]: selections };
    const updatedCompleted = Array.from(new Set(profile.completedLevels ?? []));
    const updatedBadges = Array.from(new Set(profile.badges ?? []));
    const updatedResults: Record<string, PlayerLevelResult> = { ...(profile.levelResults ?? {}) };

    let nextCurrentLevel = profile.currentLevel;
    let newlyUnlockedLevel: number | null = null;
    const newBadges: string[] = [];

    if (evaluation.passed) {
      if (!updatedCompleted.includes(level)) {
        updatedCompleted.push(level);
        updatedCompleted.sort((a, b) => a - b);
      }

      const levelResult: PlayerLevelResult = {
        level,
        productType: product.productType,
        missionTitle: product.missionTitle,
        wsmScore: evaluation.wsmScore,
        totalCost: evaluation.costBreakdown.totalCost,
        budget: evaluation.costBreakdown.budget,
        functionalityScore: funcScore,
        materialQualityScore: qualScore,
        costEfficiencyScore: costScore,
        passed: true,
        completedAt: now,
        selections,
      };

      const prevBest = updatedResults[String(level)];
      if (!prevBest || evaluation.wsmScore >= prevBest.wsmScore) {
        updatedResults[String(level)] = levelResult;
      }

      if (level < 3 && nextCurrentLevel <= level) {
        nextCurrentLevel = level + 1;
        newlyUnlockedLevel = level + 1;
      }

      const badgeMap: Record<number, string> = {
        1: 'Hydration Engineer',
        2: 'Illumination Architect',
        3: 'Ergonomic Carry Specialist',
      };
      const levelBadge = badgeMap[level];
      if (levelBadge && !updatedBadges.includes(levelBadge)) {
        updatedBadges.push(levelBadge);
        newBadges.push(levelBadge);
      }
      if (evaluation.wsmScore >= 8.5 && !updatedBadges.includes('WSM Precision Designer')) {
        updatedBadges.push('WSM Precision Designer');
        newBadges.push('WSM Precision Designer');
      }
      if (
        evaluation.costBreakdown.remainingBudget >= 2.0 &&
        !updatedBadges.includes('Value Engineering Champion')
      ) {
        updatedBadges.push('Value Engineering Champion');
        newBadges.push('Value Engineering Champion');
      }
      if (
        updatedCompleted.includes(1) &&
        updatedCompleted.includes(2) &&
        updatedCompleted.includes(3) &&
        !updatedBadges.includes('Product Match Master')
      ) {
        updatedBadges.push('Product Match Master');
        newBadges.push('Product Match Master');
      }
    }

    await playerRow.update({
      currentLevel: nextCurrentLevel,
      completedLevels: updatedCompleted,
      badges: Array.from(new Set(updatedBadges)),
      levelDesigns: updatedDesigns,
      levelResults: updatedResults,
      attemptIds: updatedAttemptIds,
    });

    const result = {
      player: toPlayerProfile(playerRow),
      evaluation,
      attempt: toAttemptRecord(createdAttempt),
      newlyUnlockedLevel,
      newBadges,
    };

    if (idempotencyKey) {
      completedSubmissions.set(idempotencyKey, result);
      if (completedSubmissions.size > 200) {
        const firstKey = completedSubmissions.keys().next().value;
        if (firstKey) completedSubmissions.delete(firstKey);
      }
    }

    return result;
  });

  const promise = runEvaluation().finally(() => {
    if (idempotencyKey) {
      inFlightSubmissions.delete(idempotencyKey);
    }
  });

  if (idempotencyKey) {
    inFlightSubmissions.set(idempotencyKey, promise);
  }

  return promise;
}

export async function issueOrRetrieveCertificate(playerId: string): Promise<CertificateRecord> {
  return withDbModels(async () => {
    const playerRow = await Player.findByPk(playerId, {
      include: [{ model: Certificate, as: 'certificate' }],
    });
  if (!playerRow) {
    throw new Error('Player session not found.');
  }

  const profile = toPlayerProfile(playerRow);
  const designer = new Designer(profile);
  if (!designer.hasEarnedCertificate()) {
    throw new Error('All three product design challenges must be completed before generating a certificate.');
  }

  const existingCert = (playerRow.get('certificate') as Certificate | null | undefined) ?? null;
  if (existingCert) {
    return toCertificateRecord(existingCert);
  }

  const levelResults = [1, 2, 3]
    .map((lvl) => profile.levelResults?.[String(lvl)])
    .filter((r): r is PlayerLevelResult => Boolean(r));

  if (levelResults.length < 3) {
    throw new Error('Missing verified completion results for one or more levels.');
  }

  const averageWsm = Number(
    (levelResults.reduce((s, r) => s + r.wsmScore, 0) / levelResults.length).toFixed(2)
  );
  const totalCostSaved = Number(
    levelResults.reduce((s, r) => s + Math.max(0, r.budget - r.totalCost), 0).toFixed(2)
  );

  const certificateRef = `PM-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
  const completedAt = new Date().toISOString();

  const createdCert = await Certificate.create({
    certificateRef,
    playerId,
    playerName: profile.fullName,
    averageWsm,
    totalCostSaved,
    levelResults,
    completedAt,
  });

    await playerRow.update({ certificateRef });

    return toCertificateRecord(createdCert);
  });
}
