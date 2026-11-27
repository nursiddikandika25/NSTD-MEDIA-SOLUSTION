import React from 'react';
import { X } from 'lucide-react';
import { ZoneId } from '../office/types';

interface FloorPlanModalProps {
  open: boolean;
  activeZone: ZoneId;
  onClose: () => void;
  onSelectZone: (zone: ZoneId) => void;
}

export const FloorPlanModal: React.FC<FloorPlanModalProps> = ({
  open,
  activeZone,
  onClose,
  onSelectZone,
}) => {
  if (!open) return null;

  const pick = (id: ZoneId) => {
    onSelectZone(id);
    onClose();
  };

  const roomClass = (id: ZoneId) =>
    activeZone === id
      ? 'fill-amber-500/25 stroke-amber-400 stroke-[2.5]'
      : 'fill-slate-800/75 stroke-slate-600 stroke-[1.5] hover:fill-slate-700/80 hover:stroke-amber-400/70 transition-colors cursor-pointer';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Denah Tata Ruang NSTD MEDIA SOLUSTION"
    >
      <div className="w-full max-w-5xl bg-[#111722] border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Denah Tata Ruang Lengkap — NSTD MEDIA SOLUSTION
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Klik ruangan atau fasilitas mana saja untuk langsung memfokuskan kamera 3D
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup denah"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 bg-[#0b1018]">
          <svg
            viewBox="0 0 980 560"
            className="w-full h-auto max-h-[70vh] mx-auto select-none"
          >
            {/* Campus Perimeter */}
            <rect
              x="10"
              y="10"
              width="960"
              height="540"
              rx="10"
              fill="#0f1520"
              stroke="#1e293b"
              strokeWidth="1.5"
            />

            {/* ================= REAR & MID WINGS (Z = -13.5 to +0.4) ================= */}
            {/* Studio Shooting & Produksi Video Content (Far West + Inner West: X = -19.5..-5.5) */}
            <g onClick={() => pick('studio')} className="cursor-pointer">
              <rect
                x="30"
                y="28"
                width="290"
                height="240"
                rx="4"
                className={roomClass('studio')}
              />
              {/* Green screen corner indicator */}
              <rect
                x="38"
                y="36"
                width="74"
                height="56"
                rx="3"
                fill="#16a34a"
                fillOpacity="0.28"
                stroke="#22c55e"
                strokeWidth="1"
              />
              <text
                x="75"
                y="68"
                textAnchor="middle"
                className="fill-emerald-300 text-[9px] font-semibold"
              >
                Green Screen
              </text>
              <text
                x="175"
                y="142"
                textAnchor="middle"
                className="fill-white text-sm font-semibold"
              >
                Studio Shooting Video
              </text>
              <text
                x="175"
                y="162"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                Cyclorama · Truss · Dolly · Control Room
              </text>
            </g>

            {/* Studio Podcast & Audio (Rear Center-Left) */}
            <g onClick={() => pick('podcast')} className="cursor-pointer">
              <rect
                x="325"
                y="28"
                width="135"
                height="84"
                rx="4"
                className={roomClass('podcast')}
              />
              <text
                x="392"
                y="66"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Studio Podcast
              </text>
              <text
                x="392"
                y="84"
                textAnchor="middle"
                className="fill-rose-300 text-[9px]"
              >
                ON AIR · 4 Mic
              </text>
            </g>

            {/* Ruang Santai & Hiburan (Rear Center-Right) */}
            <g onClick={() => pick('lounge')} className="cursor-pointer">
              <rect
                x="465"
                y="28"
                width="135"
                height="84"
                rx="4"
                className={roomClass('lounge')}
              />
              <text
                x="532"
                y="66"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Ruang Santai
              </text>
              <text
                x="532"
                y="84"
                textAnchor="middle"
                className="fill-slate-400 text-[9px]"
              >
                Biliar · TV · Sofa
              </text>
            </g>

            {/* Open Workspace (Center) */}
            <g onClick={() => pick('workspace')} className="cursor-pointer">
              <rect
                x="325"
                y="117"
                width="275"
                height="151"
                rx="4"
                className={roomClass('workspace')}
              />
              <text
                x="462"
                y="188"
                textAnchor="middle"
                className="fill-white text-sm font-semibold"
              >
                Ruang Kerja Terbuka
              </text>
              <text
                x="462"
                y="208"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                8 Workstation Dual-Monitor · Scrum
              </text>
            </g>

            {/* Director's Suite (East Mid-Rear) */}
            <g onClick={() => pick('director')} className="cursor-pointer">
              <rect
                x="605"
                y="28"
                width="175"
                height="240"
                rx="4"
                className={roomClass('director')}
              />
              <text
                x="692"
                y="144"
                textAnchor="middle"
                className="fill-white text-sm font-semibold"
              >
                Ruang Direktur
              </text>
              <text
                x="692"
                y="164"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                Eksekutif · Tamu · Arsip
              </text>
            </g>

            {/* Ruang Training & Workshop (Far East Rear) */}
            <g onClick={() => pick('lounge')} className="cursor-pointer">
              <rect
                x="785"
                y="28"
                width="165"
                height="118"
                rx="4"
                className={roomClass('lounge')}
              />
              <text
                x="867"
                y="82"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Ruang Training
              </text>
              <text
                x="867"
                y="100"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                Workshop & Kelas Tim
              </text>
            </g>

            {/* Ruang Wellness / Kesehatan & Loker (Far East Mid) */}
            <g onClick={() => pick('lounge')} className="cursor-pointer">
              <rect
                x="785"
                y="150"
                width="165"
                height="118"
                rx="4"
                className={roomClass('lounge')}
              />
              <text
                x="867"
                y="204"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Wellness & Loker
              </text>
              <text
                x="867"
                y="222"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                Ruang Kesehatan · Loker
              </text>
            </g>

            {/* ================= FRONT OFFICE WINGS (Z = +0.5 to +6.5) ================= */}
            {/* Talent Wardrobe & Makeup (Far West Front) */}
            <g onClick={() => pick('studio')} className="cursor-pointer">
              <rect
                x="30"
                y="274"
                width="125"
                height="118"
                rx="4"
                className={roomClass('studio')}
              />
              <text
                x="92"
                y="328"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Rias & Wardrobe
              </text>
              <text
                x="92"
                y="346"
                textAnchor="middle"
                className="fill-slate-400 text-[9px]"
              >
                Prep Talent Shooting
              </text>
            </g>

            {/* Meeting Room (West Front) */}
            <g onClick={() => pick('meeting')} className="cursor-pointer">
              <rect
                x="160"
                y="274"
                width="160"
                height="118"
                rx="4"
                className={roomClass('meeting')}
              />
              <text
                x="240"
                y="328"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Ruang Rapat
              </text>
              <text
                x="240"
                y="346"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                8 Kursi · Layar 4K
              </text>
            </g>

            {/* Lobby & Reception (Center Front) */}
            <g onClick={() => pick('reception')} className="cursor-pointer">
              <rect
                x="325"
                y="274"
                width="275"
                height="118"
                rx="4"
                className={roomClass('reception')}
              />
              <rect
                x="375"
                y="282"
                width="175"
                height="9"
                rx="2"
                fill="#F59E0B"
              />
              <text
                x="462"
                y="306"
                textAnchor="middle"
                className="fill-amber-300 text-[9px] font-semibold"
              >
                LOGO DINDING: NSTD MEDIA SOLUSTION
              </text>
              <rect
                x="400"
                y="316"
                width="125"
                height="20"
                rx="3"
                fill="#e2e8f0"
                fillOpacity="0.22"
                stroke="#f8fafc"
                strokeWidth="1"
              />
              <text
                x="462"
                y="358"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Lobi & Meja Resepsionis
              </text>
              <text
                x="462"
                y="375"
                textAnchor="middle"
                className="fill-slate-400 text-[10px]"
              >
                Sofa Lounge · Kiosk Digital
              </text>
            </g>

            {/* Coffee Shop (East Front) */}
            <g onClick={() => pick('coffeeshop')} className="cursor-pointer">
              <rect
                x="605"
                y="274"
                width="175"
                height="118"
                rx="4"
                className={roomClass('coffeeshop')}
              />
              <text
                x="692"
                y="326"
                textAnchor="middle"
                className="fill-white text-xs font-semibold"
              >
                Coffee Shop Karyawan
              </text>
              <text
                x="692"
                y="346"
                textAnchor="middle"
                className="fill-amber-300 text-[10px]"
              >
                Bar Espresso · Booth · Bistro
              </text>
            </g>

            {/* Area Mushola & Wudhu (Far East Front) */}
            <g onClick={() => pick('mushola')} className="cursor-pointer">
              <rect
                x="785"
                y="274"
                width="165"
                height="118"
                rx="4"
                className={roomClass('mushola')}
              />
              <rect
                x="791"
                y="280"
                width="36"
                height="106"
                rx="2"
                fill="#94a3b8"
                fillOpacity="0.2"
              />
              <text
                x="809"
                y="336"
                textAnchor="middle"
                transform="rotate(-90 809 336)"
                className="fill-sky-200 text-[9px] font-medium"
              >
                Wudhu
              </text>
              <text
                x="886"
                y="326"
                textAnchor="middle"
                className="fill-emerald-300 text-xs font-semibold"
              >
                Area Mushola
              </text>
              <text
                x="886"
                y="346"
                textAnchor="middle"
                className="fill-slate-400 text-[9px]"
              >
                Sajadah · Mihrab
              </text>
            </g>

            {/* MAIN GLASS ENTRANCE DOORS */}
            <rect x="420" y="388" width="84" height="8" rx="2" fill="#38BDF8" />
            <text
              x="462"
              y="412"
              textAnchor="middle"
              className="fill-sky-300 text-[10px] font-medium"
            >
              Pintu Kaca Utama Office (Berlogo NSTD)
            </text>

            {/* FRONT EXTERIOR PLAZA & MAIN GATE */}
            <g onClick={() => pick('gate')} className="cursor-pointer">
              <rect
                x="30"
                y="422"
                width="920"
                height="105"
                rx="4"
                className={roomClass('gate')}
              />
              <rect
                x="347"
                y="474"
                width="230"
                height="24"
                rx="3"
                fill="#1e293b"
                stroke="#F59E0B"
                strokeWidth="2"
              />
              <text
                x="462"
                y="490"
                textAnchor="middle"
                className="fill-amber-300 text-[11px] font-bold"
              >
                GERBANG: NSTD MEDIA SOLUSTION
              </text>
              <text
                x="462"
                y="452"
                textAnchor="middle"
                className="fill-white text-xs font-medium"
              >
                Plaza Depan &amp; Gerbang Pintu Utama Office
              </text>
              <rect x="275" y="477" width="18" height="18" rx="2" fill="#F59E0B" />
              <text
                x="265"
                y="490"
                textAnchor="end"
                className="fill-slate-400 text-[10px]"
              >
                Pylon Logo
              </text>
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
};
