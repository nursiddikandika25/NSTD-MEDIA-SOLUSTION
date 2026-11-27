/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Info, Loader2, Send, UserCheck, Users, X } from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { ControlDock } from './components/ControlDock';
import { FloorPlanModal } from './components/FloorPlanModal';
import { OfficeActivityModal } from './components/OfficeActivityModal';
import { OrgRosterModal } from './components/OrgRosterModal';
import { OwnerJoystick } from './components/OwnerJoystick';
import { QuickActionsRadialMenu } from './components/QuickActionsRadialMenu';
import { AmbientAudioEngine } from './office/AmbientAudioEngine';
import { AGENCY_CHARACTERS } from './office/characters';
import {
  DispatchableAction,
  QuickActionType,
} from './office/OfficeLifeSimulation';
import {
  OfficeLiveSnapshot,
  OfficeSceneManager,
} from './office/OfficeSceneManager';
import {
  LightingMood,
  NavigationMode,
  OFFICE_ZONES,
  ZoneId,
} from './office/types';

interface ChatTurn {
  sender: 'owner' | 'employee';
  text: string;
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<OfficeSceneManager | null>(null);
  const audioRef = useRef<AmbientAudioEngine | null>(null);

  const [activeZone, setActiveZone] = useState<ZoneId>('overview');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(
    null,
  );
  const [navMode, setNavMode] = useState<NavigationMode>('orbit');
  const [lightingMood, setLightingMood] = useState<LightingMood>('day');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.45);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [floorPlanOpen, setFloorPlanOpen] = useState(false);
  const [rosterOpen, setRosterOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);
  const [followOwner, setFollowOwner] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [radialMenu, setRadialMenu] = useState<{
    characterId: string;
    x: number;
    y: number;
  } | null>(null);
  const [quickToast, setQuickToast] = useState<string | null>(null);
  const quickToastTimerRef = useRef<number | null>(null);

  const [liveSnapshot, setLiveSnapshot] = useState<OfficeLiveSnapshot>({
    bubbles: [],
    statuses: {},
    feed: [],
    nearbyEmployeeId: null,
    ownerZoneId: 'director',
    ownerSeatedLabel: null,
    ownerSeatedActivityLabel: null,
    nearbySeatLabel: null,
    ownerAutoSit: true,
  });

  // Per-employee interactive conversation state (Siddik -> AI Employee)
  const [chatHistories, setChatHistories] = useState<Record<string, ChatTurn[]>>(
    {},
  );
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const currentZoneMeta = useMemo(
    () => OFFICE_ZONES.find((z) => z.id === activeZone) || OFFICE_ZONES[0],
    [activeZone],
  );

  const selectedCharacterMeta = useMemo(
    () =>
      selectedCharacterId
        ? AGENCY_CHARACTERS.find((c) => c.id === selectedCharacterId) || null
        : null,
    [selectedCharacterId],
  );

  const nearbyEmployeeMeta = useMemo(
    () =>
      liveSnapshot.nearbyEmployeeId
        ? AGENCY_CHARACTERS.find(
            (c) => c.id === liveSnapshot.nearbyEmployeeId,
          ) || null
        : null,
    [liveSnapshot.nearbyEmployeeId],
  );

  // Mount Three.js scene and AmbientAudioEngine once
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    const audio = new AmbientAudioEngine();
    audioRef.current = audio;

    const manager = new OfficeSceneManager(mount, {
      onZoneSelected: (zoneId) => {
        setRadialMenu(null);
        setSelectedCharacterId(null);
        setFollowOwner(false);
        setActiveZone(zoneId);
        audioRef.current?.setZone(zoneId);
      },
      onCharacterSelected: (characterId) => {
        setRadialMenu(null);
        const char = AGENCY_CHARACTERS.find((c) => c.id === characterId);
        setSelectedCharacterId(characterId);
        setFollowOwner(characterId === 'owner');
        setChatError(null);
        if (char) {
          setActiveZone(char.zoneId);
          audioRef.current?.setZone(char.zoneId);
        }
        setInfoOpen(true);
      },
      onCharacterContextMenu: (characterId, screenX, screenY) => {
        setRadialMenu({ characterId, x: screenX, y: screenY });
      },
      onDismissContextMenu: () => {
        setRadialMenu(null);
      },
      onWebglContextLost: (lost) => {
        setContextLost(lost);
      },
      onLiveUpdate: (snap) => {
        setLiveSnapshot(snap);
      },
    });
    sceneRef.current = manager;

    return () => {
      if (quickToastTimerRef.current) {
        window.clearTimeout(quickToastTimerRef.current);
      }
      manager.dispose();
      sceneRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      audioRef.current?.setEnabled(next, activeZone);
      return next;
    });
  }, [activeZone]);

  const handleChangeAudioVolume = useCallback(
    (vol: number) => {
      setAudioVolume(vol);
      audioRef.current?.setVolume(vol);
      if (!audioEnabled && vol > 0) {
        setAudioEnabled(true);
        audioRef.current?.setEnabled(true, activeZone);
      }
    },
    [audioEnabled, activeZone],
  );

  // Keyboard shortcuts: H = hide/show dock, M = mute/unmute ambient audio, Escape = close overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        ['INPUT', 'TEXTAREA'].includes(
          (document.activeElement?.tagName || '').toUpperCase(),
        )
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        handleToggleAudio();
      } else if (e.key === 'Escape') {
        setRadialMenu(null);
        setFloorPlanOpen(false);
        setRosterOpen(false);
        setActivityOpen(false);
        setInfoOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleToggleAudio]);

  const handleSelectZone = useCallback((zoneId: ZoneId) => {
    setSelectedCharacterId(null);
    setFollowOwner(false);
    setActiveZone(zoneId);
    sceneRef.current?.focusZone(zoneId);
    audioRef.current?.setZone(zoneId);
  }, []);

  const handleSelectCharacter = useCallback((characterId: string) => {
    const char = AGENCY_CHARACTERS.find((c) => c.id === characterId);
    setSelectedCharacterId(characterId);
    setFollowOwner(characterId === 'owner');
    setChatError(null);
    if (char) {
      setActiveZone(char.zoneId);
      audioRef.current?.setZone(char.zoneId);
    }
    sceneRef.current?.focusCharacter(characterId);
    setInfoOpen(true);
  }, []);

  const handleChangeNavMode = useCallback(
    (mode: NavigationMode) => {
      setNavMode(mode);
      if (mode === 'walk') {
        setFollowOwner(false);
      }
      sceneRef.current?.setNavigationMode(mode, activeZone);
    },
    [activeZone],
  );

  const handleChangeLighting = useCallback((mood: LightingMood) => {
    setLightingMood(mood);
    sceneRef.current?.setLightingMood(mood);
  }, []);

  const handleJoystickVector = useCallback((vx: number, vy: number) => {
    if (Math.hypot(vx, vy) > 0.05) {
      setNavMode('orbit');
      setFollowOwner(true);
    }
    sceneRef.current?.setOwnerJoystickVector(vx, vy);
  }, []);

  const handleToggleFollowOwner = useCallback(() => {
    setFollowOwner((prev) => {
      const next = !prev;
      if (next) {
        setNavMode('orbit');
      }
      sceneRef.current?.setFollowOwner(next);
      return next;
    });
  }, []);

  const handleInteractNearby = useCallback(() => {
    if (!nearbyEmployeeMeta) return;
    handleSelectCharacter(nearbyEmployeeMeta.id);
  }, [nearbyEmployeeMeta, handleSelectCharacter]);

  const handleToggleOwnerSit = useCallback(() => {
    sceneRef.current?.toggleOwnerSit();
  }, []);

  const handleToggleOwnerAutoSit = useCallback(() => {
    sceneRef.current?.setOwnerAutoSit(!liveSnapshot.ownerAutoSit);
  }, [liveSnapshot.ownerAutoSit]);

  const handleExecuteQuickAction = useCallback(
    (characterId: string, action: QuickActionType, label: string) => {
      const result = sceneRef.current?.executeQuickAction(characterId, action);
      setRadialMenu(null);
      if (!result) return;

      setChatHistories((prev) => ({
        ...prev,
        [characterId]: [
          ...(prev[characterId] || []),
          { sender: 'owner', text: result.ownerPrompt },
          { sender: 'employee', text: result.replyText },
        ],
      }));

      setQuickToast(`${result.nickname} · ${label}`);
      if (quickToastTimerRef.current) {
        window.clearTimeout(quickToastTimerRef.current);
      }
      quickToastTimerRef.current = window.setTimeout(() => {
        setQuickToast(null);
      }, 3000);
    },
    [],
  );

  const sendMessageToEmployee = useCallback(
    async (employeeId: string, textToSend: string) => {
      const clean = textToSend.trim();
      if (!clean || chatLoading) return;

      const prevHistory = chatHistories[employeeId] || [];
      const currentStatus =
        liveSnapshot.statuses[employeeId]?.statusText ||
        'Sedang fokus di pos kerja';

      setChatError(null);
      setChatInput('');
      setChatHistories((prev) => ({
        ...prev,
        [employeeId]: [...(prev[employeeId] || []), { sender: 'owner', text: clean }],
      }));
      setChatLoading(true);

      try {
        const res = await fetch('/api/employee-chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            characterId: employeeId,
            message: clean,
            currentActivity: currentStatus,
            history: prevHistory,
          }),
        });

        const data = (await res.json()) as {
          reply?: string;
          bubble?: string;
          action?: DispatchableAction;
          error?: string;
        };

        if (!res.ok || data.error) {
          throw new Error(
            data.error || 'Gagal mendapatkan respons dari karyawan AI.',
          );
        }

        const replyText =
          data.reply || 'Siap Pak Siddik, langsung kami kerjakan sesuai alur tim.';

        setChatHistories((prev) => ({
          ...prev,
          [employeeId]: [
            ...(prev[employeeId] || []),
            { sender: 'employee', text: replyText },
          ],
        }));

        sceneRef.current?.dispatchEmployeeAction(
          employeeId,
          data.action || 'stay',
          data.bubble || replyText.slice(0, 70),
        );
      } catch (err) {
        setChatError(
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat menghubungi karyawan AI.',
        );
      } finally {
        setChatLoading(false);
      }
    },
    [chatHistories, chatLoading, liveSnapshot.statuses],
  );

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCharacterMeta || selectedCharacterMeta.id === 'owner') return;
    void sendMessageToEmployee(selectedCharacterMeta.id, chatInput);
  };

  const selectedStatus = selectedCharacterMeta
    ? liveSnapshot.statuses[selectedCharacterMeta.id]
    : undefined;
  const selectedHistory = selectedCharacterMeta
    ? chatHistories[selectedCharacterMeta.id] || []
    : [];
  const radialCharacterMeta = useMemo(
    () =>
      radialMenu
        ? AGENCY_CHARACTERS.find((c) => c.id === radialMenu.characterId) || null
        : null,
    [radialMenu],
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b111c] select-none">
      {/* Isolated WebGL Canvas Mount */}
      <div
        ref={canvasMountRef}
        className="w-full h-full"
        aria-label="Kanvas 3D Kantor Virtual NSTD MEDIA SOLUSTION"
      />

      {/* Lightweight Screen-Projected 3D Speech Bubbles (Non-blocking) */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {liveSnapshot.bubbles.map((b) => (
          <div
            key={b.characterId}
            className="absolute max-w-[230px] -translate-x-1/2 -translate-y-full bg-[#111722]/94 border border-slate-700/90 rounded-xl px-2.5 py-1.5 shadow-xl"
            style={{
              left: `${b.screenX}px`,
              top: `${b.screenY}px`,
            }}
          >
            <p className="text-[10px] font-semibold text-amber-400 leading-none">
              {b.nickname}
            </p>
            <p className="text-[11px] text-slate-100 leading-snug mt-1">
              {b.text}
            </p>
          </div>
        ))}
      </div>

      {/* Subtle Quick Action Confirmation Banner */}
      {quickToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-[#111722]/94 border border-amber-500/45 rounded-xl px-4 py-2 shadow-xl">
          <p className="text-xs font-medium text-amber-300 whitespace-nowrap">
            {quickToast}
          </p>
        </div>
      )}

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b111c] p-6 text-center">
          <div className="max-w-md bg-[#111722] border border-slate-700 rounded-xl p-6">
            <BrandLogo />
            <p className="mt-4 text-sm text-slate-300">
              Sesi grafis 3D terhenti sementara. Silakan muat ulang halaman untuk
              melanjutkan tur kantor virtual.
            </p>
          </div>
        </div>
      )}

      {/* Top-Left Minimal Brand & Current Zone / Character Header */}
      <header className="fixed top-4 left-4 z-20 flex flex-col gap-2 max-w-[min(450px,92vw)] pointer-events-none">
        <div className="pointer-events-auto flex items-center justify-between gap-3 bg-[#111722]/94 border border-slate-700/80 rounded-xl px-4 py-2.5 shadow-xl">
          <BrandLogo />
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectCharacter('owner')}
              title="Fokus ke Siddik (Owner berjas formal)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCharacterId === 'owner'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'bg-slate-800/90 text-amber-300 hover:bg-slate-700'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Siddik</span>
            </button>
            <button
              type="button"
              onClick={() => setInfoOpen((prev) => !prev)}
              aria-label="Detail ruangan atau karakter aktif"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                infoOpen
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>
                {selectedCharacterMeta
                  ? selectedCharacterMeta.shortRole
                  : currentZoneMeta.shortLabel}
              </span>
            </button>
          </div>
        </div>

        {/* Walk-Mode Helper Strip */}
        {navMode === 'walk' && (
          <div className="pointer-events-auto bg-[#111722]/94 border border-amber-500/40 rounded-lg px-3.5 py-2 text-xs text-slate-200 shadow-lg">
            Mode Jalan Virtual aktif · Gunakan{' '}
            <span className="font-mono-num text-amber-300 font-semibold">
              W A S D
            </span>{' '}
            untuk berjalan &amp; seret layar untuk melihat sekitar
          </div>
        )}

        {/* Expandable Active Character OR Zone Detail Drawer */}
        {infoOpen && (
          <div className="pointer-events-auto bg-[#111722]/96 border border-slate-700/80 rounded-xl p-4 shadow-2xl text-slate-200 max-h-[70vh] overflow-y-auto">
            {selectedCharacterMeta ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="font-display text-sm font-semibold text-white">
                      {selectedCharacterMeta.name}
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {selectedCharacterMeta.role} ·{' '}
                      {selectedCharacterMeta.divisionLabel}
                    </p>
                    <p className="text-[11px] text-amber-300 mt-1">
                      {selectedCharacterMeta.outfitLabel}
                      {selectedCharacterMeta.reportsTo
                        ? ` · Lapor ke: ${selectedCharacterMeta.reportsTo}`
                        : ' · Pimpinan Tertinggi'}
                    </p>
                    {selectedStatus && (
                      <p className="text-[11px] text-emerald-300 mt-1">
                        Aktivitas saat ini: {selectedStatus.statusText}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(false)}
                    aria-label="Tutup info"
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {selectedCharacterMeta.responsibilities.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-amber-400 mt-0.5" aria-hidden="true">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {/* Interactive Conversation Box (for AI Employees, Siddik as Owner) */}
                {selectedCharacterMeta.id !== 'owner' && (
                  <div className="mt-3.5 pt-3 border-t border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">
                        Koordinasi Pak Siddik → {selectedCharacterMeta.nickname}
                      </span>
                    </div>

                    {selectedHistory.length > 0 && (
                      <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 bg-[#0b1018] rounded-lg p-2 border border-slate-800">
                        {selectedHistory.map((turn, idx) => (
                          <div
                            key={`${turn.sender}-${idx}`}
                            className={`text-xs leading-relaxed ${
                              turn.sender === 'owner'
                                ? 'text-amber-300'
                                : 'text-slate-200'
                            }`}
                          >
                            <span className="font-semibold">
                              {turn.sender === 'owner'
                                ? 'Siddik: '
                                : `${selectedCharacterMeta.nickname}: `}
                            </span>
                            <span>{turn.text}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {chatError && (
                      <p className="text-[11px] text-rose-300 bg-rose-950/50 border border-rose-800/70 rounded-lg px-2.5 py-1.5">
                        {chatError}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={chatLoading}
                        onClick={() =>
                          void sendMessageToEmployee(
                            selectedCharacterMeta.id,
                            'Halo, gimana progres kerjaan hari ini?',
                          )
                        }
                        className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Tanya Progres
                      </button>
                      <button
                        type="button"
                        disabled={chatLoading}
                        onClick={() =>
                          void sendMessageToEmployee(
                            selectedCharacterMeta.id,
                            'Tolong antar berkas atau laporan terbarunya ke mejaku ya.',
                          )
                        }
                        className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Minta Antar Berkas
                      </button>
                      <button
                        type="button"
                        disabled={chatLoading}
                        onClick={() =>
                          void sendMessageToEmployee(
                            selectedCharacterMeta.id,
                            'Jangan lupa istirahat ngopi atau sholat kalau sudah masuk waktunya ya.',
                          )
                        }
                        className="px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Ingatkan Jeda
                      </button>
                    </div>

                    <form onSubmit={handleChatSubmit} className="flex gap-1.5">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder={`Ngobrol atau beri arahan ke ${selectedCharacterMeta.nickname}...`}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0b1018] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                      />
                      <button
                        type="submit"
                        disabled={chatLoading || !chatInput.trim()}
                        aria-label="Kirim pesan"
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {chatLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Send className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </form>
                  </div>
                )}

                <div className="mt-3.5 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setRosterOpen(true)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Lihat Semua 10 Karakter</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectZone(selectedCharacterMeta.zoneId)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Lihat Ruangan
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h1 className="font-display text-sm font-semibold text-white">
                      {currentZoneMeta.label}
                    </h1>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {currentZoneMeta.subtitle} · {currentZoneMeta.areaSqm} ·{' '}
                      {currentZoneMeta.capacity}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(false)}
                    aria-label="Tutup info"
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {currentZoneMeta.description}
                </p>

                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {currentZoneMeta.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-amber-400 mt-0.5" aria-hidden="true">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3.5 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelectZone('gate')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Fokus Logo Gerbang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectZone('reception')}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Fokus Logo Resepsionis
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </header>

      {/* Bottom-Left Tactile Virtual Joystick for Owner (Siddik) */}
      <OwnerJoystick
        dockCollapsed={dockCollapsed}
        followOwner={followOwner}
        nearbyEmployeeName={nearbyEmployeeMeta?.nickname || null}
        ownerSeatedLabel={liveSnapshot.ownerSeatedLabel}
        ownerSeatedActivityLabel={liveSnapshot.ownerSeatedActivityLabel}
        nearbySeatLabel={liveSnapshot.nearbySeatLabel}
        ownerAutoSit={liveSnapshot.ownerAutoSit}
        onVectorChange={handleJoystickVector}
        onToggleFollow={handleToggleFollowOwner}
        onInteractNearby={handleInteractNearby}
        onToggleSit={handleToggleOwnerSit}
        onToggleAutoSit={handleToggleOwnerAutoSit}
      />

      {/* Unified Collapsible Bottom Dock */}
      <ControlDock
        activeZone={activeZone}
        navMode={navMode}
        lightingMood={lightingMood}
        audioEnabled={audioEnabled}
        audioVolume={audioVolume}
        collapsed={dockCollapsed}
        onSelectZone={handleSelectZone}
        onChangeNavMode={handleChangeNavMode}
        onChangeLighting={handleChangeLighting}
        onToggleAudio={handleToggleAudio}
        onChangeAudioVolume={handleChangeAudioVolume}
        onToggleCollapse={() => setDockCollapsed((prev) => !prev)}
        onOpenFloorPlan={() => setFloorPlanOpen(true)}
        onOpenRoster={() => setRosterOpen(true)}
        onOpenActivity={() => setActivityOpen(true)}
      />

      {/* Interactive 2D Architectural Floor Plan Modal */}
      <FloorPlanModal
        open={floorPlanOpen}
        activeZone={activeZone}
        onClose={() => setFloorPlanOpen(false)}
        onSelectZone={handleSelectZone}
      />

      {/* Interactive Org Hierarchy & 3D Character Roster Modal */}
      <OrgRosterModal
        open={rosterOpen}
        selectedCharacterId={selectedCharacterId}
        liveStatuses={liveSnapshot.statuses}
        onClose={() => setRosterOpen(false)}
        onSelectCharacter={handleSelectCharacter}
      />

      {/* Live Daily Office Activity Feed Modal */}
      <OfficeActivityModal
        open={activityOpen}
        feed={liveSnapshot.feed}
        onClose={() => setActivityOpen(false)}
        onSelectCharacter={handleSelectCharacter}
      />

      {/* Right-Click Quick Actions Radial Menu */}
      {radialMenu && radialCharacterMeta && (
        <QuickActionsRadialMenu
          character={radialCharacterMeta}
          x={radialMenu.x}
          y={radialMenu.y}
          currentStatus={
            liveSnapshot.statuses[radialCharacterMeta.id]?.statusText
          }
          onSelectAction={handleExecuteQuickAction}
          onClose={() => setRadialMenu(null)}
        />
      )}
    </div>
  );
}
