import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Coffee,
  Monitor,
  Navigation,
  X,
} from 'lucide-react';
import { CharacterProfile } from '../office/characters';
import { QuickActionType } from '../office/OfficeLifeSimulation';

interface QuickActionsRadialMenuProps {
  character: CharacterProfile;
  x: number;
  y: number;
  currentStatus?: string;
  onSelectAction: (characterId: string, action: QuickActionType, label: string) => void;
  onClose: () => void;
}

interface RadialOption {
  action: QuickActionType;
  label: string;
  angleDeg: number;
  icon: React.ReactNode;
}

const WHEEL_SIZE = 340;
const HALF_WHEEL = WHEEL_SIZE / 2;
const NODE_RADIUS = 116;
const INNER_ARC = 52;
const OUTER_ARC = 156;

function polarToSvg(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + Math.cos(rad) * r,
    y: cy + Math.sin(rad) * r,
  };
}

function buildSectorPath(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polarToSvg(cx, cy, rOuter, startDeg);
  const p2 = polarToSvg(cx, cy, rOuter, endDeg);
  const p3 = polarToSvg(cx, cy, rInner, endDeg);
  const p4 = polarToSvg(cx, cy, rInner, startDeg);
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

export const QuickActionsRadialMenu: React.FC<QuickActionsRadialMenuProps> = ({
  character,
  x,
  y,
  currentStatus,
  onSelectAction,
  onClose,
}) => {
  const [entered, setEntered] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const options = useMemo<RadialOption[]>(
    () => [
      {
        action: 'summon_office',
        label: 'Summon to Office',
        angleDeg: -90,
        icon: <Navigation className="w-3.5 h-3.5" />,
      },
      {
        action: 'check_report',
        label: 'Check Report',
        angleDeg: -30,
        icon: <ClipboardCheck className="w-3.5 h-3.5" />,
      },
      {
        action: 'approve_draft',
        label: 'Approve Draft',
        angleDeg: 30,
        icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      },
      {
        action: 'return_desk',
        label: 'Back to Desk',
        angleDeg: 90,
        icon: <Monitor className="w-3.5 h-3.5" />,
      },
      {
        action: 'coffee_break',
        label: 'Coffee Break',
        angleDeg: 150,
        icon: <Coffee className="w-3.5 h-3.5" />,
      },
      {
        action: 'sync_ceo',
        label: character.id === 'ai-ceo' ? 'Brief Creative' : 'Sync with CEO',
        angleDeg: -150,
        icon: <Briefcase className="w-3.5 h-3.5" />,
      },
    ],
    [character.id],
  );

  // Number key shortcuts 1..6 for fast command selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= options.length) {
        e.preventDefault();
        const opt = options[num - 1];
        onSelectAction(character.id, opt.action, opt.label);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [character.id, onClose, onSelectAction, options]);

  // Clamp wheel safely inside viewport so no radial buttons ever clip
  const viewportW = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const viewportH = typeof window !== 'undefined' ? window.innerHeight : 800;
  const clampedX = Math.min(Math.max(x, 195), Math.max(195, viewportW - 195));
  const clampedY = Math.min(Math.max(y, 175), Math.max(175, viewportH - 175));

  const spokeAngles = [-60, 0, 60, 120, 180, -120];

  return (
    <div
      className="fixed inset-0 z-40"
      onClick={onClose}
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label="Quick Actions menu overlay"
    >
      <div
        role="menu"
        aria-label={`Quick Actions untuk ${character.nickname}`}
        onClick={(e) => e.stopPropagation()}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        className={`fixed pointer-events-auto transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
          entered ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
        }`}
        style={{
          left: `${clampedX}px`,
          top: `${clampedY}px`,
          width: `${WHEEL_SIZE}px`,
          height: `${WHEEL_SIZE}px`,
          transform: `translate(-50%, -50%) scale(${entered ? 1 : 0.92})`,
        }}
      >
        {/* Radial Wheel Geometry & Active Sector Highlight */}
        <svg
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <circle
            cx={HALF_WHEEL}
            cy={HALF_WHEEL}
            r={OUTER_ARC}
            fill="rgba(11, 17, 28, 0.72)"
            stroke="rgba(148, 163, 184, 0.22)"
            strokeWidth={1}
          />
          <circle
            cx={HALF_WHEEL}
            cy={HALF_WHEEL}
            r={NODE_RADIUS}
            fill="none"
            stroke="rgba(245, 158, 11, 0.16)"
            strokeDasharray="3 5"
            strokeWidth={1}
          />

          {spokeAngles.map((deg) => {
            const pIn = polarToSvg(HALF_WHEEL, HALF_WHEEL, INNER_ARC, deg);
            const pOut = polarToSvg(HALF_WHEEL, HALF_WHEEL, OUTER_ARC, deg);
            return (
              <line
                key={deg}
                x1={pIn.x}
                y1={pIn.y}
                x2={pOut.x}
                y2={pOut.y}
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth={1}
              />
            );
          })}

          {hoveredIdx !== null && (
            <path
              d={buildSectorPath(
                HALF_WHEEL,
                HALF_WHEEL,
                INNER_ARC,
                OUTER_ARC,
                options[hoveredIdx].angleDeg - 30,
                options[hoveredIdx].angleDeg + 30,
              )}
              fill="rgba(245, 158, 11, 0.14)"
              stroke="rgba(245, 158, 11, 0.55)"
              strokeWidth={1.25}
            />
          )}
        </svg>

        {/* Center Identity Hub */}
        <button
          type="button"
          onClick={onClose}
          title={currentStatus || character.role}
          aria-label="Tutup Quick Actions"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[96px] h-[96px] rounded-full bg-[#111722]/96 border border-amber-500/50 shadow-2xl flex flex-col items-center justify-center px-2 text-center cursor-pointer hover:border-amber-400 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          <span className="text-[10px] font-semibold text-amber-400 leading-none">
            Quick Actions
          </span>
          <span className="font-display text-xs font-semibold text-white mt-1 truncate max-w-[82px]">
            {character.nickname}
          </span>
          <span className="text-[10px] text-slate-400 mt-0.5 truncate max-w-[82px]">
            {character.shortRole}
          </span>
          <X className="w-3 h-3 text-slate-500 mt-1" aria-hidden="true" />
        </button>

        {/* 6 Radial Action Nodes */}
        {options.map((opt, idx) => {
          const pos = polarToSvg(
            HALF_WHEEL,
            HALF_WHEEL,
            NODE_RADIUS,
            opt.angleDeg,
          );
          const isHovered = hoveredIdx === idx;

          return (
            <button
              key={opt.action}
              type="button"
              role="menuitem"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => onSelectAction(character.id, opt.action, opt.label)}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                transform: `translate(-50%, -50%) scale(${isHovered ? 1.05 : 1})`,
              }}
              className={`absolute inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 rounded-xl border text-xs font-medium whitespace-nowrap shadow-xl transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                isHovered
                  ? 'bg-amber-500 border-amber-300 text-slate-950 font-semibold z-10'
                  : 'bg-[#111722]/96 border-slate-700/90 text-slate-100 hover:border-amber-400/60'
              }`}
            >
              <span className={isHovered ? 'text-slate-950' : 'text-amber-400'}>
                {opt.icon}
              </span>
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
