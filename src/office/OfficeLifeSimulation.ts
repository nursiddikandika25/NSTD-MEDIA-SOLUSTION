import * as THREE from 'three';
import { CharacterInstance } from './builders/characters';
import { resolveCharacterObstacles } from './collision';
import {
  EMPLOYEE_HOME_SEAT_ID,
  findSeatById,
  OFFICE_SEATS,
  OfficeSeat,
  SeatCategory,
} from './seats';

export type EmployeeActivityKind =
  | 'working'
  | 'delivering'
  | 'coffee'
  | 'prayer'
  | 'toilet'
  | 'lunch'
  | 'chatting';

export type DispatchableAction =
  | 'stay'
  | 'deliver_to_owner'
  | 'deliver_to_ceo'
  | 'go_coffee'
  | 'go_mushola'
  | 'go_toilet'
  | 'return_desk';

export type QuickActionType =
  | 'summon_office'
  | 'check_report'
  | 'approve_draft'
  | 'sync_ceo'
  | 'coffee_break'
  | 'return_desk';

export interface ActivityFeedItem {
  id: string;
  timeLabel: string;
  characterId: string;
  characterName: string;
  kind: EmployeeActivityKind;
  message: string;
}

export interface SpeechBubbleState {
  characterId: string;
  nickname: string;
  text: string;
  kind: EmployeeActivityKind;
  screenX: number;
  screenY: number;
  visible: boolean;
}

export interface EmployeeStatusSnapshot {
  characterId: string;
  kind: EmployeeActivityKind;
  statusText: string;
}

interface WaypointNode {
  id: string;
  pos: [number, number]; // [x, z]
  neighbors: string[];
}

/**
 * Collision-free navigation graph routed cleanly through doorways and open corridors
 * (strictly flanking the Reception Feature Wall, workstation clusters, and studio rigs).
 */
const WAYPOINTS: Record<string, WaypointNode> = {
  director_desk: {
    id: 'director_desk',
    pos: [8.4, -4.1],
    neighbors: ['director_door', 'wellness_door', 'training_door'],
  },
  director_door: {
    id: 'director_door',
    pos: [6.5, -2.2],
    neighbors: ['director_desk', 'workspace_se', 'workspace_east'],
  },
  wellness_door: {
    id: 'wellness_door',
    pos: [13.5, -3.0],
    neighbors: ['director_desk', 'wellness_toilet'],
  },
  wellness_toilet: {
    id: 'wellness_toilet',
    pos: [15.8, -2.4],
    neighbors: ['wellness_door'],
  },
  training_door: {
    id: 'training_door',
    pos: [13.5, -10.0],
    neighbors: ['director_desk', 'training_aisle'],
  },
  training_aisle: {
    id: 'training_aisle',
    pos: [15.5, -9.22],
    neighbors: ['training_door'],
  },
  workspace_center: {
    id: 'workspace_center',
    pos: [0.5, -1.35],
    neighbors: [
      'workspace_west',
      'workspace_east',
      'workspace_aisle_mid',
      'lobby_west_pass',
      'lobby_east_pass',
    ],
  },
  workspace_aisle_mid: {
    id: 'workspace_aisle_mid',
    pos: [0.5, -3.5],
    neighbors: ['workspace_center', 'workspace_north'],
  },
  workspace_west: {
    id: 'workspace_west',
    pos: [-2.1, -1.45],
    neighbors: ['workspace_center', 'workspace_sw', 'studio_door'],
  },
  workspace_sw: {
    id: 'workspace_sw',
    pos: [-4.2, -1.35],
    neighbors: ['workspace_west', 'lobby_west_pass', 'studio_door'],
  },
  workspace_east: {
    id: 'workspace_east',
    pos: [3.1, -1.45],
    neighbors: ['workspace_center', 'workspace_se', 'director_door'],
  },
  workspace_se: {
    id: 'workspace_se',
    pos: [4.8, -1.35],
    neighbors: ['workspace_east', 'lobby_east_pass', 'director_door'],
  },
  workspace_north: {
    id: 'workspace_north',
    pos: [0.5, -5.6],
    neighbors: ['workspace_aisle_mid', 'workspace_nw', 'workspace_ne'],
  },
  workspace_nw: {
    id: 'workspace_nw',
    pos: [-2.4, -5.6],
    neighbors: ['workspace_north', 'studio_door', 'podcast_door'],
  },
  workspace_ne: {
    id: 'workspace_ne',
    pos: [3.5, -5.6],
    neighbors: ['workspace_north', 'lounge_door'],
  },
  podcast_door: {
    id: 'podcast_door',
    pos: [-2.5, -9.5],
    neighbors: ['workspace_nw', 'podcast_center'],
  },
  podcast_center: {
    id: 'podcast_center',
    pos: [-1.05, -10.12],
    neighbors: ['podcast_door'],
  },
  lounge_door: {
    id: 'lounge_door',
    pos: [3.5, -9.5],
    neighbors: ['workspace_ne', 'lounge_center'],
  },
  lounge_center: {
    id: 'lounge_center',
    pos: [4.8, -9.8],
    neighbors: ['lounge_door'],
  },
  studio_door: {
    id: 'studio_door',
    pos: [-5.5, -3.8],
    neighbors: ['workspace_sw', 'workspace_west', 'workspace_nw', 'studio_entry'],
  },
  studio_entry: {
    id: 'studio_entry',
    pos: [-7.5, -3.3],
    neighbors: ['studio_door', 'studio_center', 'studio_edit'],
  },
  studio_center: {
    id: 'studio_center',
    pos: [-11.0, -2.95],
    neighbors: ['studio_entry', 'studio_photo'],
  },
  studio_photo: {
    id: 'studio_photo',
    pos: [-15.8, -2.95],
    neighbors: ['studio_center'],
  },
  studio_edit: {
    id: 'studio_edit',
    pos: [-8.3, -10.75],
    neighbors: ['studio_entry'],
  },
  lobby_west_pass: {
    id: 'lobby_west_pass',
    pos: [-4.1, 0.4],
    neighbors: ['workspace_sw', 'workspace_center', 'lobby_west'],
  },
  lobby_west: {
    id: 'lobby_west',
    pos: [-4.1, 2.2],
    neighbors: ['lobby_west_pass', 'meeting_door', 'lobby_front'],
  },
  lobby_east_pass: {
    id: 'lobby_east_pass',
    pos: [4.1, 0.4],
    neighbors: ['workspace_se', 'workspace_center', 'lobby_east', 'reception_corridor'],
  },
  lobby_east: {
    id: 'lobby_east',
    pos: [4.1, 2.4],
    neighbors: ['lobby_east_pass', 'coffee_door', 'lobby_front', 'reception_corridor'],
  },
  lobby_front: {
    id: 'lobby_front',
    pos: [0.0, 3.85],
    neighbors: ['lobby_west', 'lobby_east'],
  },
  reception_corridor: {
    id: 'reception_corridor',
    pos: [2.6, 1.48],
    neighbors: ['lobby_east_pass', 'lobby_east', 'reception_desk'],
  },
  reception_desk: {
    id: 'reception_desk',
    pos: [0.85, 1.48],
    neighbors: ['reception_corridor'],
  },
  meeting_door: {
    id: 'meeting_door',
    pos: [-5.5, 3.5],
    neighbors: ['lobby_west', 'meeting_center'],
  },
  meeting_center: {
    id: 'meeting_center',
    pos: [-6.55, 3.4],
    neighbors: ['meeting_door'],
  },
  coffee_door: {
    id: 'coffee_door',
    pos: [5.5, 3.5],
    neighbors: ['lobby_east', 'coffee_aisle'],
  },
  coffee_aisle: {
    id: 'coffee_aisle',
    pos: [8.8, 3.2],
    neighbors: ['coffee_door', 'coffee_counter', 'coffee_bistro', 'mushola_door'],
  },
  coffee_counter: {
    id: 'coffee_counter',
    pos: [8.8, 2.65],
    neighbors: ['coffee_aisle'],
  },
  coffee_bistro: {
    id: 'coffee_bistro',
    pos: [9.8, 4.4],
    neighbors: ['coffee_aisle', 'mushola_door'],
  },
  mushola_door: {
    id: 'mushola_door',
    pos: [13.5, 3.5],
    neighbors: ['coffee_aisle', 'coffee_bistro', 'mushola_entry'],
  },
  mushola_entry: {
    id: 'mushola_entry',
    pos: [14.95, 3.45],
    neighbors: ['mushola_door', 'mushola_wudhu', 'mushola_prayer_entry'],
  },
  mushola_wudhu: {
    id: 'mushola_wudhu',
    pos: [14.95, 1.6],
    neighbors: ['mushola_entry'],
  },
  mushola_prayer_entry: {
    id: 'mushola_prayer_entry',
    pos: [17.35, 3.35],
    neighbors: ['mushola_entry', 'mushola_prayer'],
  },
  mushola_prayer: {
    id: 'mushola_prayer',
    pos: [17.35, 2.35],
    neighbors: ['mushola_prayer_entry'],
  },
};

