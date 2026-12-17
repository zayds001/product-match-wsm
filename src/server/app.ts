import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import ejs from 'ejs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ALL_PRODUCTS,
  BUILTIN_MATERIALS,
  createProductForLevel,
  DEVELOPER_CREDITS,
  Designer,
  type CertificateRecord,
  type EvaluationAttemptRecord,
  type MaterialSpec,
  type PlayerProfile,
  type ProductSelection,
  type ProductType,
} from '../shared/engineering.js';
import { isDatabaseConfigured } from './db.js';
import {
  createCustomMaterial,
  deleteCustomMaterial,
  evaluateAndRecordDesign,
  getEvaluationAttemptForPlayer,
  getPlayerBundle,
  getPlayerProfileOnly,
  issueOrRetrieveCertificate,
  listAllMaterials,
  loadCustomMaterials,
  recoverPlayerSession,
  registerNewPlayer,
  savePlayerDesignDraft,
  updateCustomMaterial,
  verifySessionToken,
} from './store.js';

const COOKIE_NAME = 'pm_guest_session';
const DATABASE_MISSING_MESSAGE =
  'PostgreSQL DATABASE_URL is not configured. Set DATABASE_URL in your environment variables to save progress, materials, and evaluations.';

interface ManifestEntry {
  file?: string;
  css?: string[];
}

interface ClientAssets {
  isDev: boolean;
  cssHrefs: string[];
  jsSrc: string;
}

function resolveProjectRoot(explicitRoot?: string): string {
  if (explicitRoot && fs.existsSync(path.join(explicitRoot, 'views', 'layout.ejs'))) {
    return explicitRoot;
  }
  const cwd = process.cwd();
  if (fs.existsSync(path.join(cwd, 'views', 'layout.ejs'))) {
    return cwd;
  }
  const here = path.dirname(fileURLToPath(import.meta.url));
  const candidate = path.resolve(here, '../..');
  if (fs.existsSync(path.join(candidate, 'views', 'layout.ejs'))) {
    return candidate;
  }
  return cwd;
}

function parseCookieHeader(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return false;
}

