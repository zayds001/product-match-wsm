import React, { useState } from 'react';
import {
  BookOpen,
  Backpack,
  Eye,
  Layers,
  ShieldCheck,
  Laptop,
  Plus,
  Minus,
  Info,
} from 'lucide-react';
import {
  Bag,
  COLOR_SWATCHES,
  type MaterialSpec,
  type ProductSelection,
} from '../../shared/engineering';

interface BagShowroomProps {
  selections: ProductSelection;
  materials: MaterialSpec[];
  estimatedWeightGrams: number;
}

type ViewMode = 'exterior' | 'interior' | 'harness' | 'exploded';

const bagModel = new Bag();

export const BagShowroom: React.FC<BagShowroomProps> = ({
  selections,
  materials,
  estimatedWeightGrams,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [zipOpen, setZipOpen] = useState(false);
  const [bookCount, setBookCount] = useState(2);
  const [hasLaptopLoaded, setHasLaptopLoaded] = useState(true);
  const [selectedComponentId, setSelectedComponentId] = useState<string>('main-shell');

  const colorObj =
    COLOR_SWATCHES.bag.find((c) => c.id === selections.colorId) ?? COLOR_SWATCHES.bag[0];
  const materialObj =
    materials.find((m) => m.id === selections.materialId) ??
    materials.find((m) => m.productType === 'bag')!;

  const hasLaptopSleeve = selections.features.includes('laptop-sleeve');
  const hasBottlePocket = selections.features.includes('bottle-pocket');
  const hasFrontOrg = selections.features.includes('front-organizer');
  const hasPaddedStraps = selections.features.includes('padded-straps');
  const hasAirflowBack = selections.features.includes('airflow-back');
  const isYkk = selections.closureId === 'ykk-weather';

  const capacityLiters =
    selections.capacityId === '18L' ? 18 : selections.capacityId === '30L' ? 30 : 24;
  const maxBooks = capacityLiters === 18 ? 3 : capacityLiters === 30 ? 6 : 4;
  const clampedBooks = Math.min(bookCount, maxBooks);

  const loadGrams =
    estimatedWeightGrams + clampedBooks * 650 + (hasLaptopLoaded ? 1450 : 0);

  const activeComponent =
    bagModel.components.find((c) => c.id === selectedComponentId) ?? bagModel.components[0];

  const isRolltop = selections.shapeId === 'rolltop-expand';
  const isBox = selections.shapeId === 'structured-box';
  const bagW = capacityLiters === 18 ? 146 : capacityLiters === 30 ? 176 : 162;
  const bagH = isRolltop ? 235 : 210;
  const bagX = 160 - bagW / 2;
  const bagY = isRolltop ? 52 : 70;
  const explodeY = viewMode === 'exploded' ? 22 : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'exterior', label: 'Exterior', icon: Eye },
              { id: 'interior', label: 'Interior', icon: BookOpen },
              { id: 'harness', label: 'Straps & Back', icon: ShieldCheck },
              { id: 'exploded', label: 'Exploded', icon: Layers },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setViewMode(mode.id);
                  if (mode.id === 'interior') setZipOpen(true);
                }}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-600">
          <span>{capacityLiters}L</span>
          <span aria-hidden="true">·</span>
          <span>{(loadGrams / 1000).toFixed(2)} kg loaded</span>
        </div>
      </div>

      {/* Interactive Bag Stage */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 via-white to-slate-100 p-4">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span>{materialObj.name}</span>
          <span>{colorObj.name}</span>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox="0 0 320 330"
            className="h-72 sm:h-80 w-full max-w-[330px] select-none"
            role="img"
            aria-label={`Interactive ${colorObj.name} university school bag`}
          >
            <defs>
              <pattern id="ripstopGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path
                  d="M 10 0 L 0 0 0 10"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.18"
                  strokeWidth="0.8"
                />
              </pattern>
            </defs>

            {/* Studio Ground Shadow */}
            <ellipse
              cx="160"
              cy={bagY + bagH + 14}
              rx={bagW * 0.56}
              ry="10"
              fill="#0F172A"
              fillOpacity="0.12"
            />

            {/* Top Haul Handle */}
            <path
              d={`M 136 ${bagY + 4} C 136 ${bagY - 18}, 184 ${bagY - 18}, 184 ${bagY + 4}`}
              fill="none"
              stroke={colorObj.accentHex}
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* Side Water Bottle Pocket */}
            {hasBottlePocket && viewMode !== 'harness' && (
              <g>
                <rect
                  x={bagX - 20}
                  y={bagY + bagH - 94}
                  width="22"
                  height="78"
                  rx="6"
                  fill={colorObj.accentHex}
                  stroke="#0F172A"
                  strokeWidth="1.2"
                />
                {/* Bottle inside side pocket */}
                <rect
                  x={bagX - 16}
                  y={bagY + bagH - 122}
                  width="14"
                  height="38"
                  rx="4"
                  fill="#CBD5E1"
                  stroke="#475569"
                  strokeWidth="1"
                />
                <rect x={bagX - 13} y={bagY + bagH - 129} width="8" height="7" rx="2" fill="#1E293B" />
              </g>
            )}

            {/* HARNESS / REAR ERGONOMIC VIEW */}
            {viewMode === 'harness' ? (
              <g
                onClick={() => setSelectedComponentId('harness')}
                className="cursor-pointer"
              >
                <rect
                  x={bagX}
                  y={bagY}
                  width={bagW}
                  height={bagH}
                  rx={isBox ? 16 : 28}
                  fill={colorObj.hex}
                  stroke="#0F172A"
                  strokeWidth="1.5"
                />
                {/* Airflow Back Padding */}
                <rect
                  x={bagX + 18}
                  y={bagY + 24}
                  width={bagW - 36}
                  height={bagH - 44}
                  rx="14"
                  fill={hasAirflowBack ? '#1E293B' : colorObj.accentHex}
                  stroke="#0F172A"
                  strokeWidth="1"
                />
                {hasAirflowBack &&
                  [0, 1, 2, 3].map((row) => (
                    <rect
                      key={row}
                      x={bagX + 26}
                      y={bagY + 34 + row * 34}
                      width={bagW - 52}
                      height="22"
                      rx="8"
                      fill="#334155"
                      stroke="#64748B"
                      strokeWidth="0.8"
                    />
                  ))}
                {/* Shoulder Straps */}
                <path
                  d={`M ${bagX + 34} ${bagY + 12} C ${bagX + 10} ${bagY + 70}, ${bagX + 8} ${bagY + 135}, ${bagX + 24} ${bagY + bagH - 16}`}
                  fill="none"
                  stroke={hasPaddedStraps ? '#0F172A' : '#475569'}
                  strokeWidth={hasPaddedStraps ? 18 : 9}
                  strokeLinecap="round"
                />
                <path
                  d={`M ${bagX + bagW - 34} ${bagY + 12} C ${bagX + bagW - 10} ${bagY + 70}, ${bagX + bagW - 8} ${bagY + 135}, ${bagX + bagW - 24} ${bagY + bagH - 16}`}
                  fill="none"
                  stroke={hasPaddedStraps ? '#0F172A' : '#475569'}
                  strokeWidth={hasPaddedStraps ? 18 : 9}
                  strokeLinecap="round"
                />
                <text
                  x="160"
                  y={bagY + bagH - 8}
                  textAnchor="middle"
                  className="fill-white text-[9px] font-medium"
                >
                  {hasPaddedStraps ? 'EVA Padded Straps' : 'Standard Webbing'} ·{' '}
                  {hasAirflowBack ? '3D Air-Mesh' : 'Flat Back'}
                </text>
              </g>
            ) : viewMode === 'interior' || zipOpen ? (
              /* INTERIOR CUTAWAY & LOAD VIEW */
              <g>
                <rect
                  x={bagX}
                  y={bagY}
                  width={bagW}
                  height={bagH}
                  rx={isBox ? 16 : 26}
                  fill="#0F172A"
                  stroke={colorObj.accentHex}
                  strokeWidth="3"
                />
                <rect
                  x={bagX + 10}
                  y={bagY + 12}
                  width={bagW - 20}
                  height={bagH - 24}
                  rx="14"
                  fill="#F1F5F9"
                />

                {/* Compartment Divider Walls */}
                {selections.compartmentId !== 'single-main' && (
                  <line
                    x1={bagX + 12}
                    y1={bagY + 105}
                    x2={bagX + bagW - 12}
                    y2={bagY + 105}
                    stroke="#64748B"
                    strokeWidth="2"
                    strokeDasharray="6 3"
                  />
                )}
                {selections.compartmentId === 'tri-modular' && (
                  <line
                    x1={bagX + 12}
                    y1={bagY + 150}
                    x2={bagX + bagW - 12}
                    y2={bagY + 150}
                    stroke="#64748B"
                    strokeWidth="2"
                    strokeDasharray="6 3"
                  />
                )}

                {/* Suspended Laptop Sleeve & Laptop */}
                <g
                  onClick={() => setSelectedComponentId('laptop-sleeve')}
                  className="cursor-pointer"
                >
                  <rect
                    x={bagX + 18}
                    y={bagY + 20}
                    width={bagW - 36}
                    height="78"
                    rx="6"
                    fill={hasLaptopSleeve ? '#DBEAFE' : '#E2E8F0'}
                    stroke={hasLaptopSleeve ? '#2563EB' : '#94A3B8'}
                    strokeWidth="1.5"
                  />
                  {hasLaptopLoaded && (
                    <rect
                      x={bagX + 28}
                      y={bagY + 26}
                      width={bagW - 56}
                      height="64"
                      rx="4"
                      fill="#334155"
                      stroke="#0F172A"
                      strokeWidth="1.5"
                    />
                  )}
                  <text
                    x="160"
                    y={bagY + 62}
                    textAnchor="middle"
                    className={`text-[9px] font-semibold ${hasLaptopLoaded ? 'fill-white' : 'fill-slate-600'}`}
                  >
                    {hasLaptopLoaded ? '16" Laptop' : hasLaptopSleeve ? 'Padded Sleeve' : 'Open Bay'}
                  </text>
                </g>

                {/* Loaded Textbooks */}
                <g
                  onClick={() => setSelectedComponentId('compartments')}
                  className="cursor-pointer"
                >
                  {Array.from({ length: clampedBooks }).map((_, idx) => {
                    const colors = ['#2DCED9', '#75C98A', '#EFC62D', '#0EA5E9', '#64748B', '#F97316'];
                    const bx = bagX + 20 + idx * 18;
                    return (
                      <rect
                        key={idx}
                        x={bx}
                        y={bagY + 120}
                        width="14"
                        height="76"
                        rx="2"
                        fill={colors[idx % colors.length]}
                        stroke="#0F172A"
                        strokeWidth="1"
                      />
                    );
                  })}
                </g>
              </g>
            ) : (
              /* EXTERIOR & EXPLODED VIEW */
              <g
                onClick={() => setSelectedComponentId('main-shell')}
                className="cursor-pointer"
              >
                <rect
                  x={bagX}
                  y={bagY - explodeY * 0.4}
                  width={bagW}
                  height={bagH}
                  rx={isBox ? 16 : 30}
                  fill={colorObj.hex}
                  stroke={selectedComponentId === 'main-shell' ? '#0F172A' : colorObj.accentHex}
                  strokeWidth="2"
                  style={{ transition: 'all 240ms ease' }}
                />

                {/* Ripstop Pattern */}
                {selections.patternId === 'tech-grid' && (
                  <rect
                    x={bagX}
                    y={bagY - explodeY * 0.4}
                    width={bagW}
                    height={bagH}
                    rx={isBox ? 16 : 30}
                    fill="url(#ripstopGrid)"
                  />
                )}

                {/* Two-Tone Reinforced Boot */}
                {selections.patternId === 'two-tone' && (
                  <path
                    d={`M ${bagX} ${bagY + bagH - 54 - explodeY * 0.4} L ${bagX + bagW} ${bagY + bagH - 54 - explodeY * 0.4} L ${bagX + bagW} ${bagY + bagH - 22 - explodeY * 0.4} Q ${bagX + bagW} ${bagY + bagH - explodeY * 0.4} ${bagX + bagW - 22} ${bagY + bagH - explodeY * 0.4} L ${bagX + 22} ${bagY + bagH - explodeY * 0.4} Q ${bagX} ${bagY + bagH - explodeY * 0.4} ${bagX} ${bagY + bagH - 22 - explodeY * 0.4} Z`}
                    fill={colorObj.accentHex}
                  />
                )}

                {/* Rolltop Flap */}
                {isRolltop && (
                  <rect
                    x={bagX - 2}
                    y={bagY - explodeY * 0.4}
                    width={bagW + 4}
                    height="36"
                    rx="10"
                    fill={colorObj.accentHex}
                    stroke="#0F172A"
                    strokeWidth="1.2"
                  />
                )}

                {/* Main Zipper Track */}
                <path
                  d={`M ${bagX + 18} ${bagY + 46 - explodeY * 0.4} Q 160 ${bagY + 26 - explodeY * 0.4} ${bagX + bagW - 18} ${bagY + 46 - explodeY * 0.4}`}
                  fill="none"
                  stroke={isYkk ? '#0F172A' : '#94A3B8'}
                  strokeWidth={isYkk ? 5 : 3}
                  strokeDasharray={isYkk ? '0' : '4 2'}
                  strokeLinecap="round"
                />

                {/* Front Admin Pocket */}
                <g
                  transform={`translate(0, ${explodeY})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedComponentId('compartments');
                  }}
                  style={{ transition: 'transform 240ms ease' }}
                >
                  <rect
                    x={bagX + 18}
                    y={bagY + bagH - 96}
                    width={bagW - 36}
                    height="72"
                    rx="10"
                    fill={colorObj.accentHex}
                    fillOpacity={hasFrontOrg ? 0.92 : 0.45}
                    stroke="#0F172A"
                    strokeWidth="1.2"
                  />
                  <line
                    x1={bagX + 28}
                    y1={bagY + bagH - 78}
                    x2={bagX + bagW - 28}
                    y2={bagY + bagH - 78}
                    stroke={isYkk ? '#E2E8F0' : '#94A3B8'}
                    strokeWidth="2.5"
                  />
                  <text
                    x="160"
                    y={bagY + bagH - 48}
                    textAnchor="middle"
                    className="fill-white text-[9px] font-medium"
                  >
                    {hasFrontOrg ? 'Admin Organizer' : 'Basic Slip Pocket'}
                  </text>
                </g>
              </g>
            )}
          </svg>
        </div>

        {/* Interactive Load & Compartment Controls */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setZipOpen((v) => !v);
                if (!zipOpen && viewMode === 'harness') setViewMode('interior');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Backpack className="h-3.5 w-3.5 text-[#0E7490]" />
              <span>{zipOpen || viewMode === 'interior' ? 'Close Compartment' : 'Open Main Bay'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setHasLaptopLoaded((v) => !v);
                setViewMode('interior');
                setZipOpen(true);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                hasLaptopLoaded
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-300 bg-white text-slate-800'
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              <span>{hasLaptopLoaded ? 'Remove Laptop' : 'Insert 16" Laptop'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-slate-200 px-3 py-1.5">
            <span className="text-xs font-medium text-slate-700">
              Textbooks: <span className="font-mono tabular-nums font-semibold">{clampedBooks}/{maxBooks}</span>
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setBookCount((c) => Math.max(0, c - 1));
                  setViewMode('interior');
                }}
                aria-label="Remove textbook"
                className="rounded-md bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setBookCount((c) => Math.min(maxBooks, c + 1));
                  setViewMode('interior');
                }}
                aria-label="Add textbook"
                className="rounded-md bg-slate-100 p-1.5 text-slate-700 hover:bg-slate-200"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Component Inspector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Info className="h-4 w-4 text-[#0E7490]" />
            <span>Backpack Component Inspector</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {bagModel.components.map((comp) => (
              <button
                key={comp.id}
                type="button"
                onClick={() => setSelectedComponentId(comp.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  selectedComponentId === comp.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {comp.name.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>
        <div className="text-sm font-semibold text-slate-900">{activeComponent.name}</div>
        <p className="mt-1 text-xs text-slate-600 leading-relaxed">{activeComponent.purpose}</p>
        <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600">
          <div className="rounded-lg bg-slate-50 p-2.5">
            <span className="font-semibold text-slate-800">Material Role: </span>
            {activeComponent.materialRole}
          </div>
          <div className="rounded-lg bg-slate-50 p-2.5">
            <span className="font-semibold text-slate-800">Engineering Note: </span>
            {activeComponent.designNote}
          </div>
        </div>
      </div>
    </div>
  );
};
