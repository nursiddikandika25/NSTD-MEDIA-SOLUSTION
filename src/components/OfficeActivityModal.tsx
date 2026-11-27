import React from 'react';
import {
  Activity,
  Coffee,
  FileText,
  MessageCircle,
  Sparkles,
  UserCheck,
  Utensils,
  X,
} from 'lucide-react';
import {
  ActivityFeedItem,
  EmployeeActivityKind,
} from '../office/OfficeLifeSimulation';

interface OfficeActivityModalProps {
  open: boolean;
  feed: ActivityFeedItem[];
  onClose: () => void;
  onSelectCharacter: (characterId: string) => void;
}

const KIND_ICON: Record<EmployeeActivityKind, React.ReactNode> = {
  working: <UserCheck className="w-3.5 h-3.5 text-sky-400" />,
  delivering: <FileText className="w-3.5 h-3.5 text-amber-400" />,
  coffee: <Coffee className="w-3.5 h-3.5 text-amber-300" />,
  prayer: <Sparkles className="w-3.5 h-3.5 text-emerald-400" />,
  toilet: <Activity className="w-3.5 h-3.5 text-slate-400" />,
  lunch: <Utensils className="w-3.5 h-3.5 text-orange-400" />,
  chatting: <MessageCircle className="w-3.5 h-3.5 text-violet-400" />,
};

export const OfficeActivityModal: React.FC<OfficeActivityModalProps> = ({
  open,
  feed,
  onClose,
  onSelectCharacter,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Aktivitas Harian Karyawan NSTD MEDIA SOLUSTION"
    >
      <div className="w-full max-w-2xl max-h-[82vh] flex flex-col bg-[#111722] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Aktivitas Harian Tim &amp; Interaksi Kantor
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pantau pengantaran berkas, koordinasi antar divisi, waktu ngopi,
                istirahat, dan sholat karyawan AI
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup log aktivitas"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5 bg-[#0b1018]">
          {feed.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-6">
              Belum ada aktivitas tercatat.
            </p>
          ) : (
            feed.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectCharacter(item.characterId);
                  onClose();
                }}
                className="w-full text-left p-3 rounded-xl bg-[#111722] border border-slate-800 hover:border-slate-600 hover:bg-slate-800/60 transition-colors cursor-pointer flex items-start gap-3"
              >
                <div className="mt-0.5 p-2 rounded-lg bg-slate-900 border border-slate-800 shrink-0">
                  {KIND_ICON[item.kind]}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-semibold text-white truncate">
                      {item.characterName}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-500 shrink-0">
                      {item.timeLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    &ldquo;{item.message}&rdquo;
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
