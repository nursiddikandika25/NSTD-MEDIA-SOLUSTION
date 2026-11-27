import { ZoneId } from './types';

export type SeatedActivity = 'typing' | 'meeting' | 'coffee' | 'podcast' | 'relax';

export type SeatCategory =
  | 'director'
  | 'desk'
  | 'meeting'
  | 'coffee'
  | 'podcast'
  | 'lounge'
  | 'training'
  | 'scrum';

export interface OfficeSeat {
  id: string;
  label: string;
  zoneId: ZoneId;
  category: SeatCategory;
  activity: SeatedActivity;
  activityLabel: string;
  position: [number, number]; // [x, z] exact chair center
  rotationY: number; // facing direction when seated
  approach: [number, number]; // [x, z] obstacle-free standing spot next to chair
  seatOffsetY: number; // 0 for standard chairs (~0.44m), 0.23 for high bar stools (~0.68m)
}

/**
 * Complete registry of all interactive chairs, bar stools, and sofas across NSTD MEDIA SOLUSTION.
 * Exact coordinates match reception.ts & rooms.ts furniture builders and clear collision.ts bounds.
 */
export const OFFICE_SEATS: OfficeSeat[] = [
  // =========================================================
  // 1. RUANG DIREKTUR (OWNER EXECUTIVE SUITE)
  // =========================================================
  {
    id: 'director_exec',
    label: 'Meja Direktur Utama',
    zoneId: 'director',
    category: 'director',
    activity: 'typing',
    activityLabel: 'Sedang bekerja & meninjau target di Meja Direktur',
    position: [10.25, -6.65],
    rotationY: 0,
    approach: [8.68, -6.65],
    seatOffsetY: 0,
  },
  {
    id: 'director_guest_w',
    label: 'Kursi Tamu Direktur 1',
    zoneId: 'director',
    category: 'director',
    activity: 'meeting',
    activityLabel: 'Sedang diskusi & meeting di Ruang Direktur',
    position: [9.65, -4.65],
    rotationY: Math.PI,
    approach: [9.65, -3.95],
    seatOffsetY: 0,
  },
  {
    id: 'director_guest_e',
    label: 'Kursi Tamu Direktur 2',
    zoneId: 'director',
    category: 'director',
    activity: 'meeting',
    activityLabel: 'Sedang diskusi & meeting di Ruang Direktur',
    position: [10.85, -4.65],
    rotationY: Math.PI,
    approach: [10.85, -3.95],
    seatOffsetY: 0,
  },

  // =========================================================
  // 2. OPEN WORKSPACE (8 WORKSTATION DESKS + 3 SCRUM STOOLS)
  // =========================================================
  // South-row workstation chairs (employee home stations)
  {
    id: 'work_w_s1',
    label: 'Meja Kerja Strategi Sosial',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja menyusun strategi konten di meja kerja',
    position: [-2.92, -2.34],
    rotationY: Math.PI,
    approach: [-2.92, -1.46],
    seatOffsetY: 0,
  },
  {
    id: 'work_w_s2',
    label: 'Meja Kerja Desain Grafis',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja mendesain aset visual di meja kerja',
    position: [-1.28, -2.34],
    rotationY: Math.PI,
    approach: [-1.28, -1.46],
    seatOffsetY: 0,
  },
  {
    id: 'work_e_s1',
    label: 'Meja Kerja Operasional & QC',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang memeriksa jadwal & QC file di meja kerja',
    position: [2.28, -2.34],
    rotationY: Math.PI,
    approach: [2.28, -1.46],
    seatOffsetY: 0,
  },
  {
    id: 'work_e_s2',
    label: 'Meja Kerja Growth Analyst',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang menganalisis metrik performa di meja kerja',
    position: [3.92, -2.34],
    rotationY: Math.PI,
    approach: [3.92, -1.46],
    seatOffsetY: 0,
  },
  // North-row workstation chairs (available for Owner inspection, Creative Dir, or staff)
  {
    id: 'work_w_n1',
    label: 'Meja Kerja Kreatif Utara 1',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja & cek progres di meja kerja',
    position: [-2.92, -4.66],
    rotationY: 0,
    approach: [-2.92, -5.48],
    seatOffsetY: 0,
  },
  {
    id: 'work_w_n2',
    label: 'Meja Kerja Kreatif Utara 2',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja & cek progres di meja kerja',
    position: [-1.28, -4.66],
    rotationY: 0,
    approach: [-1.28, -5.48],
    seatOffsetY: 0,
  },
  {
    id: 'work_e_n1',
    label: 'Meja Kerja Growth Utara 1',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja & cek laporan di meja kerja',
    position: [2.28, -4.66],
    rotationY: 0,
    approach: [2.28, -5.48],
    seatOffsetY: 0,
  },
  {
    id: 'work_e_n2',
    label: 'Meja Kerja Growth Utara 2',
    zoneId: 'workspace',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang bekerja & cek laporan di meja kerja',
    position: [3.92, -4.66],
    rotationY: 0,
    approach: [3.92, -5.48],
    seatOffsetY: 0,
  },
  // Collab / Scrum high stools
  {
    id: 'scrum_w',
    label: 'Meja Kolaborasi Scrum 1',
    zoneId: 'workspace',
    category: 'scrum',
    activity: 'meeting',
    activityLabel: 'Sedang brainstorming di meja kolaborasi Scrum',
    position: [-0.3, -6.44],
    rotationY: Math.PI,
    approach: [-0.3, -5.78],
    seatOffsetY: 0.2,
  },
  {
    id: 'scrum_c',
    label: 'Meja Kolaborasi Scrum 2',
    zoneId: 'workspace',
    category: 'scrum',
    activity: 'meeting',
    activityLabel: 'Sedang brainstorming di meja kolaborasi Scrum',
    position: [0.5, -6.44],
    rotationY: Math.PI,
    approach: [0.5, -5.78],
    seatOffsetY: 0.2,
  },
  {
    id: 'scrum_e',
    label: 'Meja Kolaborasi Scrum 3',
    zoneId: 'workspace',
    category: 'scrum',
    activity: 'meeting',
    activityLabel: 'Sedang brainstorming di meja kolaborasi Scrum',
    position: [1.3, -6.44],
    rotationY: Math.PI,
    approach: [1.3, -5.78],
    seatOffsetY: 0.2,
  },

  // =========================================================
  // 3. RUANG RAPAT UTAMA (EXECUTIVE BOARDROOM)
  // =========================================================
  {
    id: 'meet_head_east',
    label: 'Kursi Pimpinan Ruang Rapat',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang memimpin meeting di Ruang Rapat Utama',
    position: [-7.25, 3.4],
    rotationY: -Math.PI / 2,
    approach: [-6.55, 3.4],
    seatOffsetY: 0,
  },
  {
    id: 'meet_head_west',
    label: 'Kursi Utama Presentasi Rapat',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang mengikuti meeting di Ruang Rapat Utama',
    position: [-11.75, 3.4],
    rotationY: Math.PI / 2,
    approach: [-12.42, 3.4],
    seatOffsetY: 0,
  },
  {
    id: 'meet_n1',
    label: 'Kursi Meeting Utara 1',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-10.65, 2.42],
    rotationY: 0,
    approach: [-10.65, 1.78],
    seatOffsetY: 0,
  },
  {
    id: 'meet_n2',
    label: 'Kursi Meeting Utara 2',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-9.5, 2.42],
    rotationY: 0,
    approach: [-9.5, 1.78],
    seatOffsetY: 0,
  },
  {
    id: 'meet_n3',
    label: 'Kursi Meeting Utara 3',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-8.35, 2.42],
    rotationY: 0,
    approach: [-8.35, 1.78],
    seatOffsetY: 0,
  },
  {
    id: 'meet_s1',
    label: 'Kursi Meeting Selatan 1',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-10.65, 4.38],
    rotationY: Math.PI,
    approach: [-10.65, 5.05],
    seatOffsetY: 0,
  },
  {
    id: 'meet_s2',
    label: 'Kursi Meeting Selatan 2',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-9.5, 4.38],
    rotationY: Math.PI,
    approach: [-9.5, 5.05],
    seatOffsetY: 0,
  },
  {
    id: 'meet_s3',
    label: 'Kursi Meeting Selatan 3',
    zoneId: 'meeting',
    category: 'meeting',
    activity: 'meeting',
    activityLabel: 'Sedang rapat tim di Ruang Rapat Utama',
    position: [-8.35, 4.38],
    rotationY: Math.PI,
    approach: [-8.35, 5.05],
    seatOffsetY: 0,
  },

  // =========================================================
  // 4. COFFEE SHOP "NSTD BREW & CHILL"
  // =========================================================
  {
    id: 'coffee_bar_1',
    label: 'Bangku Espresso Bar 1',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi santai di Espresso Bar',
    position: [7.85, 2.38],
    rotationY: Math.PI,
    approach: [7.85, 3.05],
    seatOffsetY: 0.24,
  },
  {
    id: 'coffee_bar_2',
    label: 'Bangku Espresso Bar 2',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi santai di Espresso Bar',
    position: [8.7, 2.38],
    rotationY: Math.PI,
    approach: [8.7, 3.05],
    seatOffsetY: 0.24,
  },
  {
    id: 'coffee_bar_3',
    label: 'Bangku Espresso Bar 3',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi santai di Espresso Bar',
    position: [9.55, 2.38],
    rotationY: Math.PI,
    approach: [9.55, 3.05],
    seatOffsetY: 0.24,
  },
  {
    id: 'coffee_bar_4',
    label: 'Bangku Espresso Bar 4',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi santai di Espresso Bar',
    position: [10.4, 2.38],
    rotationY: Math.PI,
    approach: [10.4, 3.05],
    seatOffsetY: 0.24,
  },
  {
    id: 'coffee_bistro_w1',
    label: 'Meja Bistro Kafe 1',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi & istirahat di Coffee Shop',
    position: [7.38, 4.75],
    rotationY: Math.PI / 2,
    approach: [6.82, 4.75],
    seatOffsetY: 0,
  },
  {
    id: 'coffee_bistro_w2',
    label: 'Meja Bistro Kafe 2',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi & istirahat di Coffee Shop',
    position: [8.82, 4.75],
    rotationY: -Math.PI / 2,
    approach: [9.38, 4.75],
    seatOffsetY: 0,
  },
  {
    id: 'coffee_bistro_e1',
    label: 'Meja Bistro Kafe 3',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi & istirahat di Coffee Shop',
    position: [10.58, 4.75],
    rotationY: Math.PI / 2,
    approach: [10.02, 4.75],
    seatOffsetY: 0,
  },
  {
    id: 'coffee_bistro_e2',
    label: 'Meja Bistro Kafe 4',
    zoneId: 'coffeeshop',
    category: 'coffee',
    activity: 'coffee',
    activityLabel: 'Sedang ngopi & istirahat di Coffee Shop',
    position: [12.02, 4.75],
    rotationY: -Math.PI / 2,
    approach: [12.02, 3.95],
    seatOffsetY: 0,
  },

  // =========================================================
  // 5. RESEPSIONIS & LOBBY WAITING LOUNGE
  // =========================================================
  {
    id: 'reception_east',
    label: 'Meja Resepsionis',
    zoneId: 'reception',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang melayani & mengatur brief klien di Resepsionis',
    position: [0.85, 1.48],
    rotationY: 0,
    approach: [2.5, 1.48],
    seatOffsetY: 0,
  },
  {
    id: 'reception_west',
    label: 'Meja Resepsionis Barat',
    zoneId: 'reception',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang memeriksa jadwal kunjungan di Resepsionis',
    position: [-0.85, 1.48],
    rotationY: 0,
    approach: [-2.5, 1.48],
    seatOffsetY: 0,
  },
  {
    id: 'lobby_sofa_w',
    label: 'Sofa Ruang Tunggu Lobi 1',
    zoneId: 'reception',
    category: 'lounge',
    activity: 'relax',
    activityLabel: 'Sedang duduk santai di Sofa Lobi',
    position: [-4.05, 5.05],
    rotationY: Math.PI,
    approach: [-4.05, 4.32],
    seatOffsetY: 0,
  },
  {
    id: 'lobby_sofa_e',
    label: 'Sofa Ruang Tunggu Lobi 2',
    zoneId: 'reception',
    category: 'lounge',
    activity: 'relax',
    activityLabel: 'Sedang duduk santai di Sofa Lobi',
    position: [-3.05, 5.05],
    rotationY: Math.PI,
    approach: [-3.05, 4.32],
    seatOffsetY: 0,
  },
  {
    id: 'lobby_accent',
    label: 'Kursi Lounge Lobi',
    zoneId: 'reception',
    category: 'lounge',
    activity: 'relax',
    activityLabel: 'Sedang duduk santai di Lounge Lobi',
    position: [-2.1, 3.65],
    rotationY: -Math.PI * 0.65,
    approach: [-1.42, 3.22],
    seatOffsetY: 0,
  },

  // =========================================================
  // 6. STUDIO EDITING, PODCAST & GAME LOUNGE
  // =========================================================
  {
    id: 'studio_edit',
    label: 'Meja Editing & Color Grading',
    zoneId: 'studio',
    category: 'desk',
    activity: 'typing',
    activityLabel: 'Sedang editing & color grading di Meja Studio',
    position: [-8.3, -11.55],
    rotationY: Math.PI,
    approach: [-8.3, -10.75],
    seatOffsetY: 0,
  },
  {
    id: 'podcast_se',
    label: 'Kursi Podcast 1',
    zoneId: 'podcast',
    category: 'podcast',
    activity: 'podcast',
    activityLabel: 'Sedang rekaman & diskusi di Studio Podcast',
    position: [-1.595, -10.595],
    rotationY: (5 * Math.PI) / 4,
    approach: [-1.05, -10.12],
    seatOffsetY: 0,
  },
  {
    id: 'podcast_ne',
    label: 'Kursi Podcast 2',
    zoneId: 'podcast',
    category: 'podcast',
    activity: 'podcast',
    activityLabel: 'Sedang rekaman & diskusi di Studio Podcast',
    position: [-1.595, -12.405],
    rotationY: (7 * Math.PI) / 4,
    approach: [-1.05, -12.82],
    seatOffsetY: 0,
  },
  {
    id: 'podcast_nw',
    label: 'Kursi Podcast 3',
    zoneId: 'podcast',
    category: 'podcast',
    activity: 'podcast',
    activityLabel: 'Sedang rekaman & diskusi di Studio Podcast',
    position: [-3.405, -12.405],
    rotationY: Math.PI / 4,
    approach: [-3.95, -12.82],
    seatOffsetY: 0,
  },
  {
    id: 'podcast_sw',
    label: 'Kursi Podcast 4',
    zoneId: 'podcast',
    category: 'podcast',
    activity: 'podcast',
    activityLabel: 'Sedang rekaman & diskusi di Studio Podcast',
    position: [-3.405, -10.595],
    rotationY: (3 * Math.PI) / 4,
    approach: [-3.95, -10.12],
    seatOffsetY: 0,
  },
  {
    id: 'lounge_sofa_w',
    label: 'Sofa Game Lounge 1',
    zoneId: 'lounge',
    category: 'lounge',
    activity: 'relax',
    activityLabel: 'Sedang istirahat santai di Game Lounge',
    position: [4.68, -10.85],
    rotationY: Math.PI,
    approach: [4.68, -10.05],
    seatOffsetY: 0,
  },
  {
    id: 'lounge_sofa_e',
    label: 'Sofa Game Lounge 2',
    zoneId: 'lounge',
    category: 'lounge',
    activity: 'relax',
    activityLabel: 'Sedang istirahat santai di Game Lounge',
    position: [5.62, -10.85],
    rotationY: Math.PI,
    approach: [5.62, -10.05],
    seatOffsetY: 0,
  },

  // =========================================================
  // 7. RUANG TRAINING & WORKSHOP KREATIF
  // =========================================================
  {
    id: 'training_n1',
    label: 'Meja Workshop Training 1',
    zoneId: 'lounge',
    category: 'training',
    activity: 'typing',
    activityLabel: 'Sedang mengikuti workshop di Ruang Training',
    position: [15.5, -9.82],
    rotationY: Math.PI,
    approach: [15.5, -9.22],
    seatOffsetY: 0,
  },
  {
    id: 'training_n2',
    label: 'Meja Workshop Training 2',
    zoneId: 'lounge',
    category: 'training',
    activity: 'typing',
    activityLabel: 'Sedang mengikuti workshop di Ruang Training',
    position: [16.5, -9.82],
    rotationY: Math.PI,
    approach: [16.5, -9.22],
    seatOffsetY: 0,
  },
  {
    id: 'training_s1',
    label: 'Meja Workshop Training 3',
    zoneId: 'lounge',
    category: 'training',
    activity: 'typing',
    activityLabel: 'Sedang mengikuti workshop di Ruang Training',
    position: [15.5, -7.97],
    rotationY: Math.PI,
    approach: [15.5, -7.32],
    seatOffsetY: 0,
  },
  {
    id: 'training_s2',
    label: 'Meja Workshop Training 4',
    zoneId: 'lounge',
    category: 'training',
    activity: 'typing',
    activityLabel: 'Sedang mengikuti workshop di Ruang Training',
    position: [16.5, -7.97],
    rotationY: Math.PI,
    approach: [16.5, -7.32],
    seatOffsetY: 0,
  },
];

