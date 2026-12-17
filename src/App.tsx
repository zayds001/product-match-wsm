import { useCallback, useEffect, useState } from 'react';
import {
  fetchCatalogLevels,
  fetchCurrentPlayer,
  logoutGuestSession,
  type LevelCatalogEntry,
} from './lib/api';
import {
  ALL_PRODUCTS,
  BUILTIN_MATERIALS,
  Designer,
  type CertificateRecord,
  type EvaluationAttemptRecord,
  type MaterialSpec,
  type PlayerProfile,
} from './shared/engineering';
import type { AppRoute } from './components/Layout';
import { InstructionsView } from './components/InstructionsView';
import { MissionsView } from './components/MissionsView';
import { DesignStudioView } from './components/DesignStudioView';
import { CatalogView } from './components/CatalogView';
import { ProgressView } from './components/ProgressView';
import { CongratulationsView } from './components/CongratulationsView';
import { CertificateView } from './components/CertificateView';

interface BootstrapPayload {
  levels?: LevelCatalogEntry[];
  materials?: MaterialSpec[];
  player?: PlayerProfile | null;
  attempts?: EvaluationAttemptRecord[];
  certificate?: CertificateRecord | null;
}

declare global {
  interface Window {
    __PM_BOOTSTRAP__?: BootstrapPayload;
    __PM_REACT_MOUNTED__?: boolean;
  }
}