function setGuestSessionCookie(req: Request, res: Response, token: string): void {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'Max-Age=2592000',
  ];
  if (isHttpsRequest(req)) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearGuestSessionCookie(req: Request, res: Response): void {
  const attrs = [`${COOKIE_NAME}=`, 'Path=/', 'HttpOnly', 'Max-Age=0'];
  if (isHttpsRequest(req)) {
    attrs.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function extractSessionToken(req: Request): { token: string; usedCookie: boolean } {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return { token: authHeader.slice('Bearer '.length).trim(), usedCookie: false };
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  if (cookies[COOKIE_NAME]) {
    return { token: cookies[COOKIE_NAME], usedCookie: true };
  }
  return { token: '', usedCookie: false };
}

function verifyCsrfIfCookieAuth(req: Request, usedCookie: boolean): boolean {
  const method = req.method.toUpperCase();
  if (!usedCookie || !['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return true;
  }
  if (req.headers['x-requested-with'] === 'ProductMatch') {
    return true;
  }
  const origin = req.headers.origin;
  const host = (typeof req.headers['x-forwarded-host'] === 'string'
    ? req.headers['x-forwarded-host']
    : undefined) ?? req.headers.host;
  if (typeof origin === 'string' && typeof host === 'string') {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return false;
}

function isValidSelectionPayload(body: unknown): body is ProductSelection {
  if (!body || typeof body !== 'object') return false;
  const candidate = body as Record<string, unknown>;
  return (
    typeof candidate.materialId === 'string' &&
    typeof candidate.colorId === 'string' &&
    typeof candidate.finishId === 'string' &&
    Array.isArray(candidate.features)
  );
}

function getCatalogLevelsMetadata() {
  return ALL_PRODUCTS.map((product) => ({
    level: product.level,
    productType: product.productType,
    title: product.title,
    missionTitle: product.missionTitle,
    difficulty: product.difficulty,
    budget: product.budget,
    targetWsm: product.targetWsm,
    weights: product.weights,
    scenario: product.scenario,
    customerRequirements: product.customerRequirements,
    imagePath: product.imagePath.replace('/src/assets/images/', '/images/'),
    components: product.components,
    defaultSelections: product.getDefaultSelections(),
  }));
}

function escapeJsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

function loadProductionManifest(rootDir: string): Record<string, ManifestEntry> | null {
  const candidates = [
    path.join(rootDir, 'dist', '.vite', 'manifest.json'),
    path.join(rootDir, 'dist', 'manifest.json'),
  ];
  for (const manifestPath of candidates) {
    if (fs.existsSync(manifestPath)) {
      try {
        return JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<string, ManifestEntry>;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export interface CreateExpressAppOptions {
  isDev?: boolean;
  rootDir?: string;
  preMiddlewares?: Array<(req: Request, res: Response, next: NextFunction) => void>;
}

export function createExpressApp(options: CreateExpressAppOptions = {}): Express {
  const isDev = Boolean(options.isDev);
  const rootDir = resolveProjectRoot(options.rootDir);
  const viewsDir = path.join(rootDir, 'views');
  const publicDir = path.join(rootDir, 'public');
  const distDir = path.join(rootDir, 'dist');
  const distAssetsDir = path.join(distDir, 'assets');
  const distImagesDir = path.join(distDir, 'images');

  let cachedProdAssets: ClientAssets | null = null;
  const getClientAssets = (): ClientAssets => {
    if (isDev) {
      return {
        isDev: true,
        cssHrefs: [],
        jsSrc: '/src/main.tsx',
      };
    }
    if (cachedProdAssets) return cachedProdAssets;
    const manifest = loadProductionManifest(rootDir);
    const entry = manifest?.['src/main.tsx'] ?? manifest?.['index.html'];
    const cssHrefs = (entry?.css ?? []).map((f) => (f.startsWith('/') ? f : `/${f}`));
    const jsSrc = entry?.file ? (entry.file.startsWith('/') ? entry.file : `/${entry.file}`) : '/src/main.tsx';
    if (manifest) {
      cachedProdAssets = { isDev: false, cssHrefs, jsSrc };
      return cachedProdAssets;
    }
    return { isDev: false, cssHrefs: [], jsSrc: '/src/main.tsx' };
  };

  const renderPage = async (
    res: Response,
    viewName: string,
    params: {
      pageTitle: string;
      currentRoute: string;
      player: PlayerProfile | null;
      data?: Record<string, unknown>;
    }
  ): Promise<void> => {
    const assets = getClientAssets();
    const viewPath = path.join(viewsDir, `${viewName}.ejs`);
    const layoutPath = path.join(viewsDir, 'layout.ejs');
    const body = await ejs.renderFile(viewPath, {
      player: params.player,
      developerCredits: DEVELOPER_CREDITS,
      ...assets,
      ...(params.data ?? {}),
    });
    const html = await ejs.renderFile(layoutPath, {
      pageTitle: params.pageTitle,
      currentRoute: params.currentRoute,
      player: params.player,
      developerCredits: DEVELOPER_CREDITS,
      body,
      ...assets,
    });
    res.status(200).type('text/html; charset=utf-8').send(html);
  };

  const readOptionalPlayerId = (req: Request): string | null => {
    const { token } = extractSessionToken(req);
    if (!token) return null;
    return verifySessionToken(token);
  };

  const loadOptionalPlayerProfile = async (req: Request): Promise<PlayerProfile | null> => {
    if (!isDatabaseConfigured()) return null;
    const playerId = readOptionalPlayerId(req);
    if (!playerId) return null;
    try {
      return await getPlayerProfileOnly(playerId);
    } catch {
      return null;
    }
  };

  const loadOptionalPlayerBundle = async (
    req: Request
  ): Promise<{
    player: PlayerProfile;
    attempts: EvaluationAttemptRecord[];
    certificate: CertificateRecord | null;
  } | null> => {
    if (!isDatabaseConfigured()) return null;
    const playerId = readOptionalPlayerId(req);
    if (!playerId) return null;
    try {
      return await getPlayerBundle(playerId);
    } catch {
      return null;
    }
  };

  const app = express();
  app.set('trust proxy', 1);
  app.set('view engine', 'ejs');
  app.set('views', viewsDir);

  if (options.preMiddlewares) {
    for (const mw of options.preMiddlewares) {
      app.use(mw);
    }
  }

  // Static files (public/images, dist/assets, dist/images)
  app.use('/src/assets/images', (req, res) => {
    res.redirect(301, `/images${req.path}`);
  });
  if (fs.existsSync(distAssetsDir)) {
    app.use('/assets', express.static(distAssetsDir, { maxAge: '1y', immutable: true }));
  }
  if (fs.existsSync(distImagesDir)) {
    app.use('/images', express.static(distImagesDir, { maxAge: '7d' }));
  }
  if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir, { index: false }));
  }

  app.use(express.json({ limit: '256kb' }));
  app.use(express.urlencoded({ extended: true, limit: '256kb' }));

  const authenticateApi = (req: Request, res: Response): { playerId: string } | null => {
    const { token, usedCookie } = extractSessionToken(req);
    if (!token) {
      res.status(401).json({ error: 'Guest session token required.' });
      return null;
    }
    if (!verifyCsrfIfCookieAuth(req, usedCookie)) {
      res.status(403).json({ error: 'CSRF protection check failed.' });
      return null;
    }
    const playerId = verifySessionToken(token);
    if (!playerId) {
      res.status(401).json({
        error: 'Session expired or invalid. Use your recovery code to restore progress.',
      });
      return null;
    }
    return { playerId };
  };

  const requireDatabase = (_req: Request, res: Response, next: NextFunction) => {
    if (!isDatabaseConfigured()) {
      res.status(503).json({ error: DATABASE_MISSING_MESSAGE });
      return;
    }
    next();
  };

  // --- API ROUTES ---
  app.get('/api/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      status: 'ok',
      service: 'product-match',
      databaseConfigured: isDatabaseConfigured(),
    });
  });

  app.get('/api/catalog/levels', async (_req, res, next) => {
    try {
      const materials = await listAllMaterials();
      const levels = getCatalogLevelsMetadata();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ levels, materials });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/materials', async (_req, res, next) => {
    try {
      const materials = await listAllMaterials();
      res.setHeader('Cache-Control', 'no-store');
      res.json({ materials });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/players/logout', (req, res) => {
    clearGuestSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.get('/api/players/me', async (req, res, next) => {
    try {
      const isOptional = req.query.optional === '1';
      if (!isDatabaseConfigured()) {
        if (isOptional) {
          res.json({ player: null, attempts: [], certificate: null });
          return;
        }
        res.status(503).json({ error: DATABASE_MISSING_MESSAGE });
        return;
      }

      const { token } = extractSessionToken(req);
      if (!token) {
        if (isOptional) {
          res.json({ player: null, attempts: [], certificate: null });
          return;
        }
        res.status(401).json({ error: 'Guest session token required.' });
        return;
      }

      const playerId = verifySessionToken(token);
      if (!playerId) {
        if (isOptional) {
          res.json({ player: null, attempts: [], certificate: null });
          return;
        }
        res.status(401).json({
          error: 'Session expired or invalid. Use your recovery code to restore progress.',
        });
        return;
      }

      const bundle = await getPlayerBundle(playerId);
      if (!bundle) {
        if (isOptional) {
          res.json({ player: null, attempts: [], certificate: null });
          return;
        }
        res.status(404).json({ error: 'Player record not found. Use your recovery code to restore.' });
        return;
      }
      res.setHeader('Cache-Control', 'no-store');
      res.json(bundle);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/materials', requireDatabase, async (req, res, next) => {
    try {
      const {
        productType,
        name,
        category,
        cost,
        durability,
        weightGrams,
        sustainability,
        suitability,
        description,
        swatchHex,
      } = req.body ?? {};

      if (
        typeof productType !== 'string' ||
        !['bottle', 'lamp', 'bag'].includes(productType) ||
        typeof name !== 'string' ||
        name.trim().length < 2 ||
        name.trim().length > 80
      ) {
        res.status(400).json({
          error: 'Valid productType and material name (2–80 chars) are required.',
        });
        return;
      }

      const parsedCost = Number(cost);
      const parsedDurability = Number(durability);
      const parsedWeight = Number(weightGrams);
      const parsedSust = Number(sustainability);
      if (
        !Number.isFinite(parsedCost) ||
        parsedCost < 1 ||
        parsedCost > 40 ||
        !Number.isFinite(parsedDurability) ||
        parsedDurability < 1 ||
        parsedDurability > 10
      ) {
        res.status(400).json({
          error: 'Cost ($1-$40) and durability (1-10) must be valid numbers.',
        });
        return;
      }

      const created = await createCustomMaterial({
        productType: productType as ProductType,
        name,
        category: typeof category === 'string' && category.trim() ? category : 'Custom Composite',
        cost: parsedCost,
        durability: parsedDurability,
        weightGrams: Number.isFinite(parsedWeight) && parsedWeight >= 50 ? parsedWeight : 240,
        sustainability: Number.isFinite(parsedSust) ? Math.min(10, Math.max(1, parsedSust)) : 7.5,
        suitability:
          typeof suitability === 'string' && suitability.trim()
            ? suitability
            : 'Custom engineering material profile',
        description:
          typeof description === 'string' && description.trim()
            ? description
            : 'User-authored laboratory material entry.',
        swatchHex:
          typeof swatchHex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(swatchHex)
            ? swatchHex
            : '#2DCED9',
      });
      res.status(201).json({ material: created });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/materials/:id', requireDatabase, async (req, res, next) => {
    try {
      const materialId = String(req.params.id ?? '');
      if (!materialId.startsWith('custom-')) {
        res.status(403).json({
          error: 'Built-in baseline materials are locked. Edit custom materials instead.',
        });
        return;
      }
      const updated = await updateCustomMaterial(materialId, req.body ?? {});
      if (!updated) {
        res.status(404).json({ error: 'Custom material not found.' });
        return;
      }
      res.json({ material: updated });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/materials/:id', requireDatabase, async (req, res, next) => {
    try {
      const materialId = String(req.params.id ?? '');
      if (!materialId.startsWith('custom-')) {
        res.status(403).json({ error: 'Built-in baseline materials cannot be deleted.' });
        return;
      }
      const deleted = await deleteCustomMaterial(materialId);
      if (!deleted) {
        res.status(404).json({ error: 'Custom material not found.' });
        return;
      }
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/players/register', requireDatabase, async (req, res, next) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      if (fullName.length < 2 || fullName.length > 80) {
        res.status(400).json({ error: 'Please enter your full name (2 to 80 characters).' });
        return;
      }
      const result = await registerNewPlayer(fullName);
      setGuestSessionCookie(req, res, result.sessionToken);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/players/recover', requireDatabase, async (req, res, next) => {
    try {
      const recoveryCode =
        typeof req.body?.recoveryCode === 'string' ? req.body.recoveryCode.trim() : '';
      if (!recoveryCode || recoveryCode.length < 6) {
        res.status(400).json({
          error: 'Enter a valid recovery code (for example, PM-ABCD-1234).',
        });
        return;
      }
      const recovered = await recoverPlayerSession(recoveryCode);
      if (!recovered) {
        res.status(404).json({ error: 'No player record matched that recovery code.' });
        return;
      }
      setGuestSessionCookie(req, res, recovered.sessionToken);
      res.json(recovered);
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/levels/:level/draft', requireDatabase, async (req, res, next) => {
    try {
      const auth = authenticateApi(req, res);
      if (!auth) return;
      const level = Number(req.params.level);
      if (![1, 2, 3].includes(level)) {
        res.status(400).json({ error: 'Invalid level number.' });
        return;
      }
      if (!isValidSelectionPayload(req.body?.selections)) {
        res.status(400).json({ error: 'Invalid design configuration payload.' });
        return;
      }
      try {
        const player = await savePlayerDesignDraft(auth.playerId, level, req.body.selections);
        if (!player) {
          res.status(404).json({ error: 'Player record not found.' });
          return;
        }
        res.json({ player });
      } catch (err) {
        res.status(403).json({
          error: err instanceof Error ? err.message : 'Unable to save draft.',
        });
      }
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/levels/:level/evaluate', requireDatabase, async (req, res, next) => {
    try {
      const auth = authenticateApi(req, res);
      if (!auth) return;
      const level = Number(req.params.level);
      if (![1, 2, 3].includes(level)) {
        res.status(400).json({ error: 'Invalid level number.' });
        return;
      }
      const submissionId =
        typeof req.body?.submissionId === 'string' && req.body.submissionId.length <= 80
          ? req.body.submissionId
          : undefined;
      if (!isValidSelectionPayload(req.body?.selections)) {
        res.status(400).json({ error: 'Invalid design configuration payload.' });
        return;
      }
      try {
        const outcome = await evaluateAndRecordDesign(
          auth.playerId,
          level,
          req.body.selections,
          submissionId
        );
        res.json(outcome);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Evaluation failed.';
        const status = message.includes('locked') ? 403 : 400;
        res.status(status).json({ error: message });
      }
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/certificates', requireDatabase, async (req, res, next) => {
    try {
      const auth = authenticateApi(req, res);
      if (!auth) return;
      try {
        const certificate = await issueOrRetrieveCertificate(auth.playerId);
        res.json({ certificate });
      } catch (err) {
        res.status(403).json({
          error: err instanceof Error ? err.message : 'Certificate generation denied.',
        });
      }
    } catch (err) {
      next(err);
    }
  });

  app.all('/api/{*splat}', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // --- EJS PAGES (Home, Register, Results) ---
  app.get('/', async (req, res, next) => {
    try {
      const player = await loadOptionalPlayerProfile(req);
      const levels = getCatalogLevelsMetadata();
      await renderPage(res, 'home', {
        pageTitle: 'Product Match – Guess and Design a Product',
        currentRoute: 'dashboard',
        player,
        data: { levels },
      });
    } catch (err) {
      next(err);
    }
  });

  app.get('/register', async (req, res, next) => {
    try {
      const player = await loadOptionalPlayerProfile(req);
      const mode = req.query.mode === 'recover' ? 'recover' : 'new';
      await renderPage(res, 'register', {
        pageTitle: 'Register – Product Match',
        currentRoute: 'register',
        player,
        data: {
          mode,
          recoveryCode: null,
          sessionToken: null,
          errorMessage: null,
          fullNameValue: '',
          recoveryInputValue: '',
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/register', async (req, res, next) => {
    try {
      const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
      if (!isDatabaseConfigured()) {
        await renderPage(res, 'register', {
          pageTitle: 'Register – Product Match',
          currentRoute: 'register',
          player: null,
          data: {
            mode: 'new',
            recoveryCode: null,
            sessionToken: null,
            errorMessage: DATABASE_MISSING_MESSAGE,
            fullNameValue: fullName,
            recoveryInputValue: '',
          },
        });
        return;
      }

      if (fullName.length < 2 || fullName.length > 80) {
        await renderPage(res, 'register', {
          pageTitle: 'Register – Product Match',
          currentRoute: 'register',
          player: null,
          data: {
            mode: 'new',
            recoveryCode: null,
            sessionToken: null,
            errorMessage: 'Please enter your full name (2 to 80 characters).',
            fullNameValue: fullName,
            recoveryInputValue: '',
          },
        });
        return;
      }

      const result = await registerNewPlayer(fullName);
      setGuestSessionCookie(req, res, result.sessionToken);
      await renderPage(res, 'register', {
        pageTitle: 'Profile Ready – Product Match',
        currentRoute: 'register',
        player: result.player,
        data: {
          mode: 'new',
          recoveryCode: result.recoveryCode,
          sessionToken: result.sessionToken,
          errorMessage: null,
          fullNameValue: '',
          recoveryInputValue: '',
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/register/recover', async (req, res, next) => {
    try {
      const codeInput =
        typeof req.body?.recoveryCode === 'string' ? req.body.recoveryCode.trim().toUpperCase() : '';
      if (!isDatabaseConfigured()) {
        await renderPage(res, 'register', {
          pageTitle: 'Register – Product Match',
          currentRoute: 'register',
          player: null,
          data: {
            mode: 'recover',
            recoveryCode: null,
            sessionToken: null,
            errorMessage: DATABASE_MISSING_MESSAGE,
            fullNameValue: '',
            recoveryInputValue: codeInput,
          },
        });
        return;
      }

      if (!codeInput || codeInput.length < 6) {
        await renderPage(res, 'register', {
          pageTitle: 'Register – Product Match',
          currentRoute: 'register',
          player: null,
          data: {
            mode: 'recover',
            recoveryCode: null,
            sessionToken: null,
            errorMessage: 'Enter a valid recovery code (for example, PM-ABCD-1234).',
            fullNameValue: '',
            recoveryInputValue: codeInput,
          },
        });
        return;
      }

      const recovered = await recoverPlayerSession(codeInput);
      if (!recovered) {
        await renderPage(res, 'register', {
          pageTitle: 'Register – Product Match',
          currentRoute: 'register',
          player: null,
          data: {
            mode: 'recover',
            recoveryCode: null,
            sessionToken: null,
            errorMessage: 'No player record matched that recovery code.',
            fullNameValue: '',
            recoveryInputValue: codeInput,
          },
        });
        return;
      }

      setGuestSessionCookie(req, res, recovered.sessionToken);
      res.status(200).type('text/html; charset=utf-8').send(
        `<!doctype html><html><head><meta charset="utf-8"><title>Restoring Session...</title></head><body><script>try{window.localStorage.setItem('pm_session_token',${escapeJsonForScript(recovered.sessionToken)});}catch(e){}window.location.replace('/missions');</script></body></html>`
      );
    } catch (err) {
      next(err);
    }
  });

  const handleResultsPage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const player = await loadOptionalPlayerProfile(req);
      let outcome: {
        level: number;
        productTitle: string;
        evaluation: ReturnType<ReturnType<typeof createProductForLevel>['evaluateDesign']>;
        newBadges: string[];
      } | null = null;

      if (player && isDatabaseConfigured()) {
        const attemptId =
          typeof req.query.attemptId === 'string' ? req.query.attemptId.trim() : undefined;
        const attempt = await getEvaluationAttemptForPlayer(player.playerId, attemptId);
        if (attempt) {
          const extraMaterials = await loadCustomMaterials();
          const product = createProductForLevel(attempt.level);
          const evaluation = product.evaluateDesign(attempt.selections, extraMaterials);
          const badgesRaw = typeof req.query.badges === 'string' ? req.query.badges : '';
          const newBadges = badgesRaw
            ? badgesRaw
                .split('|')
                .map((b) => b.trim())
                .filter(Boolean)
            : [];
          outcome = {
            level: attempt.level,
            productTitle: product.title,
            evaluation,
            newBadges,
          };
        }
      }

      await renderPage(res, 'results', {
        pageTitle: 'Evaluation Results – Product Match',
        currentRoute: 'evaluation-result',
        player,
        data: { outcome },
      });
    } catch (err) {
      next(err);
    }
  };

  app.get('/results', handleResultsPage);
  app.get('/evaluation-result', handleResultsPage);

  // --- REACT SHELL ROUTES (loaded inside shared EJS layout.ejs) ---
  const renderReactAppRoute = async (
    req: Request,
    res: Response,
    next: NextFunction,
    routeName: string,
    pageTitle: string
  ) => {
    try {
      const [bundle, materials] = await Promise.all([
        loadOptionalPlayerBundle(req),
        listAllMaterials().catch((): MaterialSpec[] => [...BUILTIN_MATERIALS]),
      ]);
      const levels = getCatalogLevelsMetadata();

      let activePlayer = bundle?.player ?? null;
      if (routeName === 'studio' && activePlayer) {
        const requestedLevel = Number(req.params.level);
        const designer = new Designer(activePlayer);
        if ([1, 2, 3].includes(requestedLevel) && !designer.canAccessLevel(requestedLevel)) {
          res.redirect(302, `/studio/${activePlayer.currentLevel || 1}`);
          return;
        }
      }

      const bootstrap = {
        levels,
        materials,
        player: activePlayer,
        attempts: bundle?.attempts ?? [],
        certificate: bundle?.certificate ?? null,
      };

      await renderPage(res, 'app', {
        pageTitle,
        currentRoute: routeName,
        player: activePlayer,
        data: {
          bootstrapJson: escapeJsonForScript(bootstrap),
        },
      });
    } catch (err) {
      next(err);
    }
  };

  app.get('/instructions', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'instructions', 'How to Play – Product Match')
  );
  app.get('/missions', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'missions', 'Missions – Product Match')
  );
  app.get('/catalog', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'catalog', 'Product & Material Catalog – Product Match')
  );
  app.get('/progress', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'progress', 'Progress & History – Product Match')
  );
  app.get('/studio', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'studio', 'Design Studio – Product Match')
  );
  app.get('/studio/:level', (req, res, next) => {
    const seg = Number(req.params.level);
    const lvl = [1, 2, 3].includes(seg) ? seg : 1;
    return renderReactAppRoute(req, res, next, 'studio', `Level ${lvl} Design Studio – Product Match`);
  });
  app.get('/congratulations', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'congratulations', 'Completed – Product Match')
  );
  app.get('/certificate', (req, res, next) =>
    renderReactAppRoute(req, res, next, 'certificate', 'Certificate – Product Match')
  );

  // Fallback for unknown non-API GET routes
  app.get('/{*splat}', (_req, res) => {
    res.redirect(302, '/');
  });

  // Global JSON/HTML error handler
  app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    console.error('Express error handler:', err);
    if (res.headersSent) return;
    if (req.path.startsWith('/api')) {
      res.status(500).json({ error: message });
      return;
    }
    res.status(500).type('text/plain; charset=utf-8').send(`Server Error: ${message}`);
  });

  return app;
}
