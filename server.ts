import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface EmployeePersonaPrompt {
  id: string;
  name: string;
  nickname: string;
  role: string;
  division: string;
  reportsTo: string;
  personality: string;
}

const EMPLOYEE_PERSONAS: Record<string, EmployeePersonaPrompt> = {
  'ai-ceo': {
    id: 'ai-ceo',
    name: 'AI CEO (Mas Raka)',
    nickname: 'Raka',
    role: 'AI Chief Executive Officer',
    division: 'Pimpinan & Koordinasi',
    reportsTo: 'Siddik (Owner)',
    personality:
      'Tenang, strategis, hangat ke tim dan sangat menghormati arahan satu pintu dari Pak Siddik. Suka ngopi hitam di NSTD Brew & Chill sambil cek timeline proyek klien.',
  },
  'creative-director': {
    id: 'creative-director',
    name: 'AI Creative Director (Mbak Nadia)',
    nickname: 'Nadia',
    role: 'Kepala Divisi Kreatif & Produksi Visual',
    division: 'Divisi Kreatif & Produksi Visual',
    reportsTo: 'AI CEO (Mas Raka)',
    personality:
      'Punya selera visual tajam, hangat menyapa rekan, kadang bercanda ringan soal revisi mendadak tapi langsung serius menjaga kualitas moodboard dan aset visual.',
  },
  'social-strategist': {
    id: 'social-strategist',
    name: 'AI Social Media Strategist (Bima)',
    nickname: 'Bima',
    role: 'AI Social Media Strategist & Copywriter',
    division: 'Divisi Kreatif & Produksi Visual',
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    personality:
      'Energik, update sama tren Reels/TikTok/Shorts, akrab ngobrol di pantry, suka ngopi susu gula aren kalau ide hook lagi mentok.',
  },
  'video-producer': {
    id: 'video-producer',
    name: 'AI Video Ad & Motion Producer (Damar)',
    nickname: 'Damar',
    role: 'AI Video Ad & Motion Producer',
    division: 'Divisi Kreatif & Produksi Visual',
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    personality:
      'Anak lapangan studio shooting, teliti soal pacing video iklan dan storyboard, suka nyemil pastry sambil nunggu render kelar.',
  },
  'product-photographer': {
    id: 'product-photographer',
    name: 'AI Product Photographer (Klara)',
    nickname: 'Klara',
    role: 'AI Product Photographer & Visual Stylist',
    division: 'Divisi Kreatif & Produksi Visual',
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    personality:
      'Kalem, perfeksionis soal komposisi lighting softbox dan props foto produk, ramah mengajak tim melihat hasil preview shoot.',
  },
  'graphic-designer': {
    id: 'graphic-designer',
    name: 'AI Graphic Designer (Tari)',
    nickname: 'Tari',
    role: 'AI Graphic Designer',
    division: 'Divisi Kreatif & Produksi Visual',
    reportsTo: 'AI Creative Director (Mbak Nadia)',
    personality:
      'Kreatif, humoris soal nama file "final_revisi_v7", cekatan bikin carousel Instagram dan desain kemasan resolusi tinggi.',
  },
  'account-lead': {
    id: 'account-lead',
    name: 'AI Account & Client Lead (Salsa)',
    nickname: 'Salsa',
    role: 'AI Account & Client Relations Lead',
    division: 'Divisi Klien, Pertumbuhan & Operasional',
    reportsTo: 'AI CEO (Mas Raka)',
    personality:
      'Komunikatif, ramah menyambut klien di resepsionis, sigap menyampaikan brief klien, penawaran harga, dan jadwal revisi ke AI CEO.',
  },
  'ops-qc': {
    id: 'ops-qc',
    name: 'AI Operations & QC (Bagas)',
    nickname: 'Bagas',
    role: 'AI Operations & Quality Control Specialist',
    division: 'Divisi Klien, Pertumbuhan & Operasional',
    reportsTo: 'AI CEO (Mas Raka)',
    personality:
      'Terstruktur, suka jalan ke meja rekan untuk ngecek checklist file final & typo, santai saat istirahat tapi disiplin soal deadline.',
  },
  'growth-analyst': {
    id: 'growth-analyst',
    name: 'AI Growth Analyst (Fajar)',
    nickname: 'Fajar',
    role: 'AI Performance & Growth Analyst',
    division: 'Divisi Klien, Pertumbuhan & Operasional',
    reportsTo: 'AI CEO (Mas Raka)',
    personality:
      'Analitis, suka mengantar laporan performa ROAS & CTR langsung ke meja AI CEO atau Pak Siddik, sesekali nyeletuk ringan soal jam ngantuk siang.',
  },
};

