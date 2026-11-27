export type ZoneId =
  | 'overview'
  | 'gate'
  | 'reception'
  | 'studio'
  | 'podcast'
  | 'workspace'
  | 'meeting'
  | 'coffeeshop'
  | 'mushola'
  | 'lounge'
  | 'director'
  | 'floorplan';

export type LightingMood = 'day' | 'sunset' | 'night';

export type NavigationMode = 'orbit' | 'walk';

export interface ZoneDefinition {
  id: ZoneId;
  label: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  highlights: string[];
  capacity: string;
  areaSqm: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  walkSpawn?: [number, number, number];
  walkYaw?: number;
}

export const OFFICE_ZONES: ZoneDefinition[] = [
  {
    id: 'overview',
    label: 'Ikhtisar Kantor',
    shortLabel: 'Ikhtisar',
    subtitle: 'Markas Terpadu NSTD MEDIA SOLUSTION',
    description:
      'Tampilan menyeluruh fasilitas kantor lengkap NSTD MEDIA SOLUSTION: gerbang berlogo, resepsionis, studio shooting produksi video, studio podcast, ruang kerja, coffee shop, mushola, ruang santai, ruang training, dan ruang direktur.',
    highlights: [
      'Gerbang depan & lobi resepsionis berlogo NSTD MEDIA SOLUSTION',
      'Studio shooting video content lengkap dengan green screen & dolly track',
      'Fasilitas lengkap karyawan: Coffee Shop, Mushola, Ruang Santai, & Wellness',
    ],
    capacity: '60+ Kapasitas Tim',
    areaSqm: '780 m²',
    cameraPos: [0, 24.5, 31.5],
    cameraTarget: [0, 0.6, 0.4],
  },
  {
    id: 'gate',
    label: 'Gerbang Utama',
    shortLabel: 'Gerbang Utama',
    subtitle: 'Pintu Masuk & Fasad Depan Office',
    description:
      'Portal gerbang utama dengan kanopi arsitektural, papan nama bercahaya NSTD MEDIA SOLUSTION, tugu penanda perusahaan, serta pintu kaca ganda menuju lobi.',
    highlights: [
      'Papan logo utama NSTD MEDIA SOLUSTION di kanopi gerbang',
      'Monolith pylon sign di sisi plaza masuk',
      'Pintu kaca ganda dengan logo stiker terukir',
    ],
    capacity: 'Akses Tamu & Karyawan',
    areaSqm: '110 m² Plaza',
    cameraPos: [2.2, 2.4, 20.6],
    cameraTarget: [0, 2.65, 12.6],
    walkSpawn: [0, 1.65, 16.5],
    walkYaw: 0,
  },
  {
    id: 'reception',
    label: 'Resepsionis',
    shortLabel: 'Resepsionis',
    subtitle: 'Meja Resepsionis & Latar Logo Perusahaan',
    description:
      'Area penyambutan tamu utama dengan meja resepsionis marmer-kayu, lounge tunggu, dan dinding latar panel kayu walnut yang menampilkan logo NSTD MEDIA SOLUSTION.',
    highlights: [
      'Logo NSTD MEDIA SOLUSTION terpasang di belakang meja resepsionis',
      'Dinding slat kayu walnut dengan pencahayaan halo hangat',
      'Sofa lounge tamu & meja kopi travertine',
    ],
    capacity: '2 Resepsionis · 6 Tamu',
    areaSqm: '66 m²',
    cameraPos: [0.3, 1.95, 5.95],
    cameraTarget: [0, 1.65, 0.65],
    walkSpawn: [0, 1.65, 5.6],
    walkYaw: 0,
  },
  {
    id: 'studio',
    label: 'Studio Shooting & Produksi Video',
    shortLabel: 'Studio Shooting',
    subtitle: 'Soundstage Konten Video, Green Screen & Editing',
    description:
      'Studio produksi konten video profesional lengkap dengan panggung cyclorama, sudut chroma-key green screen, rangka lampu truss gantung, rel dolly kamera, monitor director village, ruang rias talent, dan ruang kontrol editing.',
    highlights: [
      'Cyclorama putih & sudut green screen dengan marker tracking VFX',
      'Kamera sinema di atas rel dolly, boom mic, & truss lighting overhead',
      'Meja rias talent, rak wardrobe, & ruang kontrol pascaproduksi',
    ],
    capacity: '10 Kru & Talent',
    areaSqm: '190 m²',
    cameraPos: [-6.6, 5.4, 0.2],
    cameraTarget: [-14.2, 1.2, -6.8],
    walkSpawn: [-7.2, 1.65, -4.0],
    walkYaw: Math.PI / 2,
  },
  {
    id: 'podcast',
    label: 'Studio Podcast & Audio',
    shortLabel: 'Podcast',
    subtitle: 'Ruang Rekaman Audio & Siaran Digital',
    description:
      'Booth akustik kedap suara dengan panel peredam, meja siaran bundar 4 mikrofon lengan boom, penanda lampu ON AIR, serta perangkat mixing audio.',
    highlights: [
      'Meja podcast 4 mikrofon broadcast & headphone monitor',
      'Dinding panel akustik kedap suara & lampu penanda ON AIR',
      'Terhubung langsung dengan area studio produksi video',
    ],
    capacity: '4 Pembicara · 1 Operator',
    areaSqm: '24 m²',
    cameraPos: [-2.4, 3.3, -8.2],
    cameraTarget: [-2.5, 1.1, -11.5],
    walkSpawn: [-2.5, 1.65, -9.2],
    walkYaw: 0,
  },
  {
    id: 'workspace',
    label: 'Ruang Kerja Terbuka',
    shortLabel: 'Ruang Kerja',
    subtitle: 'Zona Kreatif & Kolaborasi Tim',
    description:
      'Dua klaster meja kerja ergonomis berkapasitas 8 stasiun kerja dual-monitor untuk tim kreatif, pengembang, dan strategi digital, dilengkapi pulau kolaborasi cepat.',
    highlights: [
      '8 workstation dual-monitor dengan partisi akustik',
      'Meja diskusi cepat di pusat koridor kerja',
      'Akses mudah ke studio, coffee shop, dan ruang santai',
    ],
    capacity: '8 Workstation Aktif',
    areaSqm: '116 m²',
    cameraPos: [0.8, 5.8, 1.6],
    cameraTarget: [0.5, 0.8, -5.0],
    walkSpawn: [0.5, 1.65, -0.5],
    walkYaw: 0,
  },
  {
    id: 'meeting',
    label: 'Ruang Rapat Utama',
    shortLabel: 'Ruang Rapat',
    subtitle: 'Boardroom & Presentasi Klien',
    description:
      'Ruang rapat berpartisi kaca akustik dengan meja konferensi kayu ek untuk 8 orang dan layar presentasi 4K untuk pitch klien maupun koordinasi proyek.',
    highlights: [
      'Meja konferensi 8 kursi dengan lampu gantung linear',
      'Layar presentasi NSTD MEDIA SOLUSTION',
      'Partisi kaca berbingkai aluminium hitam',
    ],
    capacity: '8 Kursi Rapat',
    areaSqm: '48 m²',
    cameraPos: [-6.1, 3.8, 7.6],
    cameraTarget: [-9.8, 1.1, 3.4],
    walkSpawn: [-6.2, 1.65, 3.5],
    walkYaw: Math.PI / 2,
  },
  {
    id: 'coffeeshop',
    label: 'Coffee Shop Karyawan',
    shortLabel: 'Coffee Shop',
    subtitle: 'NSTD Brew & Chill · Area Istirahat',
    description:
      'Kafe internal bergaya modern untuk karyawan beristirahat, lengkap dengan bar espresso, etalase pastry, papan menu, meja bar tinggi, sofa booth, dan meja bistro.',
    highlights: [
      'Bar espresso profesional dengan etalase roti & papan menu NSTD',
      'Sofa booth nyaman & meja bistro di dekat jendela depan',
      'Kursi bar tinggi & pencahayaan kafe hangat',
    ],
    capacity: '16 Kursi Kafe',
    areaSqm: '48 m²',
    cameraPos: [5.9, 3.6, 7.4],
    cameraTarget: [9.6, 1.1, 3.2],
    walkSpawn: [6.4, 1.65, 3.5],
    walkYaw: -Math.PI / 2,
  },
  {
    id: 'mushola',
    label: 'Area Mushola & Wudhu',
    shortLabel: 'Mushola',
    subtitle: 'Ruang Ibadah Tenang & Tempat Wudhu',
    description:
      'Area ibadah khusus karyawan yang tenang dan bersih di sayap timur depan, dilengkapi area tempat wudhu terpisah, rak sepatu, karpet sajadah nyaman, mihrab berarsitektur kayu, serta rak perlengkapan sholat.',
    highlights: [
      'Karpet sajadah hijau zamrud dengan garis shaf rapi',
      'Dinding mihrab kayu hangat menghadap kiblat',
      'Area wudhu terpisah, rak sepatu, & lemari perlengkapan ibadah',
    ],
    capacity: '12 Jamaah',
    areaSqm: '36 m²',
    cameraPos: [16.5, 4.4, 8.2],
    cameraTarget: [16.5, 1.0, 3.4],
    walkSpawn: [14.2, 1.65, 3.5],
    walkYaw: -Math.PI / 2,
  },
  {
    id: 'lounge',
    label: 'Ruang Santai, Training & Wellness',
    shortLabel: 'Ruang Santai',
    subtitle: 'Hiburan Karyawan, Lokakarya & Ruang Kesehatan',
    description:
      'Zona rekreasi dan kesejahteraan karyawan di bagian belakang dan sayap timur: meja biliar, sudut TV & beanbag, ruang lokakarya/training tim, loker pribadi, serta ruang istirahat kesehatan (wellness room).',
    highlights: [
      'Meja biliar, sudut game TV, & kursi beanbag santai',
      'Ruang training/workshop kreatif di sayap timur belakang',
      'Ruang kesehatan (wellness) & loker penyimpanan karyawan',
    ],
    capacity: '18+ Karyawan',
    areaSqm: '108 m²',
    cameraPos: [4.2, 4.4, -7.8],
    cameraTarget: [3.6, 0.9, -11.5],
    walkSpawn: [3.5, 1.65, -9.2],
    walkYaw: 0,
  },
  {
    id: 'director',
    label: 'Ruang Direktur',
    shortLabel: 'Direktur',
    subtitle: 'Ruang Eksekutif & Pimpinan',
    description:
      'Ruang kerja privat di sayap timur dengan lantai parket kayu, meja eksekutif bentuk-L, kursi tamu, dan rak buku arsip perusahaan.',
    highlights: [
      'Meja eksekutif L-shape kayu walnut & kursi kulit',
      'Dua kursi konsultasi tamu & rak arsip penuh',
      'Dinding kaca menghadap area kerja tim',
    ],
    capacity: '1 Eksekutif · 2 Tamu',
    areaSqm: '68 m²',
    cameraPos: [6.8, 4.1, -0.5],
    cameraTarget: [10.2, 1.1, -5.2],
    walkSpawn: [7.2, 1.65, -2.5],
    walkYaw: -Math.PI / 2,
  },
  {
    id: 'floorplan',
    label: 'Denah Atas',
    shortLabel: 'Denah Atas',
    subtitle: 'Tampak Atas Arsitektural (Top-Down)',
    description:
      'Proyeksi tampak atas seluruh kompleks kantor NSTD MEDIA SOLUSTION untuk melihat distribusi ruang produksi video, area ibadah, coffee shop, dan fasilitas karyawan.',
    highlights: [
      'Sayap barat dikhususkan untuk ruang rapat & studio shooting produksi video',
      'Poros tengah menghubungkan gerbang, resepsionis, kerja, podcast, & ruang santai',
      'Sayap timur mencakup coffee shop, mushola, ruang direktur, wellness, & training',
    ],
    capacity: 'Seluruh Kompleks Lantai 1',
    areaSqm: '780 m²',
    cameraPos: [0, 39.0, 1.5],
    cameraTarget: [0, 0, 0.5],
  },
];
