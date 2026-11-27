import React, { useCallback, useRef, useState } from 'react';
import {
  Armchair,
  Footprints,
  LocateFixed,
  MessageSquare,
  Navigation,
} from 'lucide-react';

interface OwnerJoystickProps {
  dockCollapsed: boolean;
  followOwner: boolean;
  nearbyEmployeeName: string | null;
  ownerSeatedLabel: string | null;
  ownerSeatedActivityLabel: string | null;
  nearbySeatLabel: string | null;
  ownerAutoSit: boolean;
  onVectorChange: (vx: number, vy: number) => void;
  onToggleFollow: () => void;
  onInteractNearby: () => void;
  onToggleSit: () => void;
  onToggleAutoSit: () => void;
}

const PAD_RADIUS = 48;
const KNOB_MAX_TRAVEL = 32;

export const OwnerJoystick: React.FC<OwnerJoystickProps> = ({
  dockCollapsed,
  followOwner,
  nearbyEmployeeName,
  ownerSeatedLabel,
  ownerSeatedActivityLabel,
  nearbySeatLabel,
  ownerAutoSit,
  onVectorChange,
  onToggleFollow,
  onInteractNearby,
  onToggleSit,
  onToggleAutoSit,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const updateFromClientPos = useCallback(
    (clientX: number, clientY: number) => {
      const pad = padRef.current;
      if (!pad) return;
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(dist, KNOB_MAX_TRAVEL);
      const angle = Math.atan2(dy, dx);
      const ox = dist > 0.001 ? Math.cos(angle) * clampedDist : 0;
      const oy = dist > 0.001 ? Math.sin(angle) * clampedDist : 0;

      setKnobOffset({ x: ox, y: oy });
      // vy is inverted relative to screen Y (pushing up = forward +1)
      onVectorChange(ox / KNOB_MAX_TRAVEL, -oy / KNOB_MAX_TRAVEL);
    },
    [onVectorChange],
  );

  const resetStick = useCallback(() => {
    activePointerId.current = null;
    setDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    onVectorChange(0, 0);
  }, [onVectorChange]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    activePointerId.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.preventDefault();
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  return (
    <div
      className={`fixed left-4 z-20 flex flex-col items-start gap-2 pointer-events-none transition-all duration-200 ${
        dockCollapsed ? 'bottom-14' : 'bottom-36 sm:bottom-32'
      }`}
    >
      {/* Contextual Seat / Activity & Employee Interaction Prompts */}
      <div className="flex flex-wrap items-center gap-1.5">
        {nearbyEmployeeName && (
          <button
            type="button"
            onClick={onInteractNearby}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Ngobrol · {nearbyEmployeeName}</span>
          </button>
        )}

        {ownerSeatedLabel ? (
          <button
            type="button"
            onClick={onToggleSit}
            title={ownerSeatedActivityLabel || ownerSeatedLabel}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Berdiri · {ownerSeatedLabel}</span>
          </button>
        ) : (
          nearbySeatLabel && (
            <button
              type="button"
              onClick={onToggleSit}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-semibold shadow-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Armchair className="w-3.5 h-3.5" />
              <span>Duduk · {nearbySeatLabel}</span>
            </button>
          )
        )}
      </div>

      {/* Virtual Joystick Card */}
      <div className="pointer-events-auto flex items-center gap-3 bg-[#111722]/94 border border-slate-700/80 rounded-2xl p-2.5 shadow-2xl">
        {/* Tactile Analog Stick Pad */}
        <div
          ref={padRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label="Joystick untuk menggerakkan karakter Owner Siddik"
          className="relative flex items-center justify-center rounded-full bg-slate-900 border border-slate-700 shadow-inner touch-none cursor-grab active:cursor-grabbing select-none"
          style={{ width: PAD_RADIUS * 2, height: PAD_RADIUS * 2 }}
        >
          {/* Subtle directional guide ring */}
          <div className="absolute inset-2 rounded-full border border-dashed border-slate-700/80 pointer-events-none" />
          <span className="absolute top-1.5 text-[9px] font-mono-num text-slate-500 pointer-events-none">
            ▲
          </span>
          <span className="absolute bottom-1.5 text-[9px] font-mono-num text-slate-500 pointer-events-none">
            ▼
          </span>
          <span className="absolute left-1.5 text-[9px] font-mono-num text-slate-500 pointer-events-none">
            ◀
          </span>
          <span className="absolute right-1.5 text-[9px] font-mono-num text-slate-500 pointer-events-none">
            ▶
          </span>

          {/* Movable Thumb Knob */}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg border transition-transform ${
              dragging
                ? 'bg-amber-400 border-amber-200 scale-105 duration-0'
                : 'bg-amber-500 border-amber-300 duration-150'
            }`}
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
            }}
          >
            <Navigation className="w-4 h-4 text-slate-950" />
          </div>
        </div>

        {/* Compact Owner Control Actions */}
        <div className="flex flex-col gap-1.5 pr-1">
          <div>
            <p className="font-display text-xs font-semibold text-white whitespace-nowrap">
              Joystick Siddik
            </p>
            <p className="text-[11px] text-slate-400 whitespace-nowrap max-w-[170px] truncate">
              {ownerSeatedActivityLabel || 'Seret untuk jalan · berhenti di kursi untuk duduk'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleFollow}
              aria-pressed={followOwner}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                followOwner
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <LocateFixed className="w-3 h-3" />
              <span>{followOwner ? 'Ikuti: Aktif' : 'Fokus Siddik'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleAutoSit}
              aria-pressed={ownerAutoSit}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ownerAutoSit
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <Armchair className="w-3 h-3" />
              <span>{ownerAutoSit ? 'Auto-Duduk' : 'Manual'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