function findNearestWaypoint(x: number, z: number): string {
  let bestId = 'workspace_center';
  let bestDist = Infinity;
  Object.values(WAYPOINTS).forEach((wp) => {
    const d = Math.hypot(wp.pos[0] - x, wp.pos[1] - z);
    if (d < bestDist) {
      bestDist = d;
      bestId = wp.id;
    }
  });
  return bestId;
}

function buildWaypointPath(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number,
): [number, number][] {
  const startId = findNearestWaypoint(fromX, fromZ);
  const goalId = findNearestWaypoint(toX, toZ);

  if (startId === goalId) {
    return [[toX, toZ]];
  }

  const queue: string[] = [startId];
  const visited = new Set<string>([startId]);
  const parent: Record<string, string | null> = { [startId]: null };

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === goalId) break;
    for (const next of WAYPOINTS[cur].neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        parent[next] = cur;
        queue.push(next);
      }
    }
  }

  const nodeIds: string[] = [];
  let trace: string | null = goalId;
  while (trace) {
    nodeIds.unshift(trace);
    trace = parent[trace] ?? null;
  }

  const pts: [number, number][] = nodeIds.map((id) => WAYPOINTS[id].pos);
  pts.push([toX, toZ]);
  return pts;
}

interface RoutineTemplate {
  kind: EmployeeActivityKind;
  target:
    | 'owner'
    | 'ceo'
    | 'creative_dir'
    | 'coffee'
    | 'mushola'
    | 'toilet'
    | 'lounge'
    | 'podcast'
    | 'edit_desk'
    | 'training';
  startSpeech: string;
  arriveSpeech: string;
  statusLabel: string;
  carryingDoc: boolean;
  dwellSeconds: number;
}

/**
 * Pure human spoken dialogue lines ONLY (never mechanical activity descriptions)
 */
