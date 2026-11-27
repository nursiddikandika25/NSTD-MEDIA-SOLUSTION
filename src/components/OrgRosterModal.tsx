import React from 'react';
import { ArrowRight, Eye, Users, X } from 'lucide-react';
import { AGENCY_CHARACTERS, CharacterProfile, DivisionId } from '../office/characters';
import { EmployeeStatusSnapshot } from '../office/OfficeLifeSimulation';

interface OrgRosterModalProps {
  open: boolean;
  selectedCharacterId: string | null;
  liveStatuses?: Record<string, EmployeeStatusSnapshot>;
  onClose: () => void;
  onSelectCharacter: (characterId: string) => void;
}

const DIVISION_SECTIONS: {
  id: DivisionId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'leadership',
    title: 'A. Pimpinan & Koordinasi',
    subtitle: 'Alur satu pintu: Owner menentukan arah & approval akhir → AI CEO mengatur eksekusi lintas divisi',
  },
  {
    id: 'creative',
    title: 'B. Divisi Kreatif & Produksi Visual (Core Production)',
    subtitle: 'Fokus pada kecepatan produksi konten, konsistensi visual, video iklan, foto produk, & desain grafis',
  },
  {
    id: 'growth',
    title: 'C. Divisi Klien, Pertumbuhan & Operasional (Growth & Delivery)',
    subtitle: 'Menjaga arus order, standar quality control (QC), ketepatan deadline, & analisis performa konten',
  },
];

export const OrgRosterModal: React.FC<OrgRosterModalProps> = ({
  open,
  selectedCharacterId,
  liveStatuses,
  onClose,
  onSelectCharacter,
}) => {
  if (!open) return null;

  const pickCharacter = (char: CharacterProfile) => {
    onSelectCharacter(char.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Struktur Organisasi & Karakter 3D NSTD MEDIA SOLUSTION"
    >
      <div className="w-full max-w-5xl max-h-[86vh] flex flex-col bg-[#111722] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                Struktur Organisasi &amp; Karakter 3D — NSTD MEDIA SOLUSTION
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Klik karakter mana saja untuk memfokuskan kamera langsung ke model 3D mereka di kantor
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struktur tim"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* One-Door Command Flow Strip */}
        <div className="px-5 py-2.5 bg-[#0b1018] border-b border-slate-800 flex flex-wrap items-center gap-2 text-xs text-slate-300 shrink-0">
          <span className="font-semibold text-amber-400">Alur Satu Pintu:</span>
          <span className="text-white font-medium">Siddik (Owner · Jas)</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-sky-300 font-medium">AI CEO (Mas Raka)</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-violet-300 font-medium">Kepala Divisi</span>
          <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-emerald-300 font-medium">Spesialis / Karyawan AI</span>
        </div>

        {/* Scrollable Divisions Grid */}
        <div className="p-5 overflow-y-auto space-y-6 bg-[#0b1018]">
          {DIVISION_SECTIONS.map((section) => {
            const members = AGENCY_CHARACTERS.filter(
              (c) => c.division === section.id,
            );
            return (
              <section key={section.id}>
                <div className="mb-3">
                  <h3 className="font-display text-sm font-semibold text-white">
                    {section.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {section.subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {members.map((char) => {
                    const isSelected = selectedCharacterId === char.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => pickCharacter(char)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                          isSelected
                            ? 'bg-slate-800/90 border-amber-400'
                            : 'bg-[#111722] border-slate-800 hover:border-slate-600 hover:bg-slate-800/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-white">
                              {char.name}
                            </span>
                            <Eye
                              className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {char.role}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">
                            {char.outfitLabel}
                            {char.reportsTo ? ` · Lapor ke ${char.reportsTo}` : ' · Pimpinan Tertinggi'}
                          </p>
                          {char.id !== 'owner' && liveStatuses?.[char.id] && (
                            <p className="text-[11px] text-amber-300 mt-1">
                              Aktivitas: {liveStatuses[char.id].statusText}
                            </p>
                          )}
                        </div>

                        <ul className="space-y-1 text-xs text-slate-300 border-t border-slate-800/80 pt-2">
                          {char.responsibilities.slice(0, 2).map((item) => (
                            <li key={item} className="flex items-start gap-1.5">
                              <span
                                className="text-amber-400 mt-0.5"
                                aria-hidden="true"
                              >
                                •
                              </span>
                              <span className="line-clamp-2">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
