import React from 'react';
import {
  Activity,
  Building2,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Coffee,
  Compass,
  DoorOpen,
  Footprints,
  Gamepad2,
  LayoutGrid,
  Map as MapIcon,
  Mic,
  Moon,
  Sparkles,
  Sun,
  Sunset,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getSoundProfileForZone } from '../office/AmbientAudioEngine';
import { LightingMood, NavigationMode, OFFICE_ZONES, ZoneId } from '../office/types';

interface ControlDockProps {
  activeZone: ZoneId;
  navMode: NavigationMode;
  lightingMood: LightingMood;
  audioEnabled: boolean;
  audioVolume: number;
  collapsed: boolean;
  onSelectZone: (zone: ZoneId) => void;
  onChangeNavMode: (mode: NavigationMode) => void;
  onChangeLighting: (mood: LightingMood) => void;
  onToggleAudio: () => void;
  onChangeAudioVolume: (volume: number) => void;
  onToggleCollapse: () => void;
  onOpenFloorPlan: () => void;
  onOpenRoster: () => void;
  onOpenActivity: () => void;
}

const ZONE_ICONS: Record<ZoneId, React.ReactNode> = {
  overview: <Building2 className="w-3.5 h-3.5" />,
  gate: <DoorOpen className="w-3.5 h-3.5" />,
  reception: <Compass className="w-3.5 h-3.5" />,
  studio: <Clapperboard className="w-3.5 h-3.5" />,
  podcast: <Mic className="w-3.5 h-3.5" />,
  workspace: <LayoutGrid className="w-3.5 h-3.5" />,
  meeting: <LayoutGrid className="w-3.5 h-3.5" />,
  coffeeshop: <Coffee className="w-3.5 h-3.5" />,
  mushola: <Sparkles className="w-3.5 h-3.5" />,
  lounge: <Gamepad2 className="w-3.5 h-3.5" />,
  director: <Building2 className="w-3.5 h-3.5" />,
  floorplan: <MapIcon className="w-3.5 h-3.5" />,
};

export const ControlDock: React.FC<ControlDockProps> = ({
  activeZone,
  navMode,
  lightingMood,
  audioEnabled,
  audioVolume,
  collapsed,
  onSelectZone,
  onChangeNavMode,
  onChangeLighting,
  onToggleAudio,
  onChangeAudioVolume,
  onToggleCollapse,
  onOpenFloorPlan,
  onOpenRoster,
  onOpenActivity,
}) => {
  const soundMeta = getSoundProfileForZone(activeZone);

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none"
      style={{ maxWidth: 'min(1120px, 96vw)' }}
    >
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-[#111722]/95 border border-b-0 border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400"
      >
        {collapsed ? (
          <>
            <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
            <span>Tampilkan Kontrol (H)</span>
          </>
        ) : (
          <>
            <ChevronDown className="w-3.5 h-3.5 text-amber-400" />
            <span>Sembunyikan Kontrol (H)</span>
          </>
        )}
      </button>

      {/* Main Consolidated Bottom Dock */}
      {!collapsed && (
        <div className="pointer-events-auto w-full bg-[#111722]/95 border border-slate-700/80 rounded-xl shadow-2xl p-2.5 flex flex-col gap-2">
          {/* Row 1: Room / Zone Camera Presets */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {OFFICE_ZONES.map((zone) => {
              const isActive = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-white'
                  }`}
                >
                  {ZONE_ICONS[zone.id]}
                  <span>{zone.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Mode Kontrol, Ambient Audio, Pencahayaan, & Denah 2D */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800">
            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => onChangeNavMode('orbit')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  navMode === 'orbit'
                    ? 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Orbit 360°</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeNavMode('walk')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  navMode === 'walk'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>Jalan Virtual (WASD)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Ambient Sound Controller */}
              <div className="flex items-center gap-2 bg-slate-900/90 p-1 pr-2.5 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={onToggleAudio}
                  aria-pressed={audioEnabled}
                  aria-label={
                    audioEnabled
                      ? `Matikan audio ambien (${soundMeta.label})`
                      : `Aktifkan audio ambien (${soundMeta.label})`
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    audioEnabled
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {audioEnabled ? (
                    <Volume2 className="w-3.5 h-3.5" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>
                    {audioEnabled ? soundMeta.label : 'Audio: Nonaktif'}
                  </span>
                </button>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(audioVolume * 100)}
                  onChange={(e) =>
                    onChangeAudioVolume(Number(e.target.value) / 100)
                  }
                  aria-label="Volume audio ambien"
                  className="w-16 sm:w-20 accent-amber-500 cursor-pointer h-1.5 bg-slate-700 rounded-lg"
                />
              </div>

              {/* Lighting Mood Switcher */}
              <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => onChangeLighting('day')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lightingMood === 'day'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Siang</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLighting('sunset')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lightingMood === 'sunset'
                      ? 'bg-slate-700 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sunset className="w-3.5 h-3.5" />
                  <span>Sore</span>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLighting('night')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lightingMood === 'night'
                      ? 'bg-slate-700 text-amber-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Malam</span>
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenActivity}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5 text-amber-400" />
                <span>Aktivitas</span>
              </button>

              <button
                type="button"
                onClick={onOpenRoster}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-amber-400" />
                <span>Tim &amp; Struktur</span>
              </button>

              <button
                type="button"
                onClick={onOpenFloorPlan}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MapIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Peta Denah 2D</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