const ROUTINE_POOL: Record<string, RoutineTemplate[]> = {
  'ai-ceo': [
    {
      kind: 'delivering',
      target: 'owner',
      startSpeech: 'Nadia, aku ke ruangan Pak Siddik dulu ya bawa rekap klien.',
      arriveSpeech: 'Pak Siddik, ini ringkasan prioritas proyek & target klien minggu ini.',
      statusLabel: 'Koordinasi rekap proyek dengan Pak Siddik',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'delivering',
      target: 'creative_dir',
      startSpeech: 'Nadia, bentar ya aku nyamperin ke meja kolaborasi—ada brief baru.',
      arriveSpeech: 'Nadia, brief kampanye baru udah aman nih, tolong dikunci moodboard-nya ya.',
      statusLabel: 'Duduk bahas brief bersama Creative Director',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'coffee',
      target: 'coffee',
      startSpeech: 'Ngopi bentar ah di depan, ada yang mau titip Americano gak?',
      arriveSpeech: 'Mas, Americano dingin satu ya—duduk bentar biar kepala tetap adem.',
      statusLabel: 'Duduk ngopi di NSTD Brew & Chill',
      carryingDoc: false,
      dwellSeconds: 8,
    },
  ],
  'creative-director': [
    {
      kind: 'delivering',
      target: 'ceo',
      startSpeech: 'Mas Raka, draf moodboard visual udah beres—aku bawa ke ruang rapat ya.',
      arriveSpeech: 'Mas Raka, yuk kita duduk cek bareng palet warna & konsep visualnya.',
      statusLabel: 'Duduk meeting moodboard bersama AI CEO',
      carryingDoc: true,
      dwellSeconds: 8,
    },
    {
      kind: 'coffee',
      target: 'coffee',
      startSpeech: 'Mata udah liat RGB doang nih, ngopi susu dulu bentar di kafe ya!',
      arriveSpeech: 'Eh ikut duduk ngopi bentar dong, abis ini baru lanjut review desain.',
      statusLabel: 'Duduk minum kopi di NSTD Brew & Chill',
      carryingDoc: false,
      dwellSeconds: 8,
    },
    {
      kind: 'working',
      target: 'training',
      startSpeech: 'Aku siapin materi visual guideline di ruang training sebentar ya tim.',
      arriveSpeech: 'Slide standar visual batch bulan ini udah pas nih buat tim kreatif.',
      statusLabel: 'Duduk menyiapkan materi di Ruang Training',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'prayer',
      target: 'mushola',
      startSpeech: 'Udah masuk waktunya nih, aku ke Mushola dulu bentar ya tim.',
      arriveSpeech: 'Assalamualaikum, izin sholat dulu sebentar ya.',
      statusLabel: 'Sholat di Mushola',
      carryingDoc: false,
      dwellSeconds: 7,
    },
  ],
  'social-strategist': [
    {
      kind: 'delivering',
      target: 'creative_dir',
      startSpeech: 'Mbak Nadia, daftar hook Reels terbarunya udah jadi—yuk duduk di meja scrum!',
      arriveSpeech: 'Mbak Nadia, ini 15 ide hook & caption minggu ini—aman masuk produksi gak?',
      statusLabel: 'Duduk bahas kalender konten di Scrum',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'chatting',
      target: 'podcast',
      startSpeech: 'Tim, aku masuk ruang podcast bentar ya mau rekam voiceover hook.',
      arriveSpeech: 'Tes mic satu dua—oke, hook konten Reels klien langsung kita take ya!',
      statusLabel: 'Duduk rekaman di Studio Podcast',
      carryingDoc: false,
      dwellSeconds: 8,
    },
    {
      kind: 'coffee',
      target: 'coffee',
      startSpeech: 'Buntu ide nih, ke kafe cari matcha bentar ya Tari!',
      arriveSpeech: 'Lumayan nih duduk bentar sambil minum matcha biar ide ngalir lagi.',
      statusLabel: 'Duduk ngopi di Coffee Shop',
      carryingDoc: false,
      dwellSeconds: 8,
    },
    {
      kind: 'toilet',
      target: 'toilet',
      startSpeech: 'Oke siap, aku ke toilet bentar ya—nanti lanjut beresin copywriting.',
      arriveSpeech: 'Cuci muka bentar ah biar seger lagi.',
      statusLabel: 'Ke toilet sebentar',
      carryingDoc: false,
      dwellSeconds: 4.5,
    },
  ],
  'video-producer': [
    {
      kind: 'working',
      target: 'edit_desk',
      startSpeech: 'Aku duduk di meja editing bentar ya, mau beresin color grading iklan.',
      arriveSpeech: 'Sip, timeline dan warna iklan UGC-nya mulai masuk nih.',
      statusLabel: 'Duduk editing & color grading di Studio',
      carryingDoc: false,
      dwellSeconds: 9,
    },
    {
      kind: 'delivering',
      target: 'ceo',
      startSpeech: 'Mas Raka, storyboard iklan produk udah siap—aku bawa ke ruang rapat ya.',
      arriveSpeech: 'Mas Raka, ini shotlist & naskah iklan UGC-nya, tinggal tunggu ACC.',
      statusLabel: 'Duduk meeting storyboard bersama AI CEO',
      carryingDoc: true,
      dwellSeconds: 7.5,
    },
    {
      kind: 'prayer',
      target: 'mushola',
      startSpeech: 'Waktunya dzuhur nih, aku sholat dulu ya—nanti lanjut cek render.',
      arriveSpeech: 'Permisi, izin sholat dulu sebentar ya.',
      statusLabel: 'Sholat di Mushola',
      carryingDoc: false,
      dwellSeconds: 7,
    },
    {
      kind: 'lunch',
      target: 'lounge',
      startSpeech: 'Istirahat duduk bentar ah di lounge, studio lampunya panas banget hari ini.',
      arriveSpeech: 'Enak banget duduk santai sebentar sebelum lanjut nge-cut timeline.',
      statusLabel: 'Duduk santai di Game Lounge',
      carryingDoc: false,
      dwellSeconds: 7.5,
    },
  ],
  'product-photographer': [
    {
      kind: 'delivering',
      target: 'creative_dir',
      startSpeech: 'Mbak Nadia, hasil foto produk tadi udah jadi—mau liat bareng gak?',
      arriveSpeech: 'Mbak Nadia, cek tone warna foto katalognya nih—detailnya udah dapet banget.',
      statusLabel: 'Duduk review hasil foto di meja Scrum',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'coffee',
      target: 'coffee',
      startSpeech: 'Habis beresin softbox, izin ngopi hangat bentar di kafe ya tim!',
      arriveSpeech: 'Lumayan nih duduk nyeruput teh hangat sebelum sesi foto batch sore.',
      statusLabel: 'Duduk minum teh di Coffee Shop',
      carryingDoc: false,
      dwellSeconds: 8,
    },
  ],
  'graphic-designer': [
    {
      kind: 'delivering',
      target: 'creative_dir',
      startSpeech: 'Mbak Nadia, proof desain carousel-nya kubawa ke meja kolaborasi ya!',
      arriveSpeech: 'Mbak Nadia, ini layout final—tenang bukan versi revisi ke-99 kok haha.',
      statusLabel: 'Duduk review desain di Scrum',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'toilet',
      target: 'toilet',
      startSpeech: 'Aku ke toilet sebentar ya, habis itu lanjut ekspor file cetak.',
      arriveSpeech: 'Bentar ya cuci tangan dulu, abis ini beresin thumbnail.',
      statusLabel: 'Ke toilet sebentar',
      carryingDoc: false,
      dwellSeconds: 4.5,
    },
    {
      kind: 'lunch',
      target: 'coffee',
      startSpeech: 'Istirahat makan siang dulu, otak udah ngebul liat artboard dari pagi!',
      arriveSpeech: 'Croissant sama es kopi dulu sambil duduk santai biar sore makin sat-set!',
      statusLabel: 'Duduk makan siang & ngopi di Kafe',
      carryingDoc: false,
      dwellSeconds: 8,
    },
  ],
  'account-lead': [
    {
      kind: 'delivering',
      target: 'ceo',
      startSpeech: 'Mas Raka, brief klien baru sama penawarannya aku bawa ke ruang rapat ya.',
      arriveSpeech: 'Mas Raka, klien minta revisi minor di hook awal—ini catatannya ya.',
      statusLabel: 'Duduk meeting brief klien di Ruang Rapat',
      carryingDoc: true,
      dwellSeconds: 7.5,
    },
    {
      kind: 'delivering',
      target: 'owner',
      startSpeech: 'Permisi, aku ke ruangan Pak Siddik dulu bawa berkas penawaran klien.',
      arriveSpeech: 'Pak Siddik, ini draf paket harga klien bulan ini—mohon arahannya ya Pak.',
      statusLabel: 'Konsultasi berkas klien dengan Pak Siddik',
      carryingDoc: true,
      dwellSeconds: 6.5,
    },
    {
      kind: 'chatting',
      target: 'podcast',
      startSpeech: 'Aku ke ruang podcast bentar ya, lagi siapin testimoni klien buat reel.',
      arriveSpeech: 'Santai aja ya Mas/Mbak, kita ngobrol natural aja depan mic.',
      statusLabel: 'Duduk di Studio Podcast bersama klien',
      carryingDoc: false,
      dwellSeconds: 7.5,
    },
  ],
  'ops-qc': [
    {
      kind: 'delivering',
      target: 'creative_dir',
      startSpeech: 'Nadia, kita cek checklist QC file final bareng yuk biar aman sebelum kirim.',
      arriveSpeech: 'Nadia, resolusi sama teks aset klien udah bersih semua nih—aman dikirim!',
      statusLabel: 'Pengecekan QC bersama Creative Director',
      carryingDoc: true,
      dwellSeconds: 6,
    },
    {
      kind: 'prayer',
      target: 'mushola',
      startSpeech: 'Sudah adzan nih, aku sholat dulu di Mushola—nanti lanjut QC batch sore.',
      arriveSpeech: 'Ibadah dulu sejenak biar makin teliti ngecek file klien.',
      statusLabel: 'Sholat di Mushola',
      carryingDoc: false,
      dwellSeconds: 7,
    },
  ],
  'growth-analyst': [
    {
      kind: 'delivering',
      target: 'ceo',
      startSpeech: 'Mas Raka, laporan performa ROAS & CTR udah siap—aku antar sekarang ya.',
      arriveSpeech: 'Mas Raka, CTR iklan naik 18% nih—rekomendasi optimasinya ada di berkas ini.',
      statusLabel: 'Presentasi laporan performa ke AI CEO',
      carryingDoc: true,
      dwellSeconds: 6.5,
    },
    {
      kind: 'delivering',
      target: 'owner',
      startSpeech: 'Permisi tim, aku antar laporan performa mingguan ke ruangan Pak Siddik dulu.',
      arriveSpeech: 'Pak Siddik, ini laporan ROAS & engagement klien minggu ini—boleh kita cek bareng?',
      statusLabel: 'Menyerahkan laporan ROAS ke Pak Siddik',
      carryingDoc: true,
      dwellSeconds: 7,
    },
    {
      kind: 'coffee',
      target: 'coffee',
      startSpeech: 'Ngantuk siang gini obatnya kopi dulu nih, bentar ya teman-teman!',
      arriveSpeech: 'Ngopi dulu sebentar, habis ini lanjut bedah metrik watch time.',
      statusLabel: 'Ngopi di NSTD Brew & Chill',
      carryingDoc: false,
      dwellSeconds: 6,
    },
  ],
};

/**
 * Natural respectful greetings when Owner (Siddik) walks near an employee
 */
const OWNER_GREETINGS: Record<string, string[]> = {
  'ai-ceo': [
    'Pagi Pak Siddik! Semua proyek klien hari ini masih aman dan sesuai timeline.',
    'Siang Pak Siddik! Lagi keliling ngecek progres divisi ya Pak?',
  ],
  'creative-director': [
    'Halo Pak Siddik! Kebetulan baru kelar ngunci moodboard visual minggu ini.',
    'Siang Pak Siddik! Ada masukan tambahan buat gaya visual iklan produk kita, Pak?',
  ],
  'social-strategist': [
    'Pagi Pak Siddik! Hook Reels terbaru udah aku siapkan buat batch konten besok.',
    'Halo Pak Siddik! Lagi riset tren TikTok nih Pak biar engagement klien makin ngebut.',
  ],
  'video-producer': [
    'Siang Pak Siddik! Studio udah siap buat take iklan produk berikutnya nih Pak.',
    'Halo Pak Siddik! Pacing video promo yang baru udah makin pas nih Pak.',
  ],
  'product-photographer': [
    'Pagi Pak Siddik! Lighting softbox-nya lagi cakep banget buat foto katalog baru.',
    'Siang Pak Siddik! Mau lihat hasil retouching foto produk yang barusan, Pak?',
  ],
  'graphic-designer': [
    'Halo Pak Siddik! Tenang Pak, desainnya aman—gak ada folder revisi_final_v99 hehe.',
    'Siang Pak Siddik! Lagi nyelesain layout carousel klien biar sore udah siap kirim.',
  ],
  'account-lead': [
    'Selamat pagi Pak Siddik! Brief dan jadwal revisi klien hari ini udah rapi semua.',
    'Halo Pak Siddik! Ada arahan khusus buat paket penawaran klien baru, Pak?',
  ],
  'ops-qc': [
    'Siang Pak Siddik! Checklist QC & deadline seluruh divisi aman terkendali Pak.',
    'Halo Pak Siddik! Lagi pastiin gak ada typo sebelum file final dikirim ke klien.',
  ],
  'growth-analyst': [
    'Halo Pak Siddik! Kebetulan nih Pak, ROAS iklan klien minggu ini naik lagi!',
    'Siang Pak Siddik! Nanti laporan engagement mingguannya kuantar ke meja Bapak ya.',
  ],
};

