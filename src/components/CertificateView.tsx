import React, { useEffect, useState } from 'react';
import { Award, ArrowRight, CheckCircle2, Download, Lock, Printer } from 'lucide-react';
import { requestCertificate } from '../lib/api';
import { downloadCertificatePdf } from '../lib/pdfGenerator';
import {
  DEVELOPER_CREDITS,
  type CertificateRecord,
  type PlayerProfile,
} from '../shared/engineering';
import type { AppRoute } from './Layout';

interface CertificateViewProps {
  player: PlayerProfile | null;
  certificate: CertificateRecord | null;
  onCertificateIssued: (cert: CertificateRecord) => void;
  onNavigate: (route: AppRoute, level?: number) => void;
}

const PRODUCT_TITLE_MAP: Record<string, string> = {
  bottle: 'Water Bottle',
  lamp: 'Study Lamp',
  bag: 'School Bag',
};

export const CertificateView: React.FC<CertificateViewProps> = ({
  player,
  certificate,
  onCertificateIssued,
  onNavigate,
}) => {
  const [loading, setLoading] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allCompleted =
    Boolean(player) &&
    player!.completedLevels.includes(1) &&
    player!.completedLevels.includes(2) &&
    player!.completedLevels.includes(3);

  useEffect(() => {
    if (!allCompleted || certificate) return;
    let active = true;
    setLoading(true);
    setError(null);
    requestCertificate()
      .then((res) => {
        if (active) onCertificateIssued(res.certificate);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to issue certificate.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [allCompleted, certificate, onCertificateIssued]);

  const handlePrint = () => {
    if (!certificate) return;
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!certificate || !player) return;
    setDownloadingPdf(true);
    setError(null);
    try {
      downloadCertificatePdf({
        certificate,
        badges: player.badges ?? [],
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate PDF download. Please use Print to save as PDF.'
      );
    } finally {
      setDownloadingPdf(false);
    }
  };

  if (!player || !allCompleted) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-4">
          <Lock className="h-10 w-10 text-slate-400 mx-auto" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Certificate Locked
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {player
              ? `You have completed ${player.completedLevels.length} of 3 missions. Complete all three levels sequentially to unlock your verified Certificate of Completion.`
              : 'Register as a player and complete all three Product Match levels sequentially to earn your Certificate of Completion.'}
          </p>
          <button
            type="button"
            onClick={() =>
              player ? onNavigate('studio', player.currentLevel) : onNavigate('register')
            }
            className="pm-gradient inline-flex items-center gap-2 rounded-xl px-6 py-3 min-h-[44px] text-sm font-bold text-slate-950"
          >
            <span>{player ? `Continue Level ${player.currentLevel}` : 'Start Registration'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const uniqueBadges = Array.from(new Set(player.badges ?? []));
  const sortedResults = certificate
    ? [...certificate.levelResults].sort((a, b) => a.level - b.level)
    : [];

  return (
    <div className="certificate-print-shell mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0E7490]">Verified Achievement</p>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Official Certificate &amp; Player Results
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Formatted for A4 Landscape (297 mm × 210 mm) printing and PDF export
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrint}
            disabled={!certificate}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 min-h-[44px] text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <Printer className="h-4 w-4 shrink-0" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={!certificate || downloadingPdf}
            className="pm-gradient inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 min-h-[44px] text-sm font-bold text-slate-950 shadow-sm hover:opacity-95 disabled:opacity-50"
          >
            <Download className="h-4 w-4 shrink-0" />
            <span>{downloadingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="no-print rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading || !certificate ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600">
          Verifying level completions and generating certificate reference...
        </div>
      ) : (
        <article className="certificate-sheet rounded-2xl border-2 border-slate-900 bg-white overflow-hidden shadow-md">
          <div className="h-2.5 w-full pm-gradient" />

          {/* Inner Formal Frame */}
          <div className="p-2 sm:p-3 print:p-2">
            <div className="relative border border-slate-300 rounded-xl px-5 py-6 sm:px-10 sm:py-8 print:px-8 print:py-5 text-center flex flex-col justify-between space-y-5 print:space-y-3.5">
              {/* Architectural Corner Accents */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 border-t-2 border-l-2 border-[#0E7490]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 border-t-2 border-r-2 border-[#0E7490]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 border-b-2 border-l-2 border-[#0E7490]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 border-b-2 border-r-2 border-[#0E7490]"
              />

              {/* Formal Header */}
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0E7490]">
                  Product Match · Industrial Engineering Simulation
                </p>
                <p className="text-xs font-medium text-slate-500">
                  IISE Body of Knowledge – Area 13: Product Design and Development
                </p>
                <h2 className="pt-1 font-display text-2xl sm:text-3xl md:text-[2.15rem] print:text-[26pt] font-extrabold tracking-tight text-slate-950">
                  CERTIFICATE OF COMPLETION
                </h2>
              </div>

              <div className="mx-auto h-px w-44 bg-slate-300" />

              {/* Recipient Recognition */}
              <div className="space-y-1.5">
                <p className="text-xs sm:text-sm text-slate-600">
                  This certificate is proudly awarded to
                </p>
                <div className="inline-block border-b-2 border-[#2DCED9] px-6 pb-1 font-display text-2xl sm:text-4xl print:text-[24pt] font-extrabold tracking-tight text-slate-950">
                  {certificate.playerName}
                </div>
                <p className="mx-auto max-w-3xl pt-1 text-xs sm:text-sm print:text-[9.5pt] text-slate-700 leading-relaxed">
                  For successfully completing all three Industrial Engineering product-design challenges (Water Bottle, Study Lamp, and School Bag) using the Weighted Scoring Model (WSM) while satisfying all customer requirements and production budget limits.
                </p>
              </div>

              {/* Completion Details Strip */}
              <div className="mx-auto w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-[#F8FAFC] py-3 px-2 text-xs">
                <div className="px-3 py-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Completion Date
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {new Date(certificate.completedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </div>
                </div>
                <div className="px-3 py-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Average WSM Score
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-[#0E7490]">
                    {certificate.averageWsm.toFixed(2)} / 10.00
                  </div>
                </div>
                <div className="px-3 py-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Total Budget Saved
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-emerald-700">
                    ${certificate.totalCostSaved.toFixed(2)}
                  </div>
                </div>
                <div className="px-3 py-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Certificate Reference
                  </div>
                  <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                    {certificate.certificateRef}
                  </div>
                </div>
              </div>

              {/* Verified Mission Performance */}
              <div className="mx-auto w-full max-w-4xl text-left space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Verified Mission Performance
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 print:grid-cols-3">
                  {sortedResults.map((res, idx) => {
                    const topAccent =
                      idx === 0
                        ? 'border-t-[#2DCED9]'
                        : idx === 1
                          ? 'border-t-[#75C98A]'
                          : 'border-t-[#EFC62D]';
                    return (
                      <div
                        key={res.level}
                        className={`rounded-lg border border-slate-200 border-t-[3px] ${topAccent} bg-[#F8FAFC] px-3.5 py-2.5 text-xs space-y-1`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900">
                            Level {res.level}:{' '}
                            {PRODUCT_TITLE_MAP[res.productType] ?? res.productType}
                          </span>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        </div>
                        <div className="text-[11px] font-medium text-[#0E7490] truncate">
                          {res.missionTitle}
                        </div>
                        <div className="font-mono text-[11px] text-slate-700 pt-1 border-t border-slate-200 space-y-0.5">
                          <div>WSM Score: {res.wsmScore.toFixed(2)} / 10.00</div>
                          <div>
                            Cost: ${res.totalCost.toFixed(2)} / ${res.budget.toFixed(2)}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            F {res.functionalityScore.toFixed(1)} · Q{' '}
                            {res.materialQualityScore.toFixed(1)} · C{' '}
                            {res.costEfficiencyScore.toFixed(1)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Earned Achievements */}
              {uniqueBadges.length > 0 && (
                <div className="mx-auto w-full max-w-4xl text-left rounded-lg border border-slate-200 bg-[#F8FAFC] px-3.5 py-2 text-xs flex flex-wrap items-center gap-2">
                  <Award className="h-4 w-4 text-[#B45309] shrink-0" />
                  <span className="font-bold text-slate-900">Earned Achievements:</span>
                  <span className="text-slate-700">{uniqueBadges.join(' · ')}</span>
                </div>
              )}

              {/* Simulation Developers Footer */}
              <div className="mx-auto w-full max-w-4xl pt-2 space-y-3">
                <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Simulation Developers
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 text-center">
                  {DEVELOPER_CREDITS.map((dev, idx) => (
                    <div key={dev.nim} className="space-y-1">
                      <div className="h-6 border-b border-slate-400 mx-5" />
                      <div className="text-xs sm:text-sm font-bold text-slate-900">
                        {idx + 1}. {dev.name}
                      </div>
                      <div className="font-mono text-xs text-slate-500">NIM {dev.nim}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="h-2 w-full pm-gradient" />
        </article>
      )}
    </div>
  );
};