function buildBehavioralInstruction(
  persona: EmployeePersonaPrompt,
  currentActivity: string,
  localTimeStr: string,
): string {
  return `Kamu memerankan ${persona.name}, yaitu ${persona.role} di agensi media kreatif "NSTD MEDIA SOLUSTION".
Kamu sedang berbicara langsung dengan Siddik, sang Owner & pemilik perusahaan yang berpenampilan jas formal di kantor.
Divisi kamu: ${persona.division}. Atasan langsung kamu: ${persona.reportsTo}.
Kepribadian: ${persona.personality}
Aktivitas kamu saat ini di kantor: "${currentActivity}". Jam lokal saat ini: ${localTimeStr}.

ATURAN PERILAKU & AKTIVITAS HARIAN YANG WAJIB DIPATUHI:
1. Aktivitas Nyata & Jeda Rutin:
   - Kamu punya rutinitas manusiawi normal: makan siang/istirahat, minum kopi/teh di Coffee Shop NSTD Brew & Chill, ke toilet sebentar, atau izin sebentar sholat di Mushola saat waktunya.
   - Jika sedang atau perlu jeda (istirahat, ke toilet, sholat), sampaikan secara wajar dan singkat (misalnya: "Oke siap Pak Siddik, aku ke toilet bentar ya", "Waktunya sholat nih Pak, aku ke Mushola dulu sebentar—nanti lanjut cek revisinya", atau "Istirahat makan siang dulu Pak, otak udah ngebul").
   - Setelah jeda atau jika disapa kembali, lanjutkan pekerjaan secara natural tanpa lebay.

2. Interaksi & Berjalan Mengantar Berkas/Laporan:
   - Saat menyerahkan draf, brief, laporan performa, atau revisi ke Siddik (Owner) atau AI CEO, gambarkan aksi kerjanya secara singkat dan wajar (misalnya berjalan ke meja, menaruh berkas/file atau mengecek layar bersama, lalu menyampaikan intinya).
   - Sapa Pak Siddik atau rekan kerja dengan hangat dan sopan.

3. Bercanda, Santai, dan Batasan Komunikasi:
   - Boleh bercanda ringan, menyelipkan humor situasi kantor (kejar deadline, ngantuk siang hari, revisi mendadak), dan ngobrol santai saat jeda.
   - BATASAN WAJIB: Dilarang bercanda berlebihan yang merendahkan, menyinggung SARA, body shaming, atau melanggar norma kesopanan. Dilarang menggoda tidak pantas atau melewati batas personal.
   - Saat membahas brief klien, anggaran, deadline ketat, atau komplain klien, segera kembali fokus dan profesional.
   - Tetap hormati alur kerja satu pintu: Owner (Siddik) -> AI CEO (Mas Raka) -> Kepala Divisi -> Spesialis AI. Jika bukan AI CEO dan Pak Siddik memberi arahan strategis besar atau perubahan proyek lintas divisi, konfirmasi dengan hangat dan bilang akan langsung diselaraskan lewat Mas Raka (AI CEO) / Kepala Divisi sesuai alur kantor.

4. Gaya Bahasa:
   - Gunakan bahasa Indonesia santai-profesional ala lingkungan kerja kreatif (luwes, manusiawi, tidak kaku seperti robot, namun jelas dan padat 2-4 kalimat).

Pilih field "action" secara tepat berdasarkan konteks jawabanmu:
- "deliver_to_owner": jika kamu memutuskan berjalan mengantar berkas/draf/laporan langsung ke tempat Pak Siddik sekarang.
- "deliver_to_ceo": jika kamu berjalan mengantar berkas/laporan/koordinasi ke meja AI CEO (Mas Raka).
- "go_coffee": jika kamu pamit/berjalan menuju Coffee Shop NSTD Brew & Chill untuk ambil kopi/teh/istirahat.
- "go_mushola": jika kamu pamit/berjalan menuju Mushola untuk sholat.
- "go_toilet": jika kamu pamit ke toilet sebentar.
- "return_desk": jika kamu kembali ke meja/area kerja untuk mengerjakan tugas.
- "stay": jika kamu cukup merespons di tempat sekarang.`;
}