/**
 * Natural colleague-to-leader greetings when AI CEO (Mas Raka) or Creative Director (Mbak Nadia) walk near staff
 */
const LEADER_APPROACH_GREETINGS: Record<string, { toCeo: string; toCd: string }> = {
  'creative-director': {
    toCeo: 'Mas Raka, nanti kita sinkronkan prioritas brief batch baru ya.',
    toCd: '',
  },
  'social-strategist': {
    toCeo: 'Siang Mas Raka! Kalender konten minggu ini udah aman di folder ya.',
    toCd: 'Mbak Nadia, cek hook video yang barusan aku tulis yuk!',
  },
  'video-producer': {
    toCeo: 'Mas Raka, jadwal shooting studio minggu ini udah on-schedule ya.',
    toCd: 'Mbak Nadia, warna grading iklannya udah sesuai moodboard nih!',
  },
  'product-photographer': {
    toCeo: 'Pagi Mas Raka! Batch foto produk hari ini udah separuh jalan nih.',
    toCd: 'Mbak Nadia, props buat pemotretan sore udah beres semua ya.',
  },
  'graphic-designer': {
    toCeo: 'Mas Raka, aset feed klien udah hampir beres—tinggal masuk QC Bagas.',
    toCd: 'Mbak Nadia, nanti intip proof poster promo baruku bentar ya!',
  },
  'account-lead': {
    toCeo: 'Mas Raka, nanti jam 2 ada feedback brief dari klien ya.',
    toCd: 'Mbak Nadia, klien suka banget sama moodboard yang kemarin loh!',
  },
  'ops-qc': {
    toCeo: 'Mas Raka, semua deadline sore ini masih hijau aman terkendali!',
    toCd: 'Nadia, kalau desainnya udah fix langsung lempar ke checklist QC ya.',
  },
  'growth-analyst': {
    toCeo: 'Mas Raka, data CTR minggu ini menarik—nanti kita bahas bareng ya.',
    toCd: 'Mbak Nadia, thumbnail desain yang kemarin performanya paling tinggi loh!',
  },
};

const LEADER_REPLIES: Record<string, string[]> = {
  'ai-ceo': [
    'Mantap, lanjutin ya—kabarin aja kalau butuh keputusan cepat.',
    'Sip, nanti kita bahas detailnya di ruang rapat ya.',
  ],
  'creative-director': [
    'Oke sip! Nanti langsung kita cek bareng di meja ya.',
    'Keren, pertahankan standar visualnya ya tim!',
  ],
};

interface AgentState {
  instance: CharacterInstance;
  phase: 'home' | 'to_target' | 'at_target' | 'returning';
  kind: EmployeeActivityKind;
  statusText: string;
  homeSeat: OfficeSeat | null;
  activeSeat: OfficeSeat | null;
  waypoints: [number, number][];
  waypointIdx: number;
  carryingDoc: boolean;
  waitTimer: number;
  cooldownTimer: number;
  walkCycle: number;
  curSpeed: number;
  idleTime: number;
  arriveSpeech: string;
  arriveYaw: number | null;
  prayerStage: 'none' | 'wudhu' | 'sholat';
  prayerSlotIdx: number;
  actionPhaseTime: number;
  speechText: string | null;
  speechTimer: number;
  headLookYaw: number;
  greetTimer: number;
  ownerGreetCooldown: number;
  leaderGreetCooldown: number;
}

const _projVec = new THREE.Vector3();

export class OfficeLifeSimulation {
  private agents: Map<string, AgentState> = new Map();
  private ownerInstance: CharacterInstance | null = null;
  private feed: ActivityFeedItem[] = [];
  private feedCounter = 0;
  private onUpdateUI?: () => void;
  private getExternalOccupiedSeatId?: () => string | null;
  private uiNotifyAccum = 0;
  private greetCheckAccum = 0;

  constructor(
    instances: CharacterInstance[],
    onUpdateUI?: () => void,
    getExternalOccupiedSeatId?: () => string | null,
  ) {
    this.onUpdateUI = onUpdateUI;
    this.getExternalOccupiedSeatId = getExternalOccupiedSeatId;

    instances.forEach((inst, index) => {
      if (inst.profile.id === 'owner') {
        this.ownerInstance = inst;
        return;
      }
      const homeSeatId = EMPLOYEE_HOME_SEAT_ID[inst.profile.id];
      const homeSeat = homeSeatId ? findSeatById(homeSeatId) || null : null;
      this.agents.set(inst.profile.id, {
        instance: inst,
        phase: 'home',
        kind: 'working',
        statusText: homeSeat
          ? homeSeat.activityLabel
          : 'Fokus bekerja di pos',
        homeSeat,
        activeSeat: null,
        waypoints: [],
        waypointIdx: 0,
        carryingDoc: false,
        waitTimer: 0,
        cooldownTimer: 3.5 + index * 3.8,
        walkCycle: 0,
        curSpeed: 0,
        idleTime: index * 0.8,
        arriveSpeech: '',
        arriveYaw: null,
        prayerStage: 'none',
        prayerSlotIdx: index % 3,
        actionPhaseTime: 0,
        speechText:
          index === 1
            ? 'Pagi Pak Siddik! Semua divisi siap gerak sesuai brief hari ini.'
            : null,
        speechTimer: index === 1 ? 6.5 : 0,
        headLookYaw: 0,
        greetTimer: 0,
        ownerGreetCooldown: 4 + index * 1.5,
        leaderGreetCooldown: 6 + index * 1.5,
      });
    });

    this.pushFeed(
      'ai-ceo',
      'AI CEO (Mas Raka)',
      'chatting',
      'Pagi Pak Siddik! Semua divisi siap gerak sesuai brief hari ini.',
    );
  }

  public getOccupiedSeatIds(): Set<string> {
    const occupied = new Set<string>();
    const extSeat = this.getExternalOccupiedSeatId?.();
    if (extSeat) occupied.add(extSeat);
    this.agents.forEach((agent) => {
      if (agent.phase === 'home' && agent.homeSeat) {
        occupied.add(agent.homeSeat.id);
      }
      if (
        (agent.phase === 'to_target' || agent.phase === 'at_target') &&
        agent.activeSeat
      ) {
        occupied.add(agent.activeSeat.id);
      }
    });
    return occupied;
  }

  private pickFreeSeatByCategory(
    categories: SeatCategory[],
    requesterId: string,
    excludeSeatIds: string[] = [],
  ): OfficeSeat | null {
    const occupied = this.getOccupiedSeatIds();
    const candidates = OFFICE_SEATS.filter(
      (s) =>
        categories.includes(s.category) &&
        !occupied.has(s.id) &&
        !excludeSeatIds.includes(s.id),
    );
    if (candidates.length === 0) return null;
    // Rotate deterministically + slight randomness so different colleagues use different chairs
    const idx =
      (requesterId.length + Math.floor(Math.random() * candidates.length)) %
      candidates.length;
    return candidates[idx];
  }

  private pickFreePrayerSlot(requesterId: string): number {
    const used = new Set<number>();
    this.agents.forEach((ag, id) => {
      if (id !== requesterId && ag.prayerStage !== 'none') {
        used.add(ag.prayerSlotIdx);
      }
    });
    const free = [0, 1, 2].filter((s) => !used.has(s));
    if (free.length > 0) {
      return free[requesterId.length % free.length];
    }
    return requesterId.length % 3;
  }

  private pushFeed(
    characterId: string,
    characterName: string,
    kind: EmployeeActivityKind,
    message: string,
  ) {
    this.feedCounter += 1;
    const nowLabel = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
    this.feed.unshift({
      id: `act-${this.feedCounter}`,
      timeLabel: nowLabel,
      characterId,
      characterName,
      kind,
      message,
    });
    if (this.feed.length > 24) {
      this.feed.length = 24;
    }
    this.onUpdateUI?.();
  }

