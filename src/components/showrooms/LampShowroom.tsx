import React, { useState } from 'react';
import {
  Power,
  Sun,
  Eye,
  Cpu,
  Layers,
  Sliders,
  Info,
} from 'lucide-react';
import {
  COLOR_SWATCHES,
  Lamp,
  type MaterialSpec,
  type ProductSelection,
} from '../../shared/engineering';

interface LampShowroomProps {
  selections: ProductSelection;
  materials: MaterialSpec[];
  estimatedWeightGrams: number;
}

type ViewMode = 'exterior' | 'interior' | 'exploded';
type LightTemp = 'warm' | 'neutral' | 'cool';

const lampModel = new Lamp();

const TEMP_CONFIG: Record<LightTemp, { label: string; kelvin: string; color: string; glow: string }> = {
  warm: { label: 'Warm', kelvin: '3000K', color: '#FCD34D', glow: 'rgba(252, 211, 77, 0.55)' },
  neutral: { label: 'Neutral', kelvin: '4500K', color: '#FEF3C7', glow: 'rgba(254, 243, 199, 0.62)' },
  cool: { label: 'Cool', kelvin: '6000K', color: '#BAE6FD', glow: 'rgba(186, 230, 253, 0.58)' },
};

export const LampShowroom: React.FC<LampShowroomProps> = ({
  selections,
  materials,
  estimatedWeightGrams,
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [isOn, setIsOn] = useState(true);
  const [brightness, setBrightness] = useState(80);
  const [lightTemp, setLightTemp] = useState<LightTemp>('neutral');
  const [armAngle, setArmAngle] = useState(28);
  const [selectedComponentId, setSelectedComponentId] = useState<string>('head');

  const colorObj =
    COLOR_SWATCHES.lamp.find((c) => c.id === selections.colorId) ?? COLOR_SWATCHES.lamp[0];
  const materialObj =
    materials.find((m) => m.id === selections.materialId) ??
    materials.find((m) => m.productType === 'lamp')!;

  const hasDimmer = selections.features.includes('dimmer-control');
  const hasTempSelector = selections.features.includes('temp-selector');
  const hasEcoDriver = selections.features.includes('energy-eco');
  const isFixedArm = selections.armId === 'fixed-post';
  const isDualArm = selections.armId === 'dual-articulated';
  const isSwivelBar = selections.headId === 'swivel-bar';

  const effectiveAngle = isFixedArm ? 15 : armAngle;
  const effectiveBrightness = hasDimmer ? brightness : isOn ? 85 : 0;
  const activeTemp: LightTemp = hasTempSelector ? lightTemp : 'neutral';
  const tempInfo = TEMP_CONFIG[activeTemp];

  const baseWatts =
    selections.ledSystemId === 'dual-spectrum-led'
      ? 12
      : selections.ledSystemId === 'high-cri-led'
      ? 9
      : 6;
  const actualWatts = isOn
    ? Number(((baseWatts * (effectiveBrightness / 100)) * (hasEcoDriver ? 0.78 : 1)).toFixed(1))
    : 0;

  const explodeOffset = viewMode === 'exploded' ? 24 : 0;
  const activeComponent =
    lampModel.components.find((c) => c.id === selectedComponentId) ?? lampModel.components[0];

  // Geometry coordinates
  const baseX = 95;
  const baseY = 268 + explodeOffset * 0.6;
  const elbowX = baseX - 18 + (effectiveAngle - 20) * 0.35;
  const elbowY = 175 - (effectiveAngle - 20) * 0.45 - explodeOffset * 0.5;
  const headX = elbowX + 108 + (effectiveAngle - 20) * 0.8;
  const headY = 92 + (effectiveAngle - 20) * 0.55 - explodeOffset;

  const glowOpacity = isOn ? Math.max(0.18, effectiveBrightness / 100) : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-slate-100 p-1">
          {(
            [
              { id: 'exterior', label: 'Desk Scene', icon: Eye },
              { id: 'interior', label: 'Wiring & LED', icon: Cpu },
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
          <span>{actualWatts}W Draw</span>
          <span aria-hidden="true">·</span>
          <span>{estimatedWeightGrams}g</span>
        </div>
      </div>

      {/* Interactive Desk Canvas */}
      <div
        className="relative overflow-hidden rounded-xl border border-slate-200 p-4 transition-colors duration-300"
        style={{
          background: isOn
            ? 'linear-gradient(180deg, #1E293B 0%, #334155 68%, #E2E8F0 68%, #CBD5E1 100%)'
            : 'linear-gradient(180deg, #0F172A 0%, #1E293B 68%, #94A3B8 68%, #64748B 100%)',
        }}
      >
        <div className="flex items-center justify-between text-xs text-slate-200 mb-1">
          <span>{materialObj.name}</span>
          <span>
            {isOn ? `${tempInfo.kelvin} · ${effectiveBrightness}%` : 'Lamp Off'}
          </span>
        </div>

        <div className="flex justify-center">
          <svg
            viewBox="0 0 360 310"
            className="h-72 sm:h-80 w-full max-w-[380px] select-none"
            role="img"
            aria-label={`Interactive ${colorObj.name} study lamp`}
          >
            <defs>
              <linearGradient id="lightCone" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={tempInfo.color} stopOpacity={glowOpacity * 0.78} />
                <stop offset="100%" stopColor={tempInfo.color} stopOpacity="0" />
              </linearGradient>
              <radialGradient id="deskPool" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={tempInfo.color} stopOpacity={glowOpacity * 0.85} />
                <stop offset="100%" stopColor={tempInfo.color} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Illuminated Desk Study Notebook */}
            <g transform="translate(175, 232)">
              <polygon
                points="0,34 118,22 142,46 18,60"
                fill={isOn ? '#FFFFFF' : '#CBD5E1'}
                stroke="#64748B"
                strokeWidth="1"
              />
              <line x1="60" y1="28" x2="80" y2="53" stroke="#94A3B8" strokeWidth="1.2" />
              <line x1="18" y1="38" x2="52" y2="34" stroke="#CBD5E1" strokeWidth="1.5" />
              <line x1="22" y1="45" x2="56" y2="41" stroke="#CBD5E1" strokeWidth="1.5" />
            </g>

            {/* Illumination Light Cone & Desk Glow Pool */}
            {isOn && (
              <g style={{ transition: 'opacity 200ms ease' }}>
                <ellipse cx={headX + 20} cy="264" rx="108" ry="28" fill="url(#deskPool)" />
                <polygon
                  points={`${headX - (isSwivelBar ? 26 : 12)},${headY + 12} ${headX + (isSwivelBar ? 58 : 26)},${headY + 12} ${headX + 120},268 ${headX - 80},268`}
                  fill="url(#lightCone)"
                />
              </g>
            )}

            {/* Base Architecture */}
            <g
              onClick={() => setSelectedComponentId('base')}
              className="cursor-pointer"
              style={{ transition: 'all 220ms ease' }}
            >
              {selections.baseId === 'compact-clip' ? (
                <g>
                  <rect
                    x={baseX - 24}
                    y={baseY - 4}
                    width="48"
                    height="26"
                    rx="4"
                    fill={colorObj.hex}
                    stroke="#0F172A"
                    strokeWidth="1.5"
                  />
                  <rect x={baseX - 18} y={baseY + 8} width="36" height="8" fill="#1E293B" />
                </g>
              ) : (
                <g>
                  <ellipse
                    cx={baseX}
                    cy={baseY + 12}
                    rx={selections.baseId === 'organizer-tray' ? 54 : 46}
                    ry="13"
                    fill={colorObj.hex}
                    stroke={selectedComponentId === 'base' ? '#2DCED9' : '#0F172A'}
                    strokeWidth="1.5"
                  />
                  <ellipse cx={baseX} cy={baseY + 8} rx="38" ry="8" fill={colorObj.accentHex} fillOpacity="0.4" />
                  {selections.baseId === 'organizer-tray' && (
                    <rect x={baseX + 12} y={baseY + 3} width="22" height="5" rx="2" fill="#0F172A" fillOpacity="0.45" />
                  )}
                  {/* Touch Power Button on Base */}
                  <circle
                    cx={baseX - 18}
                    cy={baseY + 9}
                    r="4"
                    fill={isOn ? '#2DCED9' : '#475569'}
                  />
                  {viewMode === 'interior' && (
                    <rect
                      x={baseX - 28}
                      y={baseY + 5}
                      width="56"
                      height="7"
                      rx="2"
                      fill="#10B981"
                      fillOpacity="0.85"
                    />
                  )}
                </g>
              )}
            </g>

            {/* Arm Structure */}
            <g
              onClick={() => setSelectedComponentId('arm')}
              className="cursor-pointer"
              style={{ transition: 'all 220ms ease' }}
            >
              {selections.armId === 'gooseneck' ? (
                <path
                  d={`M ${baseX} ${baseY} Q ${elbowX - 24} ${elbowY}, ${headX - 12} ${headY + 4}`}
                  fill="none"
                  stroke={viewMode === 'interior' ? '#475569' : colorObj.hex}
                  strokeWidth="11"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <line
                    x1={baseX}
                    y1={baseY}
                    x2={elbowX}
                    y2={elbowY}
                    stroke={colorObj.hex}
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  <line
                    x1={elbowX}
                    y1={elbowY}
                    x2={headX - 8}
                    y2={headY + 2}
                    stroke={colorObj.hex}
                    strokeWidth="8.5"
                    strokeLinecap="round"
                  />
                  {isDualArm && (
                    <circle cx={elbowX} cy={elbowY} r="7" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
                  )}
                </>
              )}
              {viewMode === 'interior' && (
                <path
                  d={
                    selections.armId === 'gooseneck'
                      ? `M ${baseX} ${baseY} Q ${elbowX - 24} ${elbowY}, ${headX - 12} ${headY + 4}`
                      : `M ${baseX} ${baseY} L ${elbowX} ${elbowY} L ${headX - 8} ${headY + 2}`
                  }
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                />
              )}
            </g>

            {/* Lamp Head & LED Array */}
            <g
              onClick={() => {
                setSelectedComponentId('head');
              }}
              className="cursor-pointer"
              style={{ transition: 'all 220ms ease' }}
            >
              {isSwivelBar ? (
                <g>
                  <rect
                    x={headX - 24}
                    y={headY - 8}
                    width="88"
                    height="16"
                    rx="8"
                    fill={colorObj.hex}
                    stroke={selectedComponentId === 'head' ? '#2DCED9' : '#0F172A'}
                    strokeWidth="1.5"
                  />
                  <rect
                    x={headX - 18}
                    y={headY + 5}
                    width="76"
                    height="6"
                    rx="3"
                    fill={isOn ? tempInfo.color : '#CBD5E1'}
                  />
                  {viewMode === 'interior' &&
                    [0, 1, 2, 3, 4].map((idx) => (
                      <circle
                        key={idx}
                        cx={headX - 10 + idx * 15}
                        cy={headY + 7}
                        r="2.4"
                        fill={isOn ? '#F59E0B' : '#475569'}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedComponentId('led');
                        }}
                      />
                    ))}
                </g>
              ) : (
                <g>
                  <path
                    d={`M ${headX - 14} ${headY - 10} L ${headX + 20} ${headY - 10} L ${headX + 34} ${headY + 10} L ${headX - 18} ${headY + 10} Z`}
                    fill={colorObj.hex}
                    stroke={selectedComponentId === 'head' ? '#2DCED9' : '#0F172A'}
                    strokeWidth="1.5"
                  />
                  <ellipse
                    cx={headX + 8}
                    cy={headY + 10}
                    rx="20"
                    ry="4"
                    fill={isOn ? tempInfo.color : '#CBD5E1'}
                  />
                </g>
              )}
            </g>
          </svg>
        </div>

        {/* Interactive Lighting Controls */}
        <div className="mt-2 rounded-xl bg-white/95 backdrop-blur p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOn((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                isOn
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              <Power className="h-3.5 w-3.5" />
              <span>{isOn ? 'Switch OFF' : 'Switch ON'}</span>
            </button>

            <div className="inline-flex rounded-lg bg-slate-100 p-0.5">
              {(['warm', 'neutral', 'cool'] as LightTemp[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={!hasTempSelector && mode !== 'neutral'}
                  onClick={() => setLightTemp(mode)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                    activeTemp === mode
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 disabled:opacity-40'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="inline-flex items-center justify-between text-slate-600">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sun className="h-3.5 w-3.5" />
                  Brightness
                </span>
                <span className="font-mono tabular-nums">{effectiveBrightness}%</span>
              </span>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={effectiveBrightness}
                disabled={!hasDimmer || !isOn}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[#EFC62D] disabled:opacity-40"
              />
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="inline-flex items-center justify-between text-slate-600">
                <span className="inline-flex items-center gap-1 font-medium">
                  <Sliders className="h-3.5 w-3.5" />
                  Arm Angle
                </span>
                <span className="font-mono tabular-nums">{effectiveAngle}°</span>
              </span>
              <input
                type="range"
                min={5}
                max={55}
                step={1}
                value={effectiveAngle}
                disabled={isFixedArm}
                onChange={(e) => setArmAngle(Number(e.target.value))}
                className="w-full accent-[#2DCED9] disabled:opacity-40"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Component Inspector */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Info className="h-4 w-4 text-[#0E7490]" />
            <span>Lamp Component Inspector</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {lampModel.components.map((comp) => (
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
