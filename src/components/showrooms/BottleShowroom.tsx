import React, { useState } from 'react';
import {
  Droplets,
  Eye,
  Layers,
  RotateCw,
  LockOpen,
  Lock,
  Info,
} from 'lucide-react';
import {
  Bottle,
  COLOR_SWATCHES,
  type MaterialSpec,
  type ProductSelection,
} from '../../shared/engineering';

interface BottleShowroomProps {
  selections: ProductSelection;
  materials: MaterialSpec[];
  estimatedWeightGrams: number;
}

type ViewMode = 'exterior' | 'interior' | 'exploded';

const bottleModel = new Bottle();

export const BottleShowroom: React.FC<BottleShowroomProps> = ({
  selections,
  materials,
  estimatedWeightGrams,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [lidOpen, setLidOpen] = useState(false);
  const [waterLevel, setWaterLevel] = useState(72); // 0 - 100%
  const [rotationDeg, setRotationDeg] = useState(0);
  const [selectedComponentId, setSelectedComponentId] = useState<string>('wall');

  const colorObj =
    COLOR_SWATCHES.bottle.find((c) => c.id === selections.colorId) ?? COLOR_SWATCHES.bottle[0];
  const materialObj =
    materials.find((m) => m.id === selections.materialId) ??
    materials.find((m) => m.productType === 'bottle')!;

  const isDoubleWall = selections.structureId === 'double-wall';
  const hasThermalShield = selections.features.includes('thermal-insulation');
  const hasSiliconeSeal = selections.features.includes('silicone-seal');
  const hasCarryLoop = selections.features.includes('carry-loop');
  const hasProtectiveBase = selections.features.includes('protective-base');

  const capacityMl =
    selections.capacityId === '500ml' ? 500 : selections.capacityId === '1000ml' ? 1000 : 750;
  const filledMl = Math.round((capacityMl * waterLevel) / 100);

  // Visual body proportions
  const bodyWidth =
    selections.capacityId === '500ml' ? 92 : selections.capacityId === '1000ml' ? 116 : 104;
  const bodyHeight =
    selections.capacityId === '500ml' ? 175 : selections.capacityId === '1000ml' ? 215 : 195;
  const neckWidth = selections.shapeId === 'wide-mouth' ? 68 : 48;
  const isErgonomic = selections.shapeId === 'ergonomic';

  // 3D rotation horizontal foreshortening & specular shift
  const rad = (rotationDeg * Math.PI) / 180;
  const specularOffset = Math.sin(rad) * 28;
  const scaleX = 0.88 + Math.abs(Math.cos(rad)) * 0.12;

  const activeComponent =
    bottleModel.components.find((c) => c.id === selectedComponentId) ?? bottleModel.components[0];

  const lidLift = viewMode === 'exploded' ? -44 : lidOpen ? -28 : 0;
  const baseDrop = viewMode === 'exploded' ? 28 : 0;
  const bodyY = 110;
  const bodyX = 160 - bodyWidth / 2;

  const getBodyPath = () => {
    const topY = bodyY + 28;
    const botY = bodyY + bodyHeight;
    const left = bodyX;
    const right = bodyX + bodyWidth;
    const neckLeft = 160 - neckWidth / 2;
    const neckRight = 160 + neckWidth / 2;
    if (isErgonomic) {
      const midY = topY + (botY - topY) * 0.45;
      return `M ${neckLeft} ${bodyY} L ${neckRight} ${bodyY}
        Q ${right} ${topY} ${right - 2} ${topY + 18}
        C ${right + 3} ${midY - 25}, ${right - 10} ${midY}, ${right - 4} ${midY + 28}
        L ${right} ${botY - 12} Q ${right} ${botY} ${right - 12} ${botY}
        L ${left + 12} ${botY} Q ${left} ${botY} ${left} ${botY - 12}
        L ${left + 4} ${midY + 28}
        C ${left + 10} ${midY}, ${left - 3} ${midY - 25}, ${left + 2} ${topY + 18}
        Q ${left} ${topY} ${neckLeft} ${bodyY} Z`;
    }
    return `M ${neckLeft} ${bodyY} L ${neckRight} ${bodyY}
      Q ${right} ${topY - 6} ${right} ${topY + 14}
      L ${right} ${botY - 12} Q ${right} ${botY} ${right - 12} ${botY}
      L ${left + 12} ${botY} Q ${left} ${botY} ${left} ${botY - 12}
      L ${left} ${topY + 14} Q ${left} ${topY - 6} ${neckLeft} ${bodyY} Z`;
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'exterior', label: 'Exterior', icon: Eye },
              { id: 'interior', label: 'Interior', icon: Droplets },
              { id: 'exploded', label: 'Exploded', icon: Layers },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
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
          <span>{capacityMl} ml</span>
          <span aria-hidden="true">·</span>
          <span>{estimatedWeightGrams}g</span>
        </div>
      </div>

      {/* Interactive SVG Stage */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 via-white to-slate-100 p-4">
        <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
          <span>{materialObj.name}</span>
          <span>{colorObj.name}</span>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox="0 0 320 390"
            className="h-72 sm:h-80 w-full max-w-[320px] select-none"
            role="img"
            aria-label={`Interactive ${colorObj.name} water bottle in ${viewMode} view`}
          >
            <defs>
              <linearGradient id="bottleShellGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={colorObj.accentHex} />
                <stop
                  offset={`${Math.max(15, Math.min(85, 38 + specularOffset))}%`}
                  stopColor={colorObj.hex}
                />
                <stop
                  offset={`${Math.max(20, Math.min(90, 54 + specularOffset))}%`}
                  stopColor="#FFFFFF"
                  stopOpacity={selections.finishId === 'powder-coat' ? 0.25 : 0.48}
                />
                <stop offset="100%" stopColor={colorObj.accentHex} />
              </linearGradient>
              <linearGradient id="waterFillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.92" />
              </linearGradient>
              <clipPath id="bottleInteriorClip">
                <path d={getBodyPath()} />
              </clipPath>
              <pattern id="powderSpeckle" width="6" height="6" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="0.7" fill="#FFFFFF" fillOpacity="0.22" />
                <circle cx="5" cy="4" r="0.6" fill="#0F172A" fillOpacity="0.12" />
              </pattern>
            </defs>

            {/* Studio Desk Shadow */}
            <ellipse
              cx="160"
              cy={bodyY + bodyHeight + 18 + baseDrop * 0.4}
              rx={bodyWidth * 0.62}
              ry="10"
              fill="#0F172A"
              fillOpacity="0.12"
            />

            <g
              transform={`translate(160, 0) scale(${scaleX}, 1) translate(-160, 0)`}
              style={{ transition: 'transform 180ms ease-out' }}
            >
              {/* Carry Loop */}
              {hasCarryLoop && (
                <g
                  transform={`translate(0, ${lidLift - (viewMode === 'exploded' ? 14 : 0)})`}
                  style={{ transition: 'transform 260ms ease' }}
                >
                  <path
                    d={`M ${160 - neckWidth / 2 - 4} ${bodyY - 12} C ${160 - neckWidth / 2 - 24} ${bodyY - 12}, ${160 - neckWidth / 2 - 24} ${bodyY - 40}, ${160 - neckWidth / 2 + 4} ${bodyY - 36}`}
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </g>
              )}

              {/* Bottle Body Shell */}
              <g
                onClick={() => setSelectedComponentId('body')}
                className="cursor-pointer"
              >
                <path
                  d={getBodyPath()}
                  fill={viewMode === 'interior' ? '#E2E8F0' : 'url(#bottleShellGrad)'}
                  stroke={selectedComponentId === 'body' ? '#0F172A' : colorObj.accentHex}
                  strokeWidth={selectedComponentId === 'body' ? 2.5 : 1.5}
                />
                {viewMode === 'exterior' && selections.finishId === 'powder-coat' && (
                  <path d={getBodyPath()} fill="url(#powderSpeckle)" />
                )}
              </g>

              {/* Double-Wall & Thermal Cutaway + Water Fill */}
              {(viewMode === 'interior' || viewMode === 'exploded') && (
                <g
                  onClick={() => setSelectedComponentId('wall')}
                  className="cursor-pointer"
                >
                  {/* Inner Wall Cavity */}
                  <rect
                    x={bodyX + (isDoubleWall ? 12 : 6)}
                    y={bodyY + 26}
                    width={bodyWidth - (isDoubleWall ? 24 : 12)}
                    height={bodyHeight - 36}
                    rx="10"
                    fill="#F8FAFC"
                    stroke={hasThermalShield ? '#D97706' : '#94A3B8'}
                    strokeWidth={hasThermalShield ? 2.5 : 1.5}
                    strokeDasharray={isDoubleWall ? '0' : '4 2'}
                  />
                  {/* Water Column inside Cavity */}
                  {waterLevel > 0 && (
                    <g clipPath="url(#bottleInteriorClip)">
                      {(() => {
                        const innerH = bodyHeight - 40;
                        const fillH = (innerH * waterLevel) / 100;
                        const fillY = bodyY + bodyHeight - 12 - fillH;
                        return (
                          <>
                            <rect
                              x={bodyX + (isDoubleWall ? 13 : 7)}
                              y={fillY}
                              width={bodyWidth - (isDoubleWall ? 26 : 14)}
                              height={fillH}
                              rx="6"
                              fill="url(#waterFillGrad)"
                              style={{ transition: 'all 260ms ease' }}
                            />
                            <ellipse
                              cx="160"
                              cy={fillY}
                              rx={(bodyWidth - (isDoubleWall ? 28 : 16)) / 2}
                              ry="3.5"
                              fill="#BAE6FD"
                              fillOpacity="0.85"
                            />
                          </>
                        );
                      })()}
                    </g>
                  )}

                  {/* Cutaway Annotations */}
                  <text
                    x="160"
                    y={bodyY + bodyHeight - 24}
                    textAnchor="middle"
                    className="fill-slate-900 text-[10px] font-mono font-semibold"
                  >
                    {filledMl} ml
                  </text>
                  {isDoubleWall && (
                    <text
                      x="160"
                      y={bodyY + 42}
                      textAnchor="middle"
                      className="fill-slate-600 text-[9px] font-medium"
                    >
                      {hasThermalShield ? 'Vacuum + Copper Shield' : 'Double-Wall Vacuum'}
                    </text>
                  )}
                </g>
              )}

              {/* Exterior Water Gauge Hint when Filled */}
              {viewMode === 'exterior' && waterLevel > 0 && (
                <g opacity="0.9">
                  <rect
                    x={bodyX + bodyWidth - 14}
                    y={bodyY + 42}
                    width="5"
                    height={bodyHeight - 62}
                    rx="2.5"
                    fill="#0F172A"
                    fillOpacity="0.22"
                  />
                  <rect
                    x={bodyX + bodyWidth - 14}
                    y={bodyY + 42 + ((bodyHeight - 62) * (100 - waterLevel)) / 100}
                    width="5"
                    height={((bodyHeight - 62) * waterLevel) / 100}
                    rx="2.5"
                    fill="#E0F2FE"
                    style={{ transition: 'all 240ms ease' }}
                  />
                </g>
              )}

              {/* Bottle Neck Threads */}
              <rect
                x={160 - neckWidth / 2 + 2}
                y={bodyY - 12}
                width={neckWidth - 4}
                height="13"
                rx="2"
                fill="#CBD5E1"
                stroke="#64748B"
                strokeWidth="1"
              />
              <line
                x1={160 - neckWidth / 2 + 3}
                y1={bodyY - 7}
                x2={160 + neckWidth / 2 - 3}
                y2={bodyY - 7}
                stroke="#475569"
                strokeWidth="1.2"
              />

              {/* Silicone Gasket Seal */}
              {hasSiliconeSeal && (
                <rect
                  x={160 - neckWidth / 2 - 1}
                  y={bodyY - 14 + lidLift * 0.45}
                  width={neckWidth + 2}
                  height="4.5"
                  rx="2"
                  fill="#2DCED9"
                  stroke="#0E7490"
                  strokeWidth="0.8"
                  style={{ transition: 'all 260ms ease' }}
                />
              )}

              {/* Lid Mechanism */}
              <g
                transform={`translate(0, ${lidLift})`}
                onClick={() => setSelectedComponentId('lid')}
                className="cursor-pointer"
                style={{ transition: 'transform 260ms ease' }}
              >
                <rect
                  x={160 - neckWidth / 2 - 4}
                  y={bodyY - 34}
                  width={neckWidth + 8}
                  height="22"
                  rx="6"
                  fill="#1E293B"
                  stroke={selectedComponentId === 'lid' ? '#2DCED9' : '#0F172A'}
                  strokeWidth={selectedComponentId === 'lid' ? 2.2 : 1.2}
                />
                {selections.lidId === 'flip-top' && (
                  <g
                    transform={lidOpen ? `rotate(-95, ${160 - neckWidth / 2}, ${bodyY - 34})` : ''}
                    style={{ transition: 'transform 220ms ease' }}
                  >
                    <rect
                      x={160 - 12}
                      y={bodyY - 42}
                      width="26"
                      height="9"
                      rx="4"
                      fill="#475569"
                    />
                  </g>
                )}
                {selections.lidId === 'straw-lid' && (
                  <rect
                    x={160 - 3}
                    y={lidOpen ? bodyY - 58 : bodyY - 40}
                    width="6"
                    height={lidOpen ? 24 : 8}
                    rx="3"
                    fill="#E2E8F0"
                    stroke="#64748B"
                    strokeWidth="1"
                    style={{ transition: 'all 220ms ease' }}
                  />
                )}
              </g>

              {/* Protective Base Boot */}
              <g
                transform={`translate(0, ${baseDrop})`}
                onClick={() => setSelectedComponentId('base')}
                className="cursor-pointer"
                style={{ transition: 'transform 260ms ease' }}
              >
                {hasProtectiveBase ? (
                  <path
                    d={`M ${bodyX - 2} ${bodyY + bodyHeight - 24} L ${bodyX + bodyWidth + 2} ${bodyY + bodyHeight - 24} L ${bodyX + bodyWidth + 1} ${bodyY + bodyHeight - 6} Q ${bodyX + bodyWidth + 1} ${bodyY + bodyHeight + 4} ${bodyX + bodyWidth - 11} ${bodyY + bodyHeight + 4} L ${bodyX + 11} ${bodyY + bodyHeight + 4} Q ${bodyX - 1} ${bodyY + bodyHeight + 4} ${bodyX - 1} ${bodyY + bodyHeight - 6} Z`}
                    fill="#1E293B"
                    fillOpacity="0.88"
                    stroke={selectedComponentId === 'base' ? '#2DCED9' : '#0F172A'}
                    strokeWidth="1.5"
                  />
                ) : (
                  <rect
                    x={bodyX + 12}
                    y={bodyY + bodyHeight - 4}
                    width={bodyWidth - 24}
                    height="4"
                    rx="2"
                    fill={colorObj.accentHex}
                  />
                )}
              </g>
            </g>
          </svg>
        </div>

        {/* Interactive Product Controls */}
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-200 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLidOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              {lidOpen ? <LockOpen className="h-3.5 w-3.5 text-[#0E7490]" /> : <Lock className="h-3.5 w-3.5" />}
              <span>{lidOpen ? 'Close Lid' : 'Open Lid'}</span>
            </button>
            <button
              type="button"
              onClick={() => setWaterLevel((prev) => (prev > 0 ? 0 : 85))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              <Droplets className="h-3.5 w-3.5 text-sky-600" />
              <span>{waterLevel > 0 ? 'Empty Water' : 'Fill Water'}</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span className="inline-flex items-center gap-1 font-medium">
                <RotateCw className="h-3.5 w-3.5" />
                360° Angle: <span className="font-mono tabular-nums">{rotationDeg}°</span>
              </span>
              <span className="font-mono tabular-nums">Fill: {waterLevel}%</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min={-180}
                max={180}
                step={15}
                value={rotationDeg}
                onChange={(e) => setRotationDeg(Number(e.target.value))}
                aria-label="Rotate water bottle angle"
                className="w-full accent-[#2DCED9]"
              />
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={waterLevel}
                onChange={(e) => setWaterLevel(Number(e.target.value))}
                aria-label="Adjust water fill level"
                className="w-full accent-sky-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Component Inspector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Info className="h-4 w-4 text-[#0E7490]" />
            <span>Component Inspector (click part or tab)</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {bottleModel.components.map((comp) => (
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