  private resolveTargetCoords(
    target: RoutineTemplate['target'],
    requesterId: string,
  ): { x: number; z: number; yaw: number | null; seat: OfficeSeat | null } {
    if (target === 'owner' && this.ownerInstance) {
      const ox = this.ownerInstance.group.position.x;
      const oz = this.ownerInstance.group.position.z;
      const [safeX, safeZ] = resolveCharacterObstacles(ox - 1.05, oz + 0.45, 0.3);
      return {
        x: safeX,
        z: safeZ,
        yaw: Math.atan2(ox - safeX, oz - safeZ),
        seat: null,
      };
    }
    if (target === 'ceo') {
      const seat = this.pickFreeSeatByCategory(['meeting'], requesterId, [
        'meet_head_east',
      ]);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      const ceo = this.agents.get('ai-ceo')?.instance;
      const cx = ceo ? ceo.group.position.x : -7.25;
      const cz = ceo ? ceo.group.position.z : 3.4;
      const [safeX, safeZ] = resolveCharacterObstacles(cx + 0.95, cz + 0.25, 0.28);
      return {
        x: safeX,
        z: safeZ,
        yaw: Math.atan2(cx - safeX, cz - safeZ),
        seat: null,
      };
    }
    if (target === 'creative_dir') {
      const seat = this.pickFreeSeatByCategory(['scrum'], requesterId);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      const cd = this.agents.get('creative-director')?.instance;
      const dx = cd ? cd.group.position.x : 0.5;
      const dz = cd ? cd.group.position.z : -6.1;
      const [safeX, safeZ] = resolveCharacterObstacles(dx - 0.95, dz + 0.55, 0.28);
      return {
        x: safeX,
        z: safeZ,
        yaw: Math.atan2(dx - safeX, dz - safeZ),
        seat: null,
      };
    }
    if (target === 'coffee') {
      const seat = this.pickFreeSeatByCategory(['coffee'], requesterId);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      const offset = (requesterId.length % 3) * 0.8 - 0.8;
      return { x: 8.8 + offset, z: 2.7, yaw: Math.PI, seat: null };
    }
    if (target === 'lounge') {
      const seat = this.pickFreeSeatByCategory(['lounge'], requesterId);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      return { x: 4.8, z: -9.8, yaw: 0, seat: null };
    }
    if (target === 'podcast') {
      const seat = this.pickFreeSeatByCategory(['podcast'], requesterId);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      return { x: -1.05, z: -10.12, yaw: 0, seat: null };
    }
    if (target === 'edit_desk') {
      const editSeat = findSeatById('studio_edit');
      const occupied = this.getOccupiedSeatIds();
      if (editSeat && !occupied.has(editSeat.id)) {
        return {
          x: editSeat.approach[0],
          z: editSeat.approach[1],
          yaw: editSeat.rotationY,
          seat: editSeat,
        };
      }
      return { x: -8.3, z: -10.75, yaw: Math.PI, seat: null };
    }
    if (target === 'training') {
      const seat = this.pickFreeSeatByCategory(['training'], requesterId);
      if (seat) {
        return {
          x: seat.approach[0],
          z: seat.approach[1],
          yaw: seat.rotationY,
          seat,
        };
      }
      return { x: 15.5, z: -9.22, yaw: Math.PI, seat: null };
    }
    if (target === 'mushola') {
      const slot = this.pickFreePrayerSlot(requesterId);
      return { x: 14.95, z: 1.0 + slot * 0.6, yaw: -Math.PI / 2, seat: null };
    }
    if (target === 'toilet') {
      return { x: 15.8, z: -2.4, yaw: Math.PI / 2, seat: null };
    }
    return { x: 4.8, z: -9.8, yaw: 0, seat: null };
  }

  private getStepOutWaypoint(agent: AgentState): [number, number] | null {
    if (agent.phase === 'at_target' && agent.activeSeat) {
      return [...agent.activeSeat.approach];
    }
    if (agent.phase === 'home' && agent.homeSeat) {
      return [...agent.homeSeat.approach];
    }
    const profile = agent.instance.profile;
    if (profile.pose !== 'seated') return null;
    const bx = profile.position[0];
    const bz = profile.position[2];
    if (profile.id === 'account-lead') {
      return [2.5, 1.48];
    }
    return [bx, bz + 0.88];
  }

  private startRoutine(agent: AgentState, template: RoutineTemplate) {
    const stepOut = this.getStepOutWaypoint(agent);
    if (stepOut) {
      // Smoothly step out to chair approach point before pathfinding
      agent.instance.group.position.set(stepOut[0], 0.02, stepOut[1]);
    }
    agent.activeSeat = null;

    const pos = agent.instance.group.position;
    if (template.target === 'mushola') {
      const slot = this.pickFreePrayerSlot(agent.instance.profile.id);
      agent.prayerStage = 'wudhu';
      agent.prayerSlotIdx = slot;
      agent.actionPhaseTime = 0;
      const wudhuZ = 1.0 + slot * 0.6;
      const route = buildWaypointPath(pos.x, pos.z, 14.95, wudhuZ);
      agent.waypoints = route;
      agent.waypointIdx = 0;
      agent.phase = 'to_target';
      agent.kind = 'prayer';
      agent.statusText = 'Menuju tempat wudhu di Mushola';
      agent.carryingDoc = false;
      agent.waitTimer = 6.0;
      agent.arriveSpeech = template.arriveSpeech;
      agent.arriveYaw = -Math.PI / 2;
      agent.speechText = template.startSpeech;
      agent.speechTimer = 5.5;

      this.pushFeed(
        agent.instance.profile.id,
        agent.instance.profile.name,
        'prayer',
        template.startSpeech,
      );
      return;
    }

    agent.prayerStage = 'none';
    agent.actionPhaseTime = 0;
    const dest = this.resolveTargetCoords(
      template.target,
      agent.instance.profile.id,
    );
    const route = buildWaypointPath(pos.x, pos.z, dest.x, dest.z);
    agent.waypoints = route;
    agent.waypointIdx = 0;
    agent.phase = 'to_target';
    agent.kind = template.kind;
    agent.activeSeat = dest.seat;
    agent.statusText = dest.seat ? dest.seat.activityLabel : template.statusLabel;
    agent.carryingDoc = template.carryingDoc;
    agent.waitTimer = template.dwellSeconds;
    agent.arriveSpeech = template.arriveSpeech;
    agent.arriveYaw = dest.yaw;
    agent.speechText = template.startSpeech;
    agent.speechTimer = 5.5;

    this.pushFeed(
      agent.instance.profile.id,
      agent.instance.profile.name,
      template.kind,
      template.startSpeech,
    );
  }

