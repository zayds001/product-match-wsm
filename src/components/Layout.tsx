import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { DEVELOPER_CREDITS, type PlayerProfile } from '../shared/engineering';

export type AppRoute =
  | 'dashboard'
  | 'register'
  | 'instructions'
  | 'missions'
  | 'studio'
  | 'evaluation-result'
  | 'catalog'
  | 'progress'
  | 'congratulations'
  | 'certificate';

interface LayoutProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, level?: number) => void;
  player: PlayerProfile | null;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  currentRoute,
  onNavigate,
  player,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { route: AppRoute; label: string }[] = [
    { route: 'dashboard', label: 'Dashboard' },
    { route: 'missions', label: 'Missions' },
    { route: 'catalog', label: 'Product Catalog' },
    { route: 'progress', label: 'Progress' },
    { route: 'certificate', label: 'Certificate' },
  ];

  const handleNav = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    if (!player) {
      onNavigate('register');
    } else if (player.completedLevels.length === 3) {
      onNavigate('congratulations');
    } else {
      onNavigate('studio', player.currentLevel);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 py-3">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          >
            Product Match
          </button>

          {/* Zone 2: Concise single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const active =
                currentRoute === item.route ||
                (item.route === 'missions' && currentRoute === 'studio') ||
                (item.route === 'certificate' && currentRoute === 'congratulations');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                    active
                      ? 'border-[#2DCED9] text-slate-900 font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="pm-gradient rounded-lg px-4 py-2 text-xs sm:text-sm font-bold text-slate-900 shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              {player ? `Level ${player.currentLevel} Studio` : 'Start Game'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const active = currentRoute === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => handleNav(item.route)}
                  className={`w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('instructions')}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                currentRoute === 'instructions'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              How to Play
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Polished Academic Footer */}
      <footer className="no-print border-t border-slate-200 bg-slate-900 text-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div className="md:col-span-5 min-w-0">
              <div className="h-1 w-24 rounded-full pm-gradient mb-4" />
              <h2 className="font-display text-base sm:text-lg font-bold text-white tracking-tight">
                PRODUCT MATCH – GUESS AND DESIGN A PRODUCT
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-md">
                An interactive Industrial Engineering educational simulation teaching product trade-offs, production cost control, and scientific decision evaluation.
              </p>
              <p className="mt-3 text-xs font-medium text-[#75C98A]">
                IISE Body of Knowledge – Area 13: Product Design and Development
              </p>
            </div>

            <div className="md:col-span-4 min-w-0">
              <h3 className="text-sm font-semibold text-white mb-3">Developed by</h3>
              <ol className="space-y-2.5 text-sm text-slate-300">
                {DEVELOPER_CREDITS.map((dev, index) => (
                  <li
                    key={dev.nim}
                    className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2 items-baseline"
                  >
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {index + 1}.
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium text-white leading-snug">{dev.name}</div>
                      <div className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                        NIM {dev.nim}
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="md:col-span-3 min-w-0">
              <h3 className="text-sm font-semibold text-white mb-3">Simulation Guide</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('instructions')}
                    className="hover:text-[#2DCED9] transition-colors"
                  >
                    How to Play & WSM Formula
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('missions')}
                    className="hover:text-[#2DCED9] transition-colors"
                  >
                    Mission Challenges (1–3)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNav('catalog')}
                    className="hover:text-[#2DCED9] transition-colors"
                  >
                    Product & Material Catalog
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-400">
            <span>Product Match · Industrial Engineering Simulation Platform</span>
            <span>Weighted Scoring Model (WSM) Evaluation Engine</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
