import { ZoneId } from './types';

export type DivisionId = 'leadership' | 'creative' | 'growth';

export type OutfitVariant =
  | 'owner-suit'
  | 'ceo-blazer'
  | 'creative-director'
  | 'social-strategist'
  | 'video-producer'
  | 'photographer'
  | 'graphic-designer'
  | 'account-lead'
  | 'ops-qc'
  | 'growth-analyst';

export interface CharacterProfile {
  id: string;
  name: string;
  nickname: string;
  role: string;
  shortRole: string;
  division: DivisionId;
  divisionLabel: string;
  level: number; // 0 = Owner, 1 = AI CEO, 2 = Division Lead, 3 = Specialist
  reportsTo: string | null;
  outfit: OutfitVariant;
  outfitLabel: string;
  pose: 'standing' | 'seated';
  zoneId: ZoneId;
  position: [number, number, number];
  rotationY: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  responsibilities: string[];
  accentHex: string;
  hairColor: number;
  skinTone: number;
  hasGlasses?: boolean;
  prop?: 'briefcase' | 'tablet' | 'camera' | 'headphones' | 'clipboard' | 'none';
}

export const AGENCY_CHARACTERS: CharacterProfile[] = [
  {
    id: 'owner',
    name: 'Siddik (Owner)',
    nickname: 'Siddik',
    role: 'Owner & Pemilik NSTD MEDIA SOLUSTION',
    shortRole: 'Siddik (Jas)',
    division: 'leadership',
    divisionLabel: 'Pimpinan & Koordinasi',
    level: 0,
    reportsTo: null,
    outfit: 'owner-suit',
    outfitLabel: 'Jas Formal Charcoal · Dasi Amber Emas',
    pose: 'standing',
    zoneId: 'director',
    position: [9.0, 0.02, -4.1],
    rotationY: -0.38,
    cameraPos: [7.6, 1.85, -1.55],
    cameraTarget: [9.0, 1.25, -4.1],
    responsibilities: [
      'Menentukan arah bisnis dan target pendapatan agensi NSTD MEDIA SOLUSTION',
      'Memberikan instruksi utama satu pintu kepada AI CEO (Mas Raka)',
      'Memberikan approval akhir untuk kampanye klien dan keputusan strategis',
    ],
    accentHex: '#F59E0B',
    hairColor: 0x1e1b18,
    skinTone: 0xd9a882,
    prop: 'briefcase',
  },
  {
    id: 'ai-ceo',
    name: 'AI CEO (Mas Raka)',
    nickname: 'Mas Raka',
    role: 'AI Chief Executive Officer',
    shortRole: 'AI CEO · Raka',
    division: 'leadership',
    divisionLabel: 'Pimpinan & Koordinasi',
    level: 1,
    reportsTo: 'Siddik (Owner)',
    outfit: 'ceo-blazer',
    outfitLabel: 'Blazer Navy Eksekutif · Turtleneck',
    pose: 'seated',
    zoneId: 'meeting',
    position: [-7.25, 0.02, 3.4],
    rotationY: -Math.PI / 2,
    cameraPos: [-9.8, 1.85, 5.2],
    cameraTarget: [-7.1, 1.25, 3.4],
    responsibilities: [
      'Menerjemahkan arahan Pak Siddik menjadi brief kampanye terstruktur',
      'Mengatur prioritas proyek klien lintas divisi dan jadwal pengiriman',
      'Menyatukan output Divisi Kreatif & Operasional lalu melapor ringkas ke Pak Siddik',
    ],
    accentHex: '#38BDF8',
    hairColor: 0x26211e,
    skinTone: 0xe2b895,
    prop: 'tablet',
  },
  {
    id: 'creative-director',
    name: 'AI Creative Director (Mbak Nadia)',
    nickname: 'Mbak Nadia',
    role: 'Kepala Divisi Kreatif & Produksi Visual',
    shortRole: 'Creative Dir · Nadia',
    division: 'creative',
    divisionLabel: 'Divisi Kreatif & Produksi Visual',
    level: 2,
    reportsTo: 'AI CEO (Mas Raka)',
    outfit: 'creative-director',
    outfitLabel: 'Jaket Studio Hitam · Kacamata',
    pose: 'standing',
    zoneId: 'workspace',
    position: [0.5, 0.02, -6.1],
    rotationY: 0,
    cameraPos: [0.5, 1.9, -3.5],
    cameraTarget: [0.5, 1.25, -6.1],
    responsibilities: [
      'Mengunci konsep kreatif, moodboard, dan arah gaya visual tim',
      'Menjaga konsistensi visual seluruh aset klien di semua platform',
      'Memimpin 4 spesialis produksi konten dan meninjau kualitas sebelum naik ke AI CEO',
    ],
    accentHex: '#A78BFA',
    hairColor: 0x18181b,
    skinTone: 0xdcb08a,
    hasGlasses: true,
    prop: 'tablet',
  },
  {
    id: 'social-strategist',
    name: 'AI Social Media Strategist (Bima)',
    nickname: 'Bima',
    role: 'AI Social Media Strategist & Copywriter',
    shortRole: 'Social · Bima',
    division: 'creative',
    divisionLabel: 'Divisi Kreatif & Produksi Visual',
    level: 3,
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    outfit: 'social-strategist',
    outfitLabel: 'Kardigan Krem · Kemeja Kasual',
    pose: 'seated',
    zoneId: 'workspace',
    position: [-2.92, 0.02, -2.34],
    rotationY: Math.PI,
    cameraPos: [-3.9, 1.85, -0.8],
    cameraTarget: [-2.92, 1.05, -2.55],
    responsibilities: [
      'Menyusun kalender konten bulanan dan pilar komunikasi brand',
      'Merancang ide hook video pendek (Reels, TikTok, Shorts) dan caption',
      'Melakukan riset tren platform untuk menjaga relevansi audiens',
    ],
    accentHex: '#A78BFA',
    hairColor: 0x3b2820,
    skinTone: 0xe6be9a,
  },
  {
    id: 'video-producer',
    name: 'AI Video Ad Producer (Damar)',
    nickname: 'Damar',
    role: 'AI Video Ad & Motion Producer',
    shortRole: 'Video · Damar',
    division: 'creative',
    divisionLabel: 'Divisi Kreatif & Produksi Visual',
    level: 3,
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    outfit: 'video-producer',
    outfitLabel: 'Rompi Produksi · Headphone Studio',
    pose: 'standing',
    zoneId: 'studio',
    position: [-11.0, 0.02, -2.95],
    rotationY: -Math.PI / 2,
    cameraPos: [-8.6, 1.95, -1.2],
    cameraTarget: [-11.0, 1.25, -2.95],
    responsibilities: [
      'Menyusun storyboard dan naskah iklan produk (UGC, hard selling, sinematik)',
      'Mengarahkan produksi video di soundstage, dolly track, dan green screen',
      'Mengatur arahan editing, pacing, dan motion graphics promosi',
    ],
    accentHex: '#A78BFA',
    hairColor: 0x1c1917,
    skinTone: 0xd4a17a,
    prop: 'headphones',
  },
  {
    id: 'product-photographer',
    name: 'AI Product Photographer (Klara)',
    nickname: 'Klara',
    role: 'AI Product Photographer & Visual Stylist',
    shortRole: 'Foto · Klara',
    division: 'creative',
    divisionLabel: 'Divisi Kreatif & Produksi Visual',
    level: 3,
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    outfit: 'photographer',
    outfitLabel: 'Kemeja Studio · Kamera Produksi',
    pose: 'standing',
    zoneId: 'studio',
    position: [-15.8, 0.02, -2.95],
    rotationY: -Math.PI / 2,
    cameraPos: [-12.6, 1.9, -1.4],
    cameraTarget: [-15.8, 1.25, -2.95],
    responsibilities: [
      'Merancang konsep pemotretan produk komersial dan styling props',
      'Mengatur komposisi pencahayaan softbox & latar cyclorama',
      'Melakukan retouching foto produk berstandar iklan tinggi',
    ],
    accentHex: '#A78BFA',
    hairColor: 0x2d241e,
    skinTone: 0xe3b994,
    prop: 'camera',
  },
  {
    id: 'graphic-designer',
    name: 'AI Graphic Designer (Tari)',
    nickname: 'Tari',
    role: 'AI Graphic Designer',
    shortRole: 'Desain · Tari',
    division: 'creative',
    divisionLabel: 'Divisi Kreatif & Produksi Visual',
    level: 3,
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    outfit: 'graphic-designer',
    outfitLabel: 'Kemeja Overshirt Olive · Kacamata',
    pose: 'seated',
    zoneId: 'workspace',
    position: [-1.28, 0.02, -2.34],
    rotationY: Math.PI,
    cameraPos: [-0.3, 1.85, -0.8],
    cameraTarget: [-1.28, 1.05, -2.55],
    responsibilities: [
      'Merancang feed Instagram, carousel edukasi, dan poster promo',
      'Mendesain kemasan/label produk dan thumbnail berkonversi tinggi',
      'Menyiapkan aset cetak dan digital beresolusi tinggi sesuai brand guideline',
    ],
    accentHex: '#A78BFA',
    hairColor: 0x1f1a17,
    skinTone: 0xdfb28b,
    hasGlasses: true,
  },
  {
    id: 'account-lead',
    name: 'AI Account & Client Lead (Salsa)',
    nickname: 'Salsa',
    role: 'AI Account & Client Relations Lead',
    shortRole: 'Account · Salsa',
    division: 'growth',
    divisionLabel: 'Divisi Klien, Pertumbuhan & Operasional',
    level: 2,
    reportsTo: 'AI CEO (Mas Raka)',
    outfit: 'account-lead',
    outfitLabel: 'Blazer Slate · Kemeja Putih',
    pose: 'seated',
    zoneId: 'reception',
    position: [0.85, 0.02, 1.48],
    rotationY: 0,
    cameraPos: [1.3, 1.85, 4.3],
    cameraTarget: [0.85, 1.1, 1.6],
    responsibilities: [
      'Menyambut klien, menggali brief kebutuhan, dan menyusun paket penawaran',
      'Mengelola komunikasi revisi agar tepat sasaran dan efisien',
      'Menjaga kepuasan dan retensi klien jangka panjang',
    ],
    accentHex: '#10B981',
    hairColor: 0x221d1a,
    skinTone: 0xe7bfa0,
  },
  {
    id: 'ops-qc',
    name: 'AI Operations & QC (Bagas)',
    nickname: 'Bagas',
    role: 'AI Operations & Quality Control Specialist',
    shortRole: 'Ops & QC · Bagas',
    division: 'growth',
    divisionLabel: 'Divisi Klien, Pertumbuhan & Operasional',
    level: 3,
    reportsTo: 'AI CEO (Mas Raka)',
    outfit: 'ops-qc',
    outfitLabel: 'Kemeja Kerja Rapi · Checklist QC',
    pose: 'seated',
    zoneId: 'workspace',
    position: [2.28, 0.02, -2.34],
    rotationY: Math.PI,
    cameraPos: [1.3, 1.85, -0.8],
    cameraTarget: [2.28, 1.05, -2.55],
    responsibilities: [
      'Mengatur jadwal produksi dan menjaga ketepatan deadline setiap divisi',
      'Melakukan quality control (QC) teks, resolusi, dan format file final',
      'Memastikan checklist serah-terima ke klien terpenuhi 100%',
    ],
    accentHex: '#10B981',
    hairColor: 0x171717,
    skinTone: 0xd6a57e,
    prop: 'clipboard',
  },
  {
    id: 'growth-analyst',
    name: 'AI Growth Analyst (Fajar)',
    nickname: 'Fajar',
    role: 'AI Performance & Growth Analyst',
    shortRole: 'Growth · Fajar',
    division: 'growth',
    divisionLabel: 'Divisi Klien, Pertumbuhan & Operasional',
    level: 3,
    reportsTo: 'AI CEO (Mas Raka)',
    outfit: 'growth-analyst',
    outfitLabel: 'Rompi Rajut · Kemeja & Kacamata',
    pose: 'seated',
    zoneId: 'workspace',
    position: [3.92, 0.02, -2.34],
    rotationY: Math.PI,
    cameraPos: [4.9, 1.85, -0.8],
    cameraTarget: [3.92, 1.05, -2.55],
    responsibilities: [
      'Membaca metrik performa konten (views, watch time, CTR, engagement, ROAS)',
      'Mengevaluasi efektivitas hook iklan dan konversi kampanye klien',
      'Memberikan rekomendasi optimasi berbasis data untuk batch produksi berikutnya',
    ],
    accentHex: '#10B981',
    hairColor: 0x2c221c,
    skinTone: 0xe1b690,
    hasGlasses: true,
  },
];