  public dispatchAction(
    characterId: string,
    action: DispatchableAction,
    spokenBubble?: string,
  ) {
    const agent = this.agents.get(characterId);
    if (!agent) return;

    if (spokenBubble) {
      agent.speechText = spokenBubble;
      agent.speechTimer = 6.5;
      this.pushFeed(
        agent.instance.profile.id,
        agent.instance.profile.name,
        'chatting',
        spokenBubble,
      );
    }

    if (action === 'stay') {
      this.onUpdateUI?.();
      return;
    }

    if (action === 'return_desk') {
      const stepOut = this.getStepOutWaypoint(agent);
      if (stepOut) {
        agent.instance.group.position.set(stepOut[0], 0.02, stepOut[1]);
      }
      agent.activeSeat = null;
      agent.prayerStage = 'none';
      agent.actionPhaseTime = 0;
      const profile = agent.instance.profile;
      const home = profile.position;
      const cur = agent.instance.group.position;
      if (agent.homeSeat) {
        const route = buildWaypointPath(
          cur.x,
          cur.z,
          agent.homeSeat.approach[0],
          agent.homeSeat.approach[1],
        );
        agent.waypoints = [...route, [...agent.homeSeat.position]];
      } else {
        agent.waypoints = buildWaypointPath(cur.x, cur.z, home[0], home[2]);
      }
      agent.waypointIdx = 0;
      agent.phase = 'returning';
      agent.kind = 'working';
      agent.carryingDoc = false;
      agent.statusText = 'Kembali ke pos kerja';
      this.onUpdateUI?.();
      return;
    }

    const actionMap: Record<
      Exclude<DispatchableAction, 'stay' | 'return_desk'>,
      Omit<RoutineTemplate, 'startSpeech' | 'arriveSpeech'> & { line: string }
    > = {
      deliver_to_owner: {
        kind: 'delivering',
        target: 'owner',
        statusLabel: 'Mengantar berkas ke Pak Siddik',
        carryingDoc: true,
        dwellSeconds: 8,
        line:
          spokenBubble ||
          'Siap Pak Siddik, berkasnya langsung kuantar ke tempat Bapak ya.',
      },
      deliver_to_ceo: {
        kind: 'delivering',
        target: 'ceo',
        statusLabel: 'Koordinasi berkas ke meja AI CEO',
        carryingDoc: true,
        dwellSeconds: 7,
        line:
          spokenBubble ||
          'Siap, langsung kuselaraskan dengan Mas Raka di ruang rapat.',
      },
      go_coffee: {
        kind: 'coffee',
        target: 'coffee',
        statusLabel: 'Istirahat minum di Coffee Shop',
        carryingDoc: false,
        dwellSeconds: 8,
        line: spokenBubble || 'Izin ke kafe sebentar ya, mau bikin kopi biar seger.',
      },
      go_mushola: {
        kind: 'prayer',
        target: 'mushola',
        statusLabel: 'Sholat di Mushola',
        carryingDoc: false,
        dwellSeconds: 9,
        line:
          spokenBubble ||
          'Izin sholat dulu di Mushola ya, habis salam langsung lanjut kerja.',
      },
      go_toilet: {
        kind: 'toilet',
        target: 'toilet',
        statusLabel: 'Ke toilet sebentar',
        carryingDoc: false,
        dwellSeconds: 5.5,
        line: spokenBubble || 'Oke siap, aku ke toilet bentar ya.',
      },
    };

    const spec = actionMap[action];
    this.startRoutine(agent, {
      kind: spec.kind,
      target: spec.target,
      startSpeech: spec.line,
      arriveSpeech: spec.line,
      statusLabel: spec.statusLabel,
      carryingDoc: spec.carryingDoc,
      dwellSeconds: spec.dwellSeconds,
    });
  }

  public triggerQuickAction(
    characterId: string,
    action: QuickActionType,
  ): { nickname: string; replyText: string; ownerPrompt: string } | null {
    const agent = this.agents.get(characterId);
    if (!agent) return null;

    const nickname = agent.instance.profile.nickname;
    const ownerPos = this.ownerInstance?.group.position;
    const targetX = ownerPos ? ownerPos.x : 9.0;
    const targetZ = ownerPos ? ownerPos.z : -4.1;

    const reportLines: Record<string, string> = {
      'ai-ceo':
        'Laporan lintas divisi aman Pak Siddik—3 kampanye aktif masih tepat deadline.',
      'creative-director':
        'Moodboard batch baru & standar visual studio udah terkunci rapi Pak Siddik.',
      'social-strategist':
        'Kalender konten & 15 ide hook Reels minggu ini udah siap naik produksi Pak.',
      'video-producer':
        'Render iklan UGC batch utama 85% kelar Pak Siddik, pacing-nya udah dapet.',
      'product-photographer':
        'Sesi foto katalog produk tadi udah masuk tahap retouching akhir Pak.',
      'graphic-designer':
        'Layout carousel & poster promo klien beres 90% Pak, siap dicek QC.',
      'account-lead':
        'Ada 2 brief klien baru & 1 catatan revisi minor yang udah kujadwalkan sore ini Pak.',
      'ops-qc':
        'Checklist QC file final aman Pak Siddik—nol typo dan resolusi ekspor sesuai.',
      'growth-analyst':
        'Laporan minggu ini bagus Pak: CTR iklan naik 18% dan ROAS stabil di atas target.',
    };

    const approveLines: Record<string, string> = {
      'ai-ceo':
        'Siap Pak Siddik, arahannya ACC! Langsung kuprioritaskan eksekusinya ke divisi.',
      'creative-director':
        'Makasih ACC-nya Pak Siddik! Moodboard ini langsung jadi acuan tim produksi.',
      'social-strategist':
        'Sip Pak Siddik! Hook & copywriting yang disetujui langsung kusiapkan buat jadwal tayang.',
      'video-producer':
        'Mantap Pak Siddik! Storyboard udah ACC, tim siap lanjut finalisasi cut & motion.',
      'product-photographer':
        'Siap Pak Siddik! Konsep lighting & foto produknya langsung ku-export resolusi tinggi.',
      'graphic-designer':
        'Asik, makasih ACC-nya Pak Siddik! File desain final langsung siap dikirim ke QC.',
      'account-lead':
        'Baik Pak Siddik, paket penawaran yang disetujui segera kusampaikan ke klien hari ini.',
      'ops-qc':
        'Siap Pak Siddik! Status ACC tercatat, langsung kuarahkan ke checklist pengiriman final.',
      'growth-analyst':
        'Terima kasih Pak Siddik! Rekomendasi optimasi iklan ini langsung kami terapkan.',
    };

    if (action === 'summon_office') {
      const reply =
        'Siap Pak Siddik, aku langsung merapat menghadap Bapak sekarang.';
      this.startRoutine(agent, {
        kind: 'delivering',
        target: 'owner',
        startSpeech: reply,
        arriveSpeech:
          'Permisi Pak Siddik, aku sudah di tempat Bapak—ada arahan khusus Pak?',
        statusLabel: 'Menghadap Pak Siddik',
        carryingDoc: true,
        dwellSeconds: 9,
      });
      return {
        nickname,
        replyText: reply,
        ownerPrompt: `Tolong menghadap ke tempatku sebentar ya, ${nickname}.`,
      };
    }

    if (action === 'check_report') {
      const reply =
        reportLines[characterId] ||
        'Progres pekerjaan hari ini berjalan lancar dan sesuai jadwal Pak Siddik.';
      this.triggerGreeting(agent, targetX, targetZ, reply);
      this.onUpdateUI?.();
      return {
        nickname,
        replyText: reply,
        ownerPrompt: `Bagaimana laporan progres kerjaanmu sekarang, ${nickname}?`,
      };
    }

    if (action === 'approve_draft') {
      const reply =
        approveLines[characterId] ||
        'Terima kasih ACC-nya Pak Siddik! Langsung kulanjutkan ke tahap berikutnya.';
      if (agent.phase === 'home') {
        agent.statusText = 'Mengeksekusi draf yang disetujui Pak Siddik';
        this.triggerGreeting(agent, targetX, targetZ, reply);
      } else {
        this.dispatchAction(characterId, 'return_desk', reply);
        agent.statusText = 'Kembali ke meja kerjakan draf ACC';
      }
      this.onUpdateUI?.();
      return {
        nickname,
        replyText: reply,
        ownerPrompt: `Draf kamu sudah saya ACC ya, ${nickname}. Lanjutkan!`,
      };
    }

    if (action === 'sync_ceo') {
      if (characterId === 'ai-ceo') {
        const reply =
          'Siap Pak Siddik, langsung kubawa arahannya ke Mbak Nadia buat diselaraskan.';
        this.startRoutine(agent, {
          kind: 'delivering',
          target: 'creative_dir',
          startSpeech: reply,
          arriveSpeech:
            'Nadia, arahan dari Pak Siddik barusan udah aman—yuk kita kunci eksekusinya.',
          statusLabel: 'Koordinasi arahan Pak Siddik ke Creative Director',
          carryingDoc: true,
          dwellSeconds: 7.5,
        });
        return {
          nickname,
          replyText: reply,
          ownerPrompt:
            'Tolong selaraskan prioritas ini bersama Creative Director ya, Mas Raka.',
        };
      }
      const reply =
        'Siap Pak Siddik, langsung kukoordinasikan berkasnya ke Mas Raka sekarang.';
      this.dispatchAction(characterId, 'deliver_to_ceo', reply);
      return {
        nickname,
        replyText: reply,
        ownerPrompt: `Tolong sinkronkan progres ini dengan AI CEO dulu ya, ${nickname}.`,
      };
    }

    if (action === 'coffee_break') {
      const reply =
        'Makasih banyak Pak Siddik! Izin ke kafe sebentar ambil kopi biar makin fokus.';
      this.dispatchAction(characterId, 'go_coffee', reply);
      return {
        nickname,
        replyText: reply,
        ownerPrompt: `Istirahat ngopi sebentar dulu di kafe ya, ${nickname}.`,
      };
    }

    const reply =
      'Baik Pak Siddik, aku langsung kembali ke meja kerja sekarang.';
    this.dispatchAction(characterId, 'return_desk', reply);
    return {
      nickname,
      replyText: reply,
      ownerPrompt: `Silakan kembali ke meja kerja ya, ${nickname}.`,
    };
  }