export const EMPLOYEE_HOME_SEAT_ID: Record<string, string> = {
  'ai-ceo': 'meet_head_east',
  'social-strategist': 'work_w_s1',
  'graphic-designer': 'work_w_s2',
  'account-lead': 'reception_east',
  'ops-qc': 'work_e_s1',
  'growth-analyst': 'work_e_s2',
};

export function findNearestAvailableSeat(
  x: number,
  z: number,
  occupiedIds: Set<string>,
  maxDistance = 1.35,
  excludedSeatId?: string | null,
): OfficeSeat | null {
  let best: OfficeSeat | null = null;
  let bestDist = maxDistance;
  for (let i = 0; i < OFFICE_SEATS.length; i++) {
    const seat = OFFICE_SEATS[i];
    if (occupiedIds.has(seat.id)) continue;
    if (excludedSeatId && seat.id === excludedSeatId) continue;
    const dSeat = Math.hypot(seat.position[0] - x, seat.position[1] - z);
    const dApproach = Math.hypot(seat.approach[0] - x, seat.approach[1] - z);
    const d = Math.min(dSeat, dApproach + 0.12);
    if (d < bestDist) {
      bestDist = d;
      best = seat;
    }
  }
  return best;
}

export function findSeatById(seatId: string): OfficeSeat | undefined {
  return OFFICE_SEATS.find((s) => s.id === seatId);
}
