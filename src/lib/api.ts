import type {
  CertificateRecord,
  EvaluationAttemptRecord,
  MaterialSpec,
  PlayerProfile,
  ProductSelection,
  ProductType,
  WsmEvaluationResult,
} from '../shared/engineering';

const SESSION_STORAGE_KEY = 'pm_session_token';

function readStoredToken(): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(SESSION_STORAGE_KEY) : null;
  } catch {
    return null;
  }
}

let inMemorySessionToken: string | null = readStoredToken();

export function setSessionToken(token: string | null): void {
  inMemorySessionToken = token;
  try {
    if (typeof window !== 'undefined') {
      if (token) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, token);
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}

export function getSessionToken(): string | null {
  return inMemorySessionToken;
}

async function apiFetch<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('X-Requested-With', 'ProductMatch');
  if (inMemorySessionToken) {
    headers.set('Authorization', `Bearer ${inMemorySessionToken}`);
  }
  if (typeof init.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export interface LevelCatalogEntry {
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
  defaultSelections: ProductSelection;
}

export async function fetchCatalogLevels(): Promise<{
  levels: LevelCatalogEntry[];
  materials: MaterialSpec[];
}> {
  return apiFetch('/api/catalog/levels');
}

export async function registerPlayer(fullName: string): Promise<{
  player: PlayerProfile;
  recoveryCode: string;
  sessionToken: string;
}> {
  const res = await apiFetch<{
    player: PlayerProfile;
    recoveryCode: string;
    sessionToken: string;
  }>('/api/players/register', {
    method: 'POST',
    body: JSON.stringify({ fullName }),
  });
  setSessionToken(res.sessionToken);
  return res;
}

export async function recoverPlayer(recoveryCode: string): Promise<{
  player: PlayerProfile;
  attempts: EvaluationAttemptRecord[];
  certificate: CertificateRecord | null;
  sessionToken: string;
}> {
  const res = await apiFetch<{
    player: PlayerProfile;
    attempts: EvaluationAttemptRecord[];
    certificate: CertificateRecord | null;
    sessionToken: string;
  }>('/api/players/recover', {
    method: 'POST',
    body: JSON.stringify({ recoveryCode }),
  });
  setSessionToken(res.sessionToken);
  return res;
}

export async function fetchCurrentPlayer(): Promise<{
  player: PlayerProfile | null;
  attempts: EvaluationAttemptRecord[];
  certificate: CertificateRecord | null;
}> {
  return apiFetch('/api/players/me?optional=1');
}

export async function logoutGuestSession(): Promise<void> {
  setSessionToken(null);
  await apiFetch('/api/players/logout', { method: 'POST' }).catch(() => undefined);
}

export async function saveLevelDraft(
  level: number,
  selections: ProductSelection
): Promise<{ player: PlayerProfile }> {
  return apiFetch(`/api/levels/${level}/draft`, {
    method: 'PUT',
    body: JSON.stringify({ selections }),
  });
}

export async function evaluateLevelDesign(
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
  return apiFetch(`/api/levels/${level}/evaluate`, {
    method: 'POST',
    body: JSON.stringify({ selections, submissionId }),
  });
}

export async function requestCertificate(): Promise<{ certificate: CertificateRecord }> {
  return apiFetch('/api/certificates', { method: 'POST' });
}

export async function createMaterialEntry(payload: {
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
}): Promise<{ material: MaterialSpec }> {
  return apiFetch('/api/materials', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateMaterialEntry(
  materialId: string,
  payload: Partial<MaterialSpec>
): Promise<{ material: MaterialSpec }> {
  return apiFetch(`/api/materials/${materialId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteMaterialEntry(materialId: string): Promise<{ deleted: boolean }> {
  return apiFetch(`/api/materials/${materialId}`, {
    method: 'DELETE',
  });
}