function deduplicateAttempts(list: EvaluationAttemptRecord[]): EvaluationAttemptRecord[] {
  const byId = new Map<string, EvaluationAttemptRecord>();
  for (const item of list) {
    if (item && item.attemptId && !byId.has(item.attemptId)) {
      byId.set(item.attemptId, item);
    }
  }
  return Array.from(byId.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

const FALLBACK_LEVELS: LevelCatalogEntry[] = ALL_PRODUCTS.map((p) => ({
  level: p.level,
  productType: p.productType,
  title: p.title,
  missionTitle: p.missionTitle,
  difficulty: p.difficulty,
  budget: p.budget,
  targetWsm: p.targetWsm,
  weights: p.weights,
  scenario: p.scenario,
  customerRequirements: p.customerRequirements,
  imagePath: p.imagePath.replace('/src/assets/images/', '/images/'),
  defaultSelections: p.getDefaultSelections(),
}));

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Product Match – Guess and Design a Product',
  register: 'Register – Product Match',
  instructions: 'How to Play – Product Match',
  missions: 'Missions – Product Match',
  studio: 'Design Studio – Product Match',
  'evaluation-result': 'Evaluation Results – Product Match',
  catalog: 'Product & Material Catalog – Product Match',
  progress: 'Progress & History – Product Match',
  congratulations: 'Completed – Product Match',
  certificate: 'Certificate – Product Match',
};

function readReactRouteFromPath(pathname: string): { route: AppRoute; level: number } {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return { route: 'dashboard', level: 1 };
  if (path === '/register') return { route: 'register', level: 1 };
  if (path === '/results' || path === '/evaluation-result') {
    return { route: 'evaluation-result', level: 1 };
  }
  if (path === '/missions') return { route: 'missions', level: 1 };
  if (path === '/catalog') return { route: 'catalog', level: 1 };
  if (path === '/progress') return { route: 'progress', level: 1 };
  if (path === '/instructions') return { route: 'instructions', level: 1 };
  if (path === '/congratulations') return { route: 'congratulations', level: 1 };
  if (path === '/certificate') return { route: 'certificate', level: 1 };
  if (path === '/studio' || path.startsWith('/studio/')) {
    const seg = Number(path.split('/')[2]);
    return { route: 'studio', level: [1, 2, 3].includes(seg) ? seg : 1 };
  }
  return { route: 'missions', level: 1 };
}

export default function App() {
  const bootstrap = typeof window !== 'undefined' ? window.__PM_BOOTSTRAP__ : undefined;
  const initial = readReactRouteFromPath(
    typeof window !== 'undefined' ? window.location.pathname : '/missions'
  );

  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [activeLevel, setActiveLevel] = useState<number>(initial.level);
  const [levels, setLevels] = useState<LevelCatalogEntry[]>(
    bootstrap?.levels && bootstrap.levels.length > 0 ? bootstrap.levels : FALLBACK_LEVELS
  );
  const [materials, setMaterials] = useState<MaterialSpec[]>(
    bootstrap?.materials && bootstrap.materials.length > 0
      ? bootstrap.materials
      : BUILTIN_MATERIALS
  );

  const [player, setPlayer] = useState<PlayerProfile | null>(bootstrap?.player ?? null);
  const [authChecked, setAuthChecked] = useState<boolean>(Boolean(bootstrap?.player));
  const [attempts, setAttempts] = useState<EvaluationAttemptRecord[]>(
    bootstrap?.attempts ? deduplicateAttempts(bootstrap.attempts) : []
  );
  const [certificate, setCertificate] = useState<CertificateRecord | null>(
    bootstrap?.certificate ?? null
  );

  const emitRouteSync = useCallback(
    (nextRoute: AppRoute, nextPlayer: PlayerProfile | null) => {
      if (typeof window === 'undefined') return;
      window.dispatchEvent(
        new CustomEvent('pm:routechange', {
          detail: { route: nextRoute, player: nextPlayer },
        })
      );
    },
    []
  );

  useEffect(() => {
    window.__PM_REACT_MOUNTED__ = true;
    return () => {
      window.__PM_REACT_MOUNTED__ = false;
    };
  }, []);

  useEffect(() => {
    document.title =
      route === 'studio'
        ? `Level ${activeLevel} Design Studio – Product Match`
        : ROUTE_TITLES[route];
    emitRouteSync(route, player);
  }, [route, activeLevel, player, emitRouteSync]);

  const handleNavigate = useCallback(
    (nextRoute: AppRoute, level?: number) => {
      // EJS-rendered routes always load via Express so Home, Register, and Results remain EJS pages
      if (nextRoute === 'dashboard') {
        window.location.assign('/');
        return;
      }
      if (nextRoute === 'register') {
        window.location.assign('/register');
        return;
      }
      if (nextRoute === 'evaluation-result') {
        window.location.assign('/results');
        return;
      }

      if (nextRoute === 'studio') {
        if (!player) {
          window.location.assign('/register');
          return;
        }
        const targetLevel = level ?? player.currentLevel;
        const designer = new Designer(player);
        const safeLevel = designer.canAccessLevel(targetLevel)
          ? targetLevel
          : player.currentLevel;
        setActiveLevel(safeLevel);
        setRoute('studio');
        const targetPath = `/studio/${safeLevel}`;
        if (window.location.pathname !== targetPath) {
          window.history.pushState({}, '', targetPath);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const pathMap: Record<AppRoute, string> = {
        dashboard: '/',
        register: '/register',
        instructions: '/instructions',
        missions: '/missions',
        studio: `/studio/${level ?? player?.currentLevel ?? 1}`,
        'evaluation-result': '/results',
        catalog: '/catalog',
        progress: '/progress',
        congratulations: '/congratulations',
        certificate: '/certificate',
      };

      const nextPath = pathMap[nextRoute] ?? '/missions';
      setRoute(nextRoute);
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [player]
  );

  useEffect(() => {
    const onPopState = () => {
      const next = readReactRouteFromPath(window.location.pathname);
      if (
        next.route === 'dashboard' ||
        next.route === 'register' ||
        next.route === 'evaluation-result'
      ) {
        window.location.reload();
        return;
      }
      setRoute(next.route);
      setActiveLevel(next.level);
    };

    const onHeaderNav = (event: Event) => {
      const custom = event as CustomEvent<{ path?: string }>;
      const targetPath = custom.detail?.path;
      if (!targetPath) return;
      const parsed = readReactRouteFromPath(targetPath);
      handleNavigate(parsed.route, parsed.level);
    };

    window.addEventListener('popstate', onPopState);
    window.addEventListener('pm:navigate', onHeaderNav);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pm:navigate', onHeaderNav);
    };
  }, [handleNavigate]);

  useEffect(() => {
    if (!bootstrap?.levels || !bootstrap?.materials) {
      fetchCatalogLevels()
        .then((res) => {
          setLevels(
            res.levels.map((lvl) => ({
              ...lvl,
              imagePath: lvl.imagePath.replace('/src/assets/images/', '/images/'),
            }))
          );
          setMaterials(res.materials);
        })
        .catch(() => undefined);
    }

    if (!bootstrap?.player) {
      fetchCurrentPlayer()
        .then((res) => {
          if (res.player) {
            setPlayer(res.player);
            setAttempts(deduplicateAttempts(res.attempts));
            setCertificate(res.certificate);
            const designer = new Designer(res.player);
            const current = readReactRouteFromPath(window.location.pathname);
            if (current.route === 'studio' && !designer.canAccessLevel(current.level)) {
              const safe = res.player.currentLevel || 1;
              setActiveLevel(safe);
              window.history.replaceState({}, '', `/studio/${safe}`);
            }
          } else {
            setPlayer(null);
          }
        })
        .catch(() => {
          setPlayer(null);
        })
        .finally(() => {
          setAuthChecked(true);
        });
    }
  }, [bootstrap]);

  useEffect(() => {
    if (route === 'studio' && authChecked && !player) {
      window.location.replace('/register');
    }
  }, [route, authChecked, player]);

  const handleSwitchPlayer = async () => {
    await logoutGuestSession();
    window.location.assign('/register');
  };

  return (
    <>
      {route === 'instructions' && (
        <InstructionsView player={player} onNavigate={handleNavigate} />
      )}

      {route === 'missions' && (
        <MissionsView levels={levels} player={player} onNavigate={handleNavigate} />
      )}

      {route === 'studio' && !authChecked && (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center text-sm text-slate-600">
          Loading Design Studio session...
        </div>
      )}

      {route === 'studio' && authChecked && player && (
        <DesignStudioView
          level={activeLevel}
          player={player}
          materials={materials}
          onPlayerUpdated={(updated) => {
            setPlayer(updated);
          }}
          onEvaluationCompleted={(outcome) => {
            const params = new URLSearchParams();
            params.set('attemptId', outcome.attempt.attemptId);
            if (outcome.newBadges.length > 0) {
              params.set('badges', outcome.newBadges.join('|'));
            }
            window.location.assign(`/results?${params.toString()}`);
          }}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'catalog' && (
        <CatalogView
          levels={levels}
          materials={materials}
          onMaterialsChanged={setMaterials}
        />
      )}

      {route === 'progress' && (
        <ProgressView
          player={player}
          recoveryCode={null}
          attempts={attempts}
          onSwitchPlayer={handleSwitchPlayer}
          onNavigate={handleNavigate}
        />
      )}

      {route === 'congratulations' && (
        <CongratulationsView player={player} onNavigate={handleNavigate} />
      )}

      {route === 'certificate' && (
        <CertificateView
          player={player}
          certificate={certificate}
          onCertificateIssued={(cert) => setCertificate(cert)}
          onNavigate={handleNavigate}
        />
      )}
    </>
  );
}