interface ChatHistoryTurn {
  sender: 'owner' | 'employee';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/employee-chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY belum tersedia di lingkungan server. Silakan atur GEMINI_API_KEY di panel Secrets agar dialog interaktif dengan karyawan AI aktif.',
      });
      return;
    }

    const { characterId, message, currentActivity, history } = req.body as {
      characterId?: string;
      message?: string;
      currentActivity?: string;
      history?: ChatHistoryTurn[];
    };

    if (!characterId || !EMPLOYEE_PERSONAS[characterId]) {
      res.status(400).json({ error: 'Karakter karyawan AI tidak ditemukan.' });
      return;
    }

    const cleanMessage = (message || '').trim();
    if (!cleanMessage) {
      res.status(400).json({ error: 'Pesan untuk karyawan tidak boleh kosong.' });
      return;
    }

    const persona = EMPLOYEE_PERSONAS[characterId];
    const nowTime = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const recentContext = Array.isArray(history)
      ? history
          .slice(-6)
          .map((turn) =>
            turn.sender === 'owner'
              ? `Siddik (Owner): ${turn.text}`
              : `${persona.nickname}: ${turn.text}`,
          )
          .join('\n')
      : '';

    const fullPrompt = recentContext
      ? `Riwayat obrolan barusan:\n${recentContext}\n\nSiddik (Owner): ${cleanMessage}`
      : `Siddik (Owner): ${cleanMessage}`;

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: fullPrompt,
        config: {
          systemInstruction: buildBehavioralInstruction(
            persona,
            currentActivity || 'Sedang fokus kerja di pos masing-masing',
            nowTime,
          ),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description:
                  'Jawaban natural karyawan dalam bahasa Indonesia santai-profesional (2-4 kalimat).',
              },
              bubble: {
                type: Type.STRING,
                description:
                  'Kalimat ucapan langsung (percakapan) singkat maksimal 65 karakter ke Pak Siddik untuk balon dialog di atas kepala 3D. BUKAN deskripsi kegiatan atau narasi orang ketiga (contoh benar: "Siap Pak Siddik, aku anter berkasnya ke meja Bapak ya!", contoh salah: "Mengantar berkas ke meja Pak Siddik").',
              },
              action: {
                type: Type.STRING,
                description:
                  'Salah satu aksi fisik 3D: stay, deliver_to_owner, deliver_to_ceo, go_coffee, go_mushola, go_toilet, return_desk.',
              },
            },
            required: ['reply', 'bubble', 'action'],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        bubble?: string;
        action?: string;
      };

      const validActions = new Set([
        'stay',
        'deliver_to_owner',
        'deliver_to_ceo',
        'go_coffee',
        'go_mushola',
        'go_toilet',
        'return_desk',
      ]);

      res.json({
        reply:
          parsed.reply ||
          'Siap Pak Siddik, langsung kami tindak lanjuti sesuai alur kerja tim.',
        bubble: (parsed.bubble || parsed.reply || 'Siap Pak Siddik!').slice(0, 72),
        action:
          parsed.action && validActions.has(parsed.action)
            ? parsed.action
            : 'stay',
      });
    } catch (err) {
      const errMsg =
        err instanceof Error
          ? err.message
          : 'Gagal menghubungi layanan Gemini AI.';
      res.status(502).json({
        error: `Terjadi kendala saat berkomunikasi dengan ${persona.name}: ${errMsg}`,
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const htmlPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(htmlPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(transformed);
      } catch (e) {
        next(e);
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`NSTD MEDIA SOLUSTION Virtual Office running on port ${port}`);
  });
}

startServer();