  private triggerGreeting(
    agent: AgentState,
    targetX: number,
    targetZ: number,
    line: string,
  ) {
    const grp = agent.instance.group;
    const toTargetYaw = Math.atan2(targetX - grp.position.x, targetZ - grp.position.z);
    let relYaw = toTargetYaw - grp.rotation.y;
    while (relYaw > Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    agent.headLookYaw = THREE.MathUtils.clamp(relYaw, -0.85, 0.85);
    agent.greetTimer = 2.4;
    agent.speechText = line;
    agent.speechTimer = 5.2;

    this.pushFeed(
      agent.instance.profile.id,
      agent.instance.profile.name,
      'chatting',
      line,
    );
  }

  private checkProximityGreetings() {
    const ox = this.ownerInstance?.group.position.x;
    const oz = this.ownerInstance?.group.position.z;

    const ceoAgent = this.agents.get('ai-ceo');
    const cdAgent = this.agents.get('creative-director');

    // 1. Employees warmly greet Siddik (Owner) when Siddik walks near them!
    if (ox !== undefined && oz !== undefined) {
      this.agents.forEach((agent, id) => {
        if (agent.phase === 'at_target' && agent.kind === 'prayer') return;
        if (agent.ownerGreetCooldown > 0) return;
        const d = Math.hypot(
          agent.instance.group.position.x - ox,
          agent.instance.group.position.z - oz,
        );
        if (d < 3.4) {
          agent.ownerGreetCooldown = 26;
          let greetLine =
            OWNER_GREETINGS[id]?.[
              Math.floor(Math.random() * OWNER_GREETINGS[id].length)
            ] || 'Selamat pagi Pak Siddik!';

          if (agent.kind === 'prayer') {
            greetLine =
              'Assalamualaikum Pak Siddik, izin sholat sebentar di Mushola ya Pak.';
          } else if (agent.kind === 'coffee') {
            greetLine =
              'Eh Pak Siddik! Baru bikin kopi bentar nih Pak, Bapak mau sekalian?';
          } else if (agent.kind === 'toilet') {
            greetLine = 'Permisi Pak Siddik, izin ke toilet sebentar ya Pak.';
          }

          this.triggerGreeting(agent, ox, oz, greetLine);
        }
      });
    }

    // 2. Staff greet High-Ranking Leaders (AI CEO Mas Raka & Creative Director Mbak Nadia) when passing by!
    this.agents.forEach((agent, id) => {
      if (id === 'ai-ceo' || agent.leaderGreetCooldown > 0) return;
      if (agent.phase === 'at_target' && agent.kind === 'prayer') return;
      if (agent.speechTimer > 1.5) return; // Don't overwrite a greeting that just popped up

      const pos = agent.instance.group.position;
      if (ceoAgent) {
        const cx = ceoAgent.instance.group.position.x;
        const cz = ceoAgent.instance.group.position.z;
        if (Math.hypot(pos.x - cx, pos.z - cz) < 2.65) {
          const line = LEADER_APPROACH_GREETINGS[id]?.toCeo;
          if (line) {
            agent.leaderGreetCooldown = 32;
            this.triggerGreeting(agent, cx, cz, line);
            if (ceoAgent.speechTimer <= 0.2 && ceoAgent.leaderGreetCooldown <= 0) {
              ceoAgent.leaderGreetCooldown = 18;
              const replies = LEADER_REPLIES['ai-ceo'];
              this.triggerGreeting(
                ceoAgent,
                pos.x,
                pos.z,
                replies[Math.floor(Math.random() * replies.length)],
              );
            }
            return;
          }
        }
      }

      if (cdAgent && id !== 'creative-director') {
        const dx = cdAgent.instance.group.position.x;
        const dz = cdAgent.instance.group.position.z;
        if (Math.hypot(pos.x - dx, pos.z - dz) < 2.5) {
          const line = LEADER_APPROACH_GREETINGS[id]?.toCd;
          if (line) {
            agent.leaderGreetCooldown = 32;
            this.triggerGreeting(agent, dx, dz, line);
            if (cdAgent.speechTimer <= 0.2 && cdAgent.leaderGreetCooldown <= 0) {
              cdAgent.leaderGreetCooldown = 18;
              const replies = LEADER_REPLIES['creative-director'];
              this.triggerGreeting(
                cdAgent,
                pos.x,
                pos.z,
                replies[Math.floor(Math.random() * replies.length)],
              );
            }
          }
        }
      }
    });
  }

  public step(dt: number) {
    this.uiNotifyAccum += dt;
    this.greetCheckAccum += dt;

    if (this.greetCheckAccum >= 0.25) {
      this.greetCheckAccum = 0;
      this.checkProximityGreetings();
    }

    this.agents.forEach((agent) => {
      agent.idleTime += dt;
      if (agent.ownerGreetCooldown > 0) agent.ownerGreetCooldown -= dt;
      if (agent.leaderGreetCooldown > 0) agent.leaderGreetCooldown -= dt;

      if (agent.greetTimer > 0) {
        agent.greetTimer -= dt;
        if (agent.greetTimer <= 0) {
          agent.headLookYaw = 0;
        }
      }

      if (agent.speechTimer > 0) {
        agent.speechTimer -= dt;
        if (agent.speechTimer <= 0) {
          agent.speechText = null;
        }
      }

      const grp = agent.instance.group;
      const profile = agent.instance.profile;
      const greetNod =
        agent.greetTimer > 1.2 ? (2.4 - agent.greetTimer) / 1.2 : 0;

      if (agent.phase === 'home') {
        agent.curSpeed = 0;
        agent.cooldownTimer -= dt;
        const homeSeated = Boolean(agent.homeSeat);
        agent.instance.applyPose({
          seated: homeSeated,
          seatedActivity: agent.homeSeat?.activity || 'typing',
          seatOffsetY: agent.homeSeat?.seatOffsetY || 0,
          walkPhase: 0,
          walkSpeedWeight: 0,
          carryingDoc: false,
          idleTime: agent.idleTime,
          headLookYaw: agent.headLookYaw,
          greetNod,
          dt,
        });

        if (agent.cooldownTimer <= 0) {
          const pool = ROUTINE_POOL[profile.id];
          if (pool && pool.length > 0) {
            const pick = pool[Math.floor(Math.random() * pool.length)];
            this.startRoutine(agent, pick);
          } else {
            agent.cooldownTimer = 18;
          }
        }
      } else if (agent.phase === 'to_target' || agent.phase === 'returning') {
        const targetPt = agent.waypoints[agent.waypointIdx];
        if (!targetPt) {
          agent.curSpeed = 0;
          if (agent.phase === 'to_target') {
            agent.phase = 'at_target';
            agent.actionPhaseTime = 0;
            if (agent.prayerStage === 'wudhu') {
              agent.statusText = 'Sedang berwudhu di Mushola';
            } else if (agent.prayerStage === 'sholat') {
              agent.statusText = 'Sedang sholat di Mushola';
            }
            if (agent.activeSeat) {
              grp.position.set(
                agent.activeSeat.position[0],
                0.02,
                agent.activeSeat.position[1],
              );
              grp.rotation.y = agent.activeSeat.rotationY;
            }
            if (agent.arriveSpeech) {
              agent.speechText = agent.arriveSpeech;
              agent.speechTimer = 6.0;
              this.pushFeed(
                profile.id,
                profile.name,
                agent.kind,
                agent.arriveSpeech,
              );
            }
          } else {
            grp.position.set(...profile.position);
            grp.rotation.y = profile.rotationY;
            agent.phase = 'home';
            agent.kind = 'working';
            agent.carryingDoc = false;
            agent.statusText = agent.homeSeat
              ? agent.homeSeat.activityLabel
              : 'Fokus bekerja di pos';
            agent.cooldownTimer = 16 + Math.random() * 16;
          }
          return;
        }

        const dx = targetPt[0] - grp.position.x;
        const dz = targetPt[1] - grp.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist < 0.16) {
          agent.waypointIdx += 1;
        } else {
          // Smooth human walk speed ramp (decelerate softly near destination)
          const isFinalSeg = agent.waypointIdx === agent.waypoints.length - 1;
          const desiredSpeed =
            isFinalSeg && dist < 0.75
              ? THREE.MathUtils.clamp(dist * 1.9, 0.55, 1.45)
              : 1.48;
          agent.curSpeed = THREE.MathUtils.damp(agent.curSpeed, desiredSpeed, 7, dt);

          const stepDist = Math.min(dist, agent.curSpeed * dt);
          let nextX = grp.position.x + (dx / dist) * stepDist;
          let nextZ = grp.position.z + (dz / dist) * stepDist;

          // Gentle personal-space separation from other characters & Siddik
          if (this.ownerInstance) {
            const odx = nextX - this.ownerInstance.group.position.x;
            const odz = nextZ - this.ownerInstance.group.position.z;
            const od = Math.hypot(odx, odz);
            if (od > 0.001 && od < 0.78) {
              const push = (0.78 - od) * 0.45;
              nextX += (odx / od) * push;
              nextZ += (odz / od) * push;
            }
          }
          this.agents.forEach((other, otherId) => {
            if (otherId === profile.id) return;
            const odx = nextX - other.instance.group.position.x;
            const odz = nextZ - other.instance.group.position.z;
            const od = Math.hypot(odx, odz);
            if (od > 0.001 && od < 0.68) {
              const push = (0.68 - od) * 0.35;
              nextX += (odx / od) * push;
              nextZ += (odz / od) * push;
            }
          });

          // Skip obstacle clamping only on the final <0.85m return into the chair
          const dockingIntoChair =
            agent.phase === 'returning' &&
            Boolean(agent.homeSeat) &&
            isFinalSeg &&
            dist < 0.95;
          if (!dockingIntoChair) {
            const [safeX, safeZ] = resolveCharacterObstacles(nextX, nextZ, 0.27);
            nextX = safeX;
            nextZ = safeZ;
          }

          grp.position.x = nextX;
          grp.position.z = nextZ;

          const desiredYaw = Math.atan2(dx, dz);
          let diff = desiredYaw - grp.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          grp.rotation.y += diff * Math.min(1, dt * 7.5);

          agent.walkCycle += dt * (4.6 * agent.curSpeed);
          agent.instance.applyPose({
            seated: false,
            walkPhase: agent.walkCycle,
            walkSpeedWeight: THREE.MathUtils.clamp(agent.curSpeed / 1.48, 0, 1),
            carryingDoc: agent.carryingDoc,
            idleTime: agent.idleTime,
            headLookYaw: agent.headLookYaw,
            greetNod,
            dt,
          });
        }
      } else if (agent.phase === 'at_target') {
        agent.curSpeed = 0;
        const targetSeat = agent.activeSeat;
        if (targetSeat) {
          grp.position.x = THREE.MathUtils.damp(
            grp.position.x,
            targetSeat.position[0],
            10,
            dt,
          );
          grp.position.z = THREE.MathUtils.damp(
            grp.position.z,
            targetSeat.position[1],
            10,
            dt,
          );
          let diff = targetSeat.rotationY - grp.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          grp.rotation.y += diff * Math.min(1, dt * 8);

          agent.instance.applyPose({
            seated: true,
            seatedActivity: targetSeat.activity,
            seatOffsetY: targetSeat.seatOffsetY,
            walkPhase: 0,
            walkSpeedWeight: 0,
            carryingDoc: false,
            idleTime: agent.idleTime,
            headLookYaw: agent.headLookYaw,
            greetNod,
            dt,
          });
        } else {
          if (agent.arriveYaw !== null) {
            let diff = agent.arriveYaw - grp.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            grp.rotation.y += diff * Math.min(1, dt * 6);
          }

          if (
            agent.prayerStage === 'wudhu' ||
            agent.prayerStage === 'sholat'
          ) {
            agent.actionPhaseTime += dt;
            agent.instance.applyPose({
              seated: false,
              walkPhase: 0,
              walkSpeedWeight: 0,
              carryingDoc: false,
              idleTime: agent.idleTime,
              headLookYaw: 0,
              greetNod: 0,
              actionMode: agent.prayerStage,
              actionPhaseTime: agent.actionPhaseTime,
              dt,
            });
          } else {
            agent.instance.applyPose({
              seated: false,
              walkPhase: 0,
              walkSpeedWeight: 0,
              carryingDoc: agent.carryingDoc,
              idleTime: agent.idleTime,
              headLookYaw: agent.headLookYaw,
              greetNod,
              dt,
            });
          }
        }

        agent.waitTimer -= dt;
        if (agent.waitTimer <= 0) {
          if (agent.prayerStage === 'wudhu') {
            const slot = agent.prayerSlotIdx;
            agent.prayerStage = 'sholat';
            agent.actionPhaseTime = 0;
            agent.phase = 'to_target';
            agent.waypoints = [
              [14.95, 3.45],
              [17.35, 3.35],
              [16.35 + slot * 1.0, 2.35],
            ];
            agent.waypointIdx = 0;
            agent.arriveYaw = Math.PI;
            agent.waitTimer = 16.0;
            agent.arriveSpeech = '';
            agent.statusText = 'Menuju sajadah untuk sholat';
            return;
          }

          agent.prayerStage = 'none';
          agent.actionPhaseTime = 0;
          if (targetSeat) {
            grp.position.set(targetSeat.approach[0], 0.02, targetSeat.approach[1]);
          }
          agent.activeSeat = null;
          const cur = grp.position;
          const home = profile.position;
          if (agent.homeSeat) {
            const route = buildWaypointPath(
              cur.x,
              cur.z,
              agent.homeSeat.approach[0],
              agent.homeSeat.approach[1],
            );
            agent.waypoints = [...route, [...agent.homeSeat.position]];
          } else {
            agent.waypoints = buildWaypointPath(cur.x, cur.z, home[0], home[2]);
          }
          agent.waypointIdx = 0;
          agent.phase = 'returning';
          agent.carryingDoc = false;
          agent.statusText = 'Kembali ke pos kerja';
        }
      }
    });

    if (this.uiNotifyAccum >= 0.45) {
      this.uiNotifyAccum = 0;
      this.onUpdateUI?.();
    }
  }

  public getActiveSpeechBubbles(
    camera: THREE.Camera,
    width: number,
    height: number,
  ): SpeechBubbleState[] {
    const result: SpeechBubbleState[] = [];
    this.agents.forEach((agent) => {
      if (!agent.speechText || agent.speechTimer <= 0) return;

      const pos = agent.instance.group.position;
      _projVec.set(pos.x, 1.98, pos.z);
      _projVec.project(camera);

      const inFront = _projVec.z >= -1 && _projVec.z <= 1;
      const sx = ((_projVec.x + 1) / 2) * width;
      const sy = (-(_projVec.y - 1) / 2) * height;
      const onScreen =
        inFront && sx > 70 && sx < width - 70 && sy > 70 && sy < height - 120;

      if (onScreen) {
        result.push({
          characterId: agent.instance.profile.id,
          nickname: agent.instance.profile.nickname,
          text: agent.speechText,
          kind: agent.kind,
          screenX: sx,
          screenY: sy,
          visible: true,
        });
      }
    });

    return result.slice(0, 3);
  }

  public getStatusSnapshots(): Record<string, EmployeeStatusSnapshot> {
    const out: Record<string, EmployeeStatusSnapshot> = {};
    this.agents.forEach((agent, id) => {
      out[id] = {
        characterId: id,
        kind: agent.kind,
        statusText: agent.statusText,
      };
    });
    return out;
  }

  public getFeed(): ActivityFeedItem[] {
    return this.feed;
  }
}
