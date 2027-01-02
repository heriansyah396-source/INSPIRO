/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SupervisionCategory = 'Amat Baik (SB)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (K)';

export interface ManagedAccount {
  id: string;
  email: string;
  password?: string;
  name: string;
  nip: string;
  role: 'pengawas' | 'kepala_sekolah';
  schoolName: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  nama: string;
  nip: string;
  mapel: string;
  kelas: string;
  satuanPendidikan: string;
  telepon?: string;
  email?: string;
  createdAt: string;
}

export interface Principal {
  id: string;
  nama: string;
  nip: string;
  pangkatGolongan?: string; // e.g. 'Pembina Tk. I (IV/b)', 'Pembina (IV/a)'
  satuanPendidikan: string;
  npsn?: string;
  telepon?: string;
  email?: string;
  statusSupervisiManajerial: 'Belum Disupervisi' | 'Terjadwal' | 'Selesai';
  skorManajerialTerakhir?: number; // 0 - 100
  predikatManajerial?: 'Amat Baik (A)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (D)';
  fokusManajerial?: string; // e.g. 'Tata Kelola RKAS & PBD Rapor Pendidikan', 'Pengembangan SDM & Kombel Sekolah'
  tanggalSupervisiTerakhir?: string;
  catatanPengawas?: string;
  rekomendasiManajerial?: string;
  nomorSuratKunjungan?: string; // Nomor Surat Keluar Resmi (misal: '421.3 / 118 / DISDIKBUD / PS / 2026')
  documentationPhotos?: ManagerialActivityPhoto[];
  createdAt: string;
  updatedAt?: string;
}

export interface ManagerialActivityPhoto {
  id: string;
  url: string; // base64 data url or image url
  caption: string; // Keterangan foto (misal: "Pemeriksaan SPJ BOSP & Dokumen KOSP bersama Kepala Sekolah")
  takenAt?: string; // Tanggal kegiatan (YYYY-MM-DD)
  category?: string; // Kategori bukti fisik
}

export interface PreObservationData {
  tujuanPembelajaran: string;
  pemetaanKebutuhan: string;
  fokusPerilaku: string;
  modelMetode: string;
  mediaAlat: string;
  bentukAsesmen: string;
}

export interface IndicatorDefinition {
  id: number;
  section: 'pendahuluan' | 'inti' | 'penutup';
  sectionTitle: string;
  number: number;
  title: string;
  description: string;
  rubric: {
    1: string;
    2: string;
    3: string;
    4: string;
  };
}

export interface PostObservationData {
  kesanPerasaan: string;
  kesesuaianModul: string;
  kendalaSiswa: string;
  ketercapaianFokus: string;
  rencanaPeningkatan: string;
}

export interface FollowUpPlanItem {
  id: string;
  fokusAspek: string;
  rencanaKegiatan: string;
  waktuTarget: string;
  kriteriaKeberhasilan: string;
}

export interface SupervisionRecord {
  id: string;
  teacherId: string;
  status: 'draft' | 'selesai';
  createdAt: string;
  updatedAt: string;

  // Step 1: Identitas
  identity: {
    namaGuru: string;
    nipGuru: string;
    namaSupervisor: string;
    nipSupervisor: string;
    jabatanSupervisor: string;
    mapel: string;
    kelasSemester: string;
    satuanPendidikan: string;
    hariTanggal: string;
    fokusPerilaku: string;
    materiPokok: string;
    jamPelajaran: string;
    siklus: string;
  };

  // Step 2: Pra-Observasi (6 Pertanyaan)
  praObservasi: PreObservationData;

  // Step 3: Observasi (12 Indikator, 1-4)
  scores: Record<number, number>;
  notes: Record<number, string>;

  // Calculated Values
  totalScore: number;
  finalScore: number;
  category: SupervisionCategory;

  // Step 4: Refleksi / Pasca-Observasi (5 Pertanyaan)
  refleksi: PostObservationData;

  // Step 5: Rencana Tindak Lanjut (Tabel dinamis)
  rtl: FollowUpPlanItem[];
}

export interface AppSettings {
  governmentAgency?: string;
  schoolName: string;
  schoolNpsn: string;
  schoolCity: string;
  schoolAddress: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string; // e.g. 'Penata Tk. I / III.d' atau 'Pembina / IV.a'
  supervisorPangkat?: string; // alias
  pengawasPembinaName: string;
  pengawasPembinaNip: string;
  pengawasPembinaRole?: string;
  pengawasPembinaRank?: string;
  documentDate?: string;
  logoUrl?: string; // Data URL atau path logo Pemkab / Instansi (JPG, PNG)
  logoRightUrl?: string; // Data URL atau path logo kedua / Tut Wuri Handayani / Sekolah (JPG, PNG)
  nomorSuratFormat?: string; // Format pola nomor surat, default: '421.3 / {nomor} / DISDIKBUD / PS / {tahun}'
  nomorSuratAwal?: number; // Nomor urut awal agenda surat keluar (misal: 118)
  nomorSuratKode?: string; // Kode klasifikasi surat dinas (misal: 'DISDIKBUD / PS')
}

export interface AnalysisBreakdown {
  pendahuluan: { total: number; max: number; percentage: number };
  inti: { total: number; max: number; percentage: number };
  penutup: { total: number; max: number; percentage: number };
}

export interface RuleBasedAnalysis {
  strengths: Array<{ id: number; title: string; score: number; comment: string }>;
  growthAreas: Array<{ id: number; title: string; score: number; comment: string }>;
  recommendations: Array<{ category: string; action: string; reference: string }>;
  breakdown: AnalysisBreakdown;
}

// 12 Indikator Kurikulum Merdeka Lengkap
export const OBSERVATION_INDICATORS: IndicatorDefinition[] = [
  // A. Kegiatan Pendahuluan (Indikator 1-3)
  {
    id: 1,
    section: 'pendahuluan',
    sectionTitle: 'A. Kegiatan Pendahuluan',
    number: 1,
    title: 'Pengondisian kelas dan motivasi peserta didik',
    description: 'Menyiapkan fisik dan psikis murid, memimpin doa, mengecek kehadiran, mengaitkan dengan kehidupan nyata dan menghadirkan antusiasme belajar.',
    rubric: {
      1: 'Belum mengondisikan kesiapan murid, memulai tanpa motivasi atau ice breaking bermakna.',
      2: 'Mengondisikan kelas secara formalitas, motivasi minim dan kurang memantik keterlibatan murid.',
      3: 'Mengondisikan suasana belajar dengan ramah, menghadirkan apersepsi dan motivasi yang relevan.',
      4: 'Sangat kondusif, menciptakan suasana aman & nyaman, menghadirkan apersepsi kontekstual yang membangkitkan rasa ingin tahu tinggi.'
    }
  },
  {
    id: 2,
    section: 'pendahuluan',
    sectionTitle: 'A. Kegiatan Pendahuluan',
    number: 2,
    title: 'Asesmen awal kognitif / non-kognitif',
    description: 'Mengidentifikasi kesiapan belajar, emosi, atau pemahaman prasyarat awal murid sebelum masuk ke materi pokok.',
    rubric: {
      1: 'Tidak melakukan asesmen awal atau pemeriksaan prasyarat belajar sama sekali.',
      2: 'Melakukan tanya jawab sepintas tanpa tindak lanjut penyesuaian strategi pembelajaran.',
      3: 'Melakukan asesmen awal terarah dan mencatat gambaran kesiapan belajar murid.',
      4: 'Melakukan asesmen awal yang komprehensif, memanfaatkan hasilnya untuk memetakan kesiapan murid secara adaptif.'
    }
  },
  {
    id: 3,
    section: 'pendahuluan',
    sectionTitle: 'A. Kegiatan Pendahuluan',
    number: 3,
    title: 'Penyampaian tujuan pembelajaran dan cakupan aktivitas',
    description: 'Mengomunikasikan Tujuan Pembelajaran (TP), kriteria ketercapaian (KKTP), dan gambaran alur aktivitas yang akan ditempuh murid.',
    rubric: {
      1: 'Tidak menyampaikan tujuan pembelajaran maupun alur aktivitas kepada murid.',
      2: 'Menyampaikan tujuan sekadar membaca judul materi tanpa kriteria capaian yang jelas.',
      3: 'Menyampaikan tujuan pembelajaran dan garis besar alur kegiatan dengan bahasa yang dipahami murid.',
      4: 'Menyampaikan tujuan pembelajaran, kriteria capaian, manfaat nyata materi, serta skenario belajar secara interaktif.'
    }
  },

  // B. Kegiatan Inti (Indikator 4-9)
  {
    id: 4,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 4,
    title: 'Penguasaan materi esensial secara akurat dan kontekstual',
    description: 'Menyajikan konsep materi esensial secara tepat, bebas miskonsepsi, runtut, dan terhubung dengan dunia keseharian murid.',
    rubric: {
      1: 'Penguasaan konsep lemah, terdapat miskonsepsi atau penyampaian materi membingungkan murid.',
      2: 'Menguasai materi dasar namun bersifat teoritis tekstual tanpa contoh aplikatif kontekstual.',
      3: 'Menguasai materi dengan baik, menjelaskan konsep secara sistematis dan mengaitkan dengan contoh relevan.',
      4: 'Penguasaan materi sangat mendalam, mengaitkan konsep interdisipliner dan isu nyata secara inspiratif tanpa celah miskonsepsi.'
    }
  },
  {
    id: 5,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 5,
    title: 'Pembelajaran berdiferensiasi berdasarkan profil siswa',
    description: 'Memfasilitasi keragaman murid melalui diferensiasi konten, proses (scaffolding/tugas bertingkat), atau produk hasil belajar.',
    rubric: {
      1: 'Pembelajaran bersifat seragam satu arah (one size fits all) tanpa memperhatikan kebutuhan beragam murid.',
      2: 'Mulai mencoba variasi tugas namun diferensiasi belum terarah sesuai pemetaan kebutuhan.',
      3: 'Menerapkan diferensiasi proses/konten dengan memberikan bimbingan khusus pada kelompok yang membutuhkan (scaffolding).',
      4: 'Diferensiasi terintegrasi luwes (konten, proses, produk), setiap kelompok belajar berkembang optimal sesuai ritme kesiapannya.'
    }
  },
  {
    id: 6,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 6,
    title: 'HOTS, berpikir kritis, dan kolaborasi 4C',
    description: 'Memantik pertanyaan tingkat tinggi (C4-C6), menantang murid memecahkan masalah, berargumen, dan bekerja sama aktif.',
    rubric: {
      1: 'Pembelajaran didominasi hafalan (C1-C2), minim interaksi dan tanpa penugasan kolaboratif.',
      2: 'Ada pertanyaan atau diskusi namun masih berfokus pada ingatan/pemahaman dangkal.',
      3: 'Mengajukan pertanyaan pemantik kritis, mengarahkan kerja kelompok dan komunikasi aktif antarmurid.',
      4: 'Mendorong murid bernalar kritis mendalam, merumuskan hipotesis, kolaborasi dinamis, dan mempresentasikan solusi orisinal.'
    }
  },
  {
    id: 7,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 7,
    title: 'Pemanfaatan media IT, alat peraga, atau lingkungan belajar',
    description: 'Mengintegrasikan teknologi informasi digital (TPACK), multimedia, alat peraga konkret, atau lingkungan belajar secara efektif.',
    rubric: {
      1: 'Tidak memanfaatkan media pembelajaran pendukung selain buku teks konvensional.',
      2: 'Menggunakan media/IT sekadar menampilkan teks presentasi statis tanpa interaksi aktif.',
      3: 'Menggunakan media digital/alat peraga secara tepat guna untuk memperjelas konsep visual.',
      4: 'Pemanfaatan media teknologi/lingkungan sangat kaya dan interaktif, meningkatkan keterlibatan langsung seluruh murid.'
    }
  },
  {
    id: 8,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 8,
    title: 'Manajemen kelas dan disiplin positif',
    description: 'Menerapkan kesepakatan kelas yang telah disepakati bersama, restitusi, penguatan positif, tanpa intimidasi atau hukuman merendahkan.',
    rubric: {
      1: 'Kelas kurang terkendali, guru menggunakan teguran negatif bernada intimidatif atau mengabaikan disrupsi.',
      2: 'Mengendalikan kelas dengan pendekatan reaktif, kesepakatan kelas jarang diingatkan.',
      3: 'Mengelola dinamika kelas secara tenang, mengingatkan kesepakatan kelas dan memberi apresiasi atas perilaku positif.',
      4: 'Suasana kelas sangat demokratis dan saling menghargai, murid mandiri mematuhi kesepakatan, restitusi diterapkan secara empatik.'
    }
  },
  {
    id: 9,
    section: 'inti',
    sectionTitle: 'B. Kegiatan Inti',
    number: 9,
    title: 'Integrasi Kompetensi Sosial Emosional (KSE) dan Profil Pelajar Pancasila',
    description: 'Mengembangkan kesadaran diri, manajemen emosi, empati relasional, serta dimensi Profil Pelajar Pancasila (Gotong Royong, Bernalar Kritis, Mandiri).',
    rubric: {
      1: 'Tidak ada perhatian terhadap aspek sosial-emosional murid maupun pembiasaan karakter profil Pancasila.',
      2: 'Menyebutkan nilai karakter sepintas tanpa membimbing praktiknya dalam aktivitas belajar.',
      3: 'Mengintegrasikan latihan kesadaran penuh (mindfulness/STOP) atau pembiasaan karakter gotong royong dan bernalar kritis.',
      4: 'KSE dan nilai Pancasila melekat harmonis dalam setiap tahapan interaksi, murid menunjukkan empati dan kemandirian tinggi.'
    }
  },

  // C. Kegiatan Penutup (Indikator 10-12)
  {
    id: 10,
    section: 'penutup',
    sectionTitle: 'C. Kegiatan Penutup',
    number: 10,
    title: 'Refleksi dan kesimpulan bersama murid',
    description: 'Memberi ruang bagi murid untuk merefleksikan proses belajar, mengungkap perasaan/insight baru, dan merangkum kesimpulan bersama.',
    rubric: {
      1: 'Pembelajaran berakhir tiba-tiba tanpa refleksi atau kesimpulan apapun.',
      2: 'Guru menyimpulkan sendiri secara tergesa-gesa tanpa melibatkan refleksi murid.',
      3: 'Mengajak beberapa murid merangkum materi dan mengutarakan apa yang telah dipelajari.',
      4: 'Refleksi dua arah yang mendalam, murid mandiri menyimpulkan esensi pembelajaran dan mengungkapkan kebermaknaan belajar.'
    }
  },
  {
    id: 11,
    section: 'penutup',
    sectionTitle: 'C. Kegiatan Penutup',
    number: 11,
    title: 'Asesmen formatif akhir sesi',
    description: 'Mengukur ketercapaian tujuan pembelajaran sesi melalui asesmen autentik singkat (exit ticket, kuis pemahaman, rubrik unjuk kerja).',
    rubric: {
      1: 'Tidak ada instrumen evaluasi atau pengecekan ketercapaian pemahaman di akhir sesi.',
      2: 'Hanya bertanya "apakah sudah paham?" secara retoris tanpa bukti asesmen nyata.',
      3: 'Melaksanakan asesmen formatif ringkas (misal: soal singkat / exit ticket) dan mengumpulkan data capaian murid.',
      4: 'Asesmen formatif terukur, cepat, dan akurat, memberikan gambaran konkret pemahaman murid untuk tindak lanjut pertemuan berikutnya.'
    }
  },
  {
    id: 12,
    section: 'penutup',
    sectionTitle: 'C. Kegiatan Penutup',
    number: 12,
    title: 'Umpan balik, pengayaan/remedial, dan tindak lanjut',
    description: 'Memberikan umpan balik konstruktif, apresiasi capaian, menyampaikan rencana remedial/pengayaan, serta informasi materi sesi berikutnya.',
    rubric: {
      1: 'Tidak memberikan umpan balik, menutup pelajaran tanpa arahan tindak lanjut.',
      2: 'Memberikan komentar umum tanpa umpan balik spesifik perbaikan belajar murid.',
      3: 'Memberi apresiasi capaian, umpan balik konstruktif, serta informasi penugasan/sesi selanjutnya.',
      4: 'Umpan balik sangat spesifik dan memberdayakan murid, memberikan jalur pengayaan/remedial yang jelas dan memotivasi murid belajar lanjut.'
    }
  }
];

export const PRE_OBSERVATION_QUESTIONS = [
  {
    key: 'tujuanPembelajaran',
    number: 1,
    label: 'Tujuan Pembelajaran',
    question: 'Apa Tujuan Pembelajaran yang ingin dicapai pada pertemuan ini?',
    helperText: 'Tuliskan Capaian Pembelajaran / Alur Tujuan Pembelajaran (ATP) dan Kriteria Ketercapaian TP (KKTP) yang ditargetkan.',
    placeholder: 'Contoh: Melalui model Problem Based Learning, peserta didik mampu menganalisis operasi hitung bilangan bulat negatif dan menyelesaikan masalah kontekstual dengan tepat.'
  },
  {
    key: 'pemetaanKebutuhan',
    number: 2,
    label: 'Pemetaan Kebutuhan Belajar',
    question: 'Bagaimana pemetaan kebutuhan belajar peserta didik yang dilakukan?',
    helperText: 'Meliputi kesiapan belajar (readiness), minat, serta gaya/profil belajar (visual, auditori, kinestetik).',
    placeholder: 'Contoh: Berdasarkan asesmen diagnostik non-kognitif dan asesmen awal materi sebelumnya, 10 siswa berada pada kelompok perlu intervensi khusus, 16 cakap, dan 6 mahir.'
  },
  {
    key: 'fokusPerilaku',
    number: 3,
    label: 'Area Kompetensi / Fokus Perilaku Target',
    question: 'Apa area kompetensi atau fokus perilaku yang menjadi target pengembangan?',
    helperText: 'Fokus observasi yang disepakati bersama antara supervisor dan guru (merujuk pada indikator PMM / Perdirjen GTK).',
    placeholder: 'Contoh: Penerapan Disiplin Positif (Keteraturan Suasana Kelas) dan Instruksi yang Adaptif melalui scaffolding bertingkat.'
  },
  {
    key: 'modelMetode',
    number: 4,
    label: 'Model, Metode & Langkah Pembelajaran',
    question: 'Model, metode, dan langkah pembelajaran apa yang dirancang?',
    helperText: 'Sintaks model pembelajaran inovatif yang tercantum dalam Modul Ajar (misal: PBL, PjBL, Discovery, Inquiry).',
    placeholder: 'Contoh: Model Problem Based Learning (PBL) dengan metode diskusi kelompok terarah, penugasan diferensiasi LKPD, dan simulasi.'
  },
  {
    key: 'mediaAlat',
    number: 5,
    label: 'Media dan Alat Pembelajaran',
    question: 'Media dan alat pembelajaran apa yang digunakan?',
    helperText: 'Alat peraga konkret, proyektor, presentasi Canva/Slide interaktif, LKPD berjenjang, platform digital (Quizizz/PMM).',
    placeholder: 'Contoh: LKPD bertingkat 3 level, kartu bilangan manipulatif, media tayang proyektor interaktif, dan kuis digital interaktif.'
  },
  {
    key: 'bentukAsesmen',
    number: 6,
    label: 'Bentuk dan Instrumen Asesmen',
    question: 'Bagaimana bentuk dan instrumen asesmen yang disiapkan?',
    helperText: 'Asesmen awal, asesmen formatif saat proses (lembar observasi keterlibatan), dan asesmen formatif akhir sesi.',
    placeholder: 'Contoh: Lembar observasi partisipasi kelompok, rubrik unjuk kerja pemecahan masalah, dan exit ticket 3 soal singkat di akhir sesi.'
  }
];

export const POST_OBSERVATION_QUESTIONS = [
  {
    key: 'kesanPerasaan',
    number: 1,
    label: 'Kesan dan Perasaan Guru',
    question: 'Bagaimana kesan dan perasaan Anda setelah melaksanakan pembelajaran tadi?',
    helperText: 'Refleksi emosional, tingkat kepuasan guru terhadap atmosfer kelas dan respon murid.',
    placeholder: 'Contoh: Sangat bersyukur murid aktif dalam kerja kelompok, suasana kelas lebih kondusif dibandingkan minggu lalu, meski waktu penutup sedikit terasa mepet.'
  },
  {
    key: 'kesesuaianModul',
    number: 2,
    label: 'Kesesuaian dengan Modul Ajar',
    question: 'Apakah proses pembelajaran berjalan sesuai dengan rancangan Modul Ajar yang disusun?',
    helperText: 'Identifikasi bagian mana yang terlaksana penuh dan bagian mana yang memerlukan modifikasi spontan.',
    placeholder: 'Contoh: Secara umum 85% alur PBL terlaksana, modifikasi dilakukan pada tahap presentasi kelompok karena keterbatasan durasi sehingga dipilih 3 kelompok representatif.'
  },
  {
    key: 'kendalaSiswa',
    number: 3,
    label: 'Keberhasilan dan Kendala Siswa',
    question: 'Apa saja keberhasilan yang dicapai dan kendala yang dihadapi peserta didik?',
    helperText: 'Analisis keterlibatan murid dan hambatan spesifik yang dialami kelompok tertentu.',
    placeholder: 'Contoh: Murid kelompok cakap dan mahir sangat antusias memecahkan studi kasus. Kendala ada pada 3 murid kelompok dasar yang masih ragu berhitung tanpa manipulatif.'
  },
  {
    key: 'ketercapaianFokus',
    number: 4,
    label: 'Ketercapaian Fokus Perilaku',
    question: 'Bagaimana ketercapaian fokus perilaku target yang disepakati sebelum observasi?',
    helperText: 'Penilaian mandiri guru terhadap target disiplin positif atau fokus instruksi yang disepakati.',
    placeholder: 'Contoh: Penerapan kesepakatan kelas berhasil menekan distraksi. Murid saling mengingatkan ketika mulai gaduh.'
  },
  {
    key: 'rencanaPeningkatan',
    number: 5,
    label: 'Rencana Peningkatan Kompetensi',
    question: 'Apa rencana perbaikan atau peningkatan kompetensi yang ingin Anda lakukan selanjutnya?',
    helperText: 'Komitmen pengembangan diri, belajar mandiri di PMM, diskusi komunitas praktisi (KKG/MGMP), atau workshop.',
    placeholder: 'Contoh: Mempelajari modul pengelolaan waktu di PMM dan menyiapkan variasi exit ticket digital yang lebih efisien.'
  }
];

// ========================================================================
// PENGELOLAAN PM DI SEKOLAH (PRAKTIK PEDAGOGIS) RUBRIC & REPORTING
// ========================================================================

export type PMLevel = 'sangat_baik' | 'baik' | 'cukup' | 'kurang';

export interface PMDimensionRubric {
  id: string;
  number: number;
  title: string;
  maxPoints: number; // 25 pts
  description: string;
  criteria: {
    sangat_baik: { points: number; text: string };
    baik: { points: number; text: string };
    cukup: { points: number; text: string };
    kurang: { points: number; text: string };
  };
}

export interface PMDimensionScore {
  score: number; // 0 to 25
  level: PMLevel;
  notes: string;
  evidenceNotes: string;
}

export interface PMReport {
  id: string;
  schoolName: string;
  semester: string;
  academicYear: string;
  assessorName: string; // Pengawas or Kepala Sekolah
  assessorRole: string; // 'Pengawas Sekolah' | 'Kepala Sekolah'
  assessorNip: string;
  headmasterName: string;
  headmasterNip: string;
  evalDate: string;

  // 4 Dimensions (Total 100 pts, 25 pts each):
  dimension1: PMDimensionScore; // Kelengkapan Tahapan Supervisi (25 pts)
  dimension2: PMDimensionScore; // Kualitas Data dan Bukti Observasi (25 pts)
  dimension3: PMDimensionScore; // Kualitas Umpan Balik dan Refleksi (25 pts)
  dimension4: PMDimensionScore; // Tindak Lanjut Supervisi (25 pts)

  totalScore: number; // 0 - 100
  predicate: 'Amat Baik (A)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (K)';
  generalNotes: string; // Analisis & Kekuatan Praktik Pedagogis
  recommendation: string; // Rekomendasi Peningkatan Mutu
  interventionPlan: string; // Rencana Intervensi / Coaching / PLC
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

export const PM_RUBRICS: PMDimensionRubric[] = [
  {
    id: 'dim1',
    number: 1,
    title: 'Kelengkapan Tahapan Supervisi',
    maxPoints: 25,
    description: 'Laporan mencakup seluruh tahapan (pra, observasi, pasca) secara lengkap, runtut, dan konsisten.',
    criteria: {
      sangat_baik: {
        points: 25,
        text: 'Laporan mencakup seluruh tahapan (pra-observasi, observasi kelas 12 indikator, dan pasca/refleksi) secara lengkap, runtut, dan konsisten.'
      },
      baik: {
        points: 18.75,
        text: 'Laporan mencakup 3 tahapan supervisi, namun alur dokumentasi ada yang belum runtut atau terdapat bagian refleksi yang kurang konsisten.'
      },
      cukup: {
        points: 12.5,
        text: 'Hanya mencakup 2 tahapan supervisi (misal hanya observasi kelas dan pasca, tanpa tahapan pra-observasi).'
      },
      kurang: {
        points: 6.25,
        text: 'Hanya mencakup 1 tahapan supervisi atau dokumentasi tidak lengkap dan terputus-putus.'
      }
    }
  },
  {
    id: 'dim2',
    number: 2,
    title: 'Kualitas Data dan Bukti Observasi',
    maxPoints: 25,
    description: 'Data sangat lengkap, objektif, berbasis indikator PM, dan menunjukkan praktik nyata di kelas.',
    criteria: {
      sangat_baik: {
        points: 25,
        text: 'Data sangat lengkap, objektif, berbasis indikator PM (Praktik Pedagogis), dan menunjukkan bukti konkret perilaku nyata murid & guru di kelas.'
      },
      baik: {
        points: 18.75,
        text: 'Data lengkap dan objektif berbasis indikator PM, namun bukti catatan deskriptif perilaku masih bersifat umum.'
      },
      cukup: {
        points: 12.5,
        text: 'Data berbasis indikator tetapi kurang objektif atau bukti observasi kelas belum menggambarkan situasi riil secara utuh.'
      },
      kurang: {
        points: 6.25,
        text: 'Data minim, subjektif, tidak berbasis rubrik indikator PM, dan tanpa bukti catatan perilaku kelas.'
      }
    }
  },
  {
    id: 'dim3',
    number: 3,
    title: 'Kualitas Umpan Balik dan Refleksi',
    maxPoints: 25,
    description: 'Umpan balik berbasis data, konstruktif, mendorong refleksi guru, dan berorientasi perbaikan.',
    criteria: {
      sangat_baik: {
        points: 25,
        text: 'Umpan balik berbasis data nyata observasi, konstruktif, dialogis, mendorong refleksi kritis mendalam guru, dan berorientasi perbaikan berkelanjutan.'
      },
      baik: {
        points: 18.75,
        text: 'Umpan balik berbasis data dan konstruktif, namun proses refleksi masih dominan dipandu supervisor (kurang kemandirian guru).'
      },
      cukup: {
        points: 12.5,
        text: 'Umpan balik bersifat satu arah (instruktif), refleksi guru dangkal dan belum menyentuh akar tantangan pembelajaran.'
      },
      kurang: {
        points: 6.25,
        text: 'Umpan balik tidak spesifik atau bersifat menghakimi, tidak ada ruang refleksi bermakna bagi guru.'
      }
    }
  },
  {
    id: 'dim4',
    number: 4,
    title: 'Tindak Lanjut Supervisi',
    maxPoints: 25,
    description: 'Tindak lanjut jelas, spesifik, berkelanjutan (coaching, PLC, perbaikan pembelajaran), dan terukur.',
    criteria: {
      sangat_baik: {
        points: 25,
        text: 'Tindak lanjut jelas, spesifik, berkelanjutan (program coaching rekan sejawat, Komunitas Belajar / PLC, perbaikan pembelajaran), dan terukur dengan target waktu.'
      },
      baik: {
        points: 18.75,
        text: 'Tindak lanjut spesifik dan terarah pada perbaikan pembelajaran, namun variasi kegiatan pendampingan lanjutan belum beragam.'
      },
      cukup: {
        points: 12.5,
        text: 'Rencana tindak lanjut ada namun masih bersifat administratif, belum terintegrasi dengan coaching atau Komunitas Belajar (PLC).'
      },
      kurang: {
        points: 6.25,
        text: 'Tidak ada rencana tindak lanjut yang terukur atau tidak ada komitmen pendampingan pasca supervisi.'
      }
    }
  }
];

export interface SchoolQualityMetrics {
  schoolName: string;
  teacherCount: number;
  supervisedCount: number;
  averageScore: number;
  averagePercentage: number;
  category: SupervisionCategory;
  dimensions: {
    praObservasi: number;
    pendahuluan: number;
    inti: number;
    penutup: number;
    refleksiRtl: number;
  };
  indicatorScores: Record<number, number>; // 1-12 average scale 1-4
  supportTier: 'berbagi' | 'terfokus' | 'intensif';
  supportTierLabel: string;
  recommendedAction: string;
  priorityFocus: string;
  color: string;
}

export interface RegionalQualitySummary {
  totalSchools: number;
  totalTeachers: number;
  totalSupervisions: number;
  regionalAverageScore: number;
  topSchool: { name: string; score: number };
  needSupportSchool: { name: string; score: number };
  regionalBlindspotIndicator: { id: number; title: string; score: number };
  regionalStrengthsIndicator: { id: number; title: string; score: number };
}

export type CycleKey = 's1' | 's2' | 's3' | 'sl';

export interface TeacherCycleDetail {
  key: CycleKey;
  label: string;
  subLabel: string;
  supervision?: SupervisionRecord;
  score: number;
  category: SupervisionCategory;
  isReal: boolean;
  dateStr: string;
  scores: Record<number, number>;
  dimensions: {
    praObservasi: number;
    pendahuluan: number;
    inti: number;
    penutup: number;
    refleksiRtl: number;
  };
}

export type CycleCompareMode =
  | 's1_vs_s2'
  | 's2_vs_s3'
  | 's1_vs_s3'
  | 's3_vs_sl'
  | 's1_vs_sl'
  | 'all_multi';

export interface TeacherCycleComparison {
  teacherId: string;
  teacherName: string;
  nip: string;
  mapel: string;
  kelas: string;
  satuanPendidikan: string;
  compareMode: CycleCompareMode;
  baselineCycleName: string;
  targetCycleName: string;
  cycle1Supervision: SupervisionRecord;
  cycle2Supervision: SupervisionRecord;
  scoreCycle1: number;
  scoreCycle2: number;
  deltaScore: number;
  growthPercentage: number;
  categoryCycle1: SupervisionCategory;
  categoryCycle2: SupervisionCategory;
  trajectory: 'Akselerasi Tinggi' | 'Peningkatan Konsisten' | 'Stabil' | 'Perlu Perhatian';
  trajectoryLabel: string;
  // Multi-cycle individual details
  cycles: {
    s1: TeacherCycleDetail;
    s2: TeacherCycleDetail;
    s3: TeacherCycleDetail;
    sl: TeacherCycleDetail;
  };
  totalCumulativeDelta: number;
  indicatorDeltas: Record<number, { cycle1: number; cycle2: number; delta: number }>;
  dimensionDeltas: {
    praObservasi: { cycle1: number; cycle2: number; delta: number };
    pendahuluan: { cycle1: number; cycle2: number; delta: number };
    inti: { cycle1: number; cycle2: number; delta: number };
    penutup: { cycle1: number; cycle2: number; delta: number };
    refleksiRtl: { cycle1: number; cycle2: number; delta: number };
  };
  topGrownIndicator: { id: number; title: string; delta: number };
  leastGrownIndicator: { id: number; title: string; delta: number };
  interventionsApplied: string[];
  postCycleRecommendation: string;
}

export interface RegionalGrowthAnalysis {
  totalTrackedTeachers: number;
  averageGrowthDelta: number;
  averageGrowthPercentage: number;
  acceleratedCount: number;
  consistentCount: number;
  stagnantCount: number;
  topFastestGrowingIndicator: { id: number; title: string; avgDelta: number };
  leastGrowingIndicator: { id: number; title: string; avgDelta: number };
  schoolGrowthSummary: {
    schoolName: string;
    teacherCount: number;
    avgDelta: number;
    avgGrowthPct: number;
  }[];
}

// ==========================================
// KALENDER SUPERVISI & AGENDA KUNJUNGAN
// ==========================================

export type VisitType =
  | 'supervisi_akademik'
  | 'supervisi_manajerial'
  | 'pendampingan_pm'
  | 'kombel_pbd'
  | 'verifikasi_kosp'
  | 'refleksi_klinis'
  | 'monev_asesmen'
  | 'rapat_koordinasi';

export type VisitStatus = 'terjadwal' | 'berlangsung' | 'selesai' | 'ditunda';

export interface VisitAgenda {
  id: string;
  title: string;
  schoolName: string;
  date: string; // Format: YYYY-MM-DD
  startTime: string; // HH:mm e.g. "08:00"
  endTime: string; // HH:mm e.g. "12:00"
  visitType: VisitType;
  targetTeacherIds?: string[];
  targetTeacherNames?: string[];
  targetPrincipalId?: string;
  targetPrincipalName?: string;
  targetPrincipalNip?: string;
  purposeAndTargets: string;
  notes?: string;
  status: VisitStatus;
  completionNotes?: string;
  signedAt?: string;
  supervisorName?: string;
  nomorSurat?: string; // Nomor Berita Acara / Surat Kunjungan (misal: '800.1 / 118 / DISDIKBUD / PS / 2026')
  createdAt: string;
  updatedAt: string;
}

export const VISIT_TYPE_LABELS: Record<VisitType, { label: string; shortLabel: string; color: string; bg: string; border: string }> = {
  supervisi_akademik: {
    label: 'Supervisi Akademik (Observasi Kelas)',
    shortLabel: 'Supervisi Kelas',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  supervisi_manajerial: {
    label: 'Supervisi Manajerial & Tata Kelola',
    shortLabel: 'Manajerial',
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200'
  },
  pendampingan_pm: {
    label: 'Pendampingan Pengelolaan PM (Praktik Pedagogis)',
    shortLabel: 'Praktik PM',
    color: 'text-teal-700',
    bg: 'bg-teal-50',
    border: 'border-teal-200'
  },
  kombel_pbd: {
    label: 'Pendampingan Kombel & PBD (Rapor Pendidikan)',
    shortLabel: 'Kombel & PBD',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200'
  },
  verifikasi_kosp: {
    label: 'Verifikasi & Validasi Dokumen KOSP / Modul',
    shortLabel: 'Verval KOSP',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200'
  },
  refleksi_klinis: {
    label: 'Refleksi Klinis Pasca-Observasi & RTL',
    shortLabel: 'Refleksi Klinis',
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200'
  },
  monev_asesmen: {
    label: 'Monev Asesmen / ANBK / Ujian Sekolah',
    shortLabel: 'Monev ANBK',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200'
  },
  rapat_koordinasi: {
    label: 'Rapat Koordinasi / MKKS / Temu Pengawas',
    shortLabel: 'Rakor MKKS',
    color: 'text-slate-700',
    bg: 'bg-slate-100',
    border: 'border-slate-300'
  }
};

// ==========================================
// JURNAL COACHING DIALOGIS ALUR TIRTA
// ==========================================

export type CoachingContext =
  | 'pasca_observasi'
  | 'pra_observasi'
  | 'penguatan_diferensiasi'
  | 'penguatan_asesmen'
  | 'disiplin_positif'
  | 'pengembangan_diri';

export type CoachingCommitmentStatus = 'dalam_proses' | 'tercapai' | 'perlu_tinjauan';

export interface TirtaCoachingRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  teacherNip: string;
  schoolName: string;
  subject: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  context: CoachingContext;
  supervisionId?: string;

  // ALUR TIRTA
  tujuan: {
    topikPercakapan: string;
    tujuanAkhir: string;
    ukuranKeberhasilan: string;
  };

  identifikasi: {
    potensiDanKekuatan: string;
    faktaDanTantangan: string;
    akarMasalah: string;
    peluangTersedia: string;
  };

  rencanaAksi: {
    strategiUtama: string;
    langkahKonkret: string[];
    waktuDanLiniMasa: string;
    dukunganDibutuhkan: string;
  };

  tanggungJawab: {
    komitmenGuru: string;
    pihakYangMembantu: string;
    jadwalTindakLanjut: string;
    statusKomitmen: CoachingCommitmentStatus;
    catatanTindakLanjut?: string;
  };

  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  coachFeedback?: string;
  createdAt: string;
  updatedAt: string;
}

export const COACHING_CONTEXT_LABELS: Record<CoachingContext, { label: string; badge: string; color: string; bg: string }> = {
  pasca_observasi: {
    label: 'Refleksi Klinis Pasca-Observasi Kelas',
    badge: 'Pasca-Observasi',
    color: 'text-blue-700',
    bg: 'bg-blue-50'
  },
  pra_observasi: {
    label: 'Pematangan Modul Ajar & Pra-Observasi',
    badge: 'Pra-Observasi',
    color: 'text-indigo-700',
    bg: 'bg-indigo-50'
  },
  penguatan_diferensiasi: {
    label: 'Inovasi Pembelajaran Berdiferensiasi',
    badge: 'Diferensiasi',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50'
  },
  penguatan_asesmen: {
    label: 'Pengembangan Asesmen Formatif & Portofolio',
    badge: 'Asesmen Formatif',
    color: 'text-teal-700',
    bg: 'bg-teal-50'
  },
  disiplin_positif: {
    label: 'Budaya Disiplin Positif & Integrasi KSE',
    badge: 'Disiplin & KSE',
    color: 'text-amber-700',
    bg: 'bg-amber-50'
  },
  pengembangan_diri: {
    label: 'Pengembangan Diri & Komunitas Belajar (Kombel)',
    badge: 'Kombel & PMM',
    color: 'text-purple-700',
    bg: 'bg-purple-50'
  }
};

// ==========================================
// PETA 4 KUADRAN GURU (MODEL GLICKMAN)
// ==========================================

export type TeacherQuadrantType = 'kuadran_1' | 'kuadran_2' | 'kuadran_3' | 'kuadran_4';

export interface QuadrantInfo {
  id: TeacherQuadrantType;
  title: string;
  nameIndo: string;
  tagline: string;
  abstractionLevel: 'Tinggi' | 'Rendah';
  commitmentLevel: 'Tinggi' | 'Rendah';
  supervisoryApproach: string;
  approachShort: string;
  characteristics: string;
  supervisorRole: string;
  keyInterventions: string[];
  themeColor: string;
  bgColor: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
}

export interface TeacherQuadrantProfile {
  teacherId: string;
  teacherName: string;
  teacherNip: string;
  schoolName: string;
  mapel: string;
  abstractionScore: number; // 0 - 100 (Kompetensi Pedagogis)
  commitmentScore: number; // 0 - 100 (Tingkat Komitmen & Dedikasi)
  quadrant: TeacherQuadrantType;
  supervisoryApproach: string;
  characteristics: string;
  recommendedActions: string[];
  notes?: string;
  customOverrides?: {
    abstraction?: number;
    commitment?: number;
    notes?: string;
  };
  lastUpdated: string;
}

export const QUADRANT_DEFINITIONS: Record<TeacherQuadrantType, QuadrantInfo> = {
  kuadran_1: {
    id: 'kuadran_1',
    title: 'Kuadran I: Guru Profesional / Penggerak',
    nameIndo: 'Profesional Mandiri (Master Teacher)',
    tagline: 'Abstraksi Tinggi · Komitmen Tinggi',
    abstractionLevel: 'Tinggi',
    commitmentLevel: 'Tinggi',
    supervisoryApproach: 'Pendekatan Non-Direktif & Pendelegasian (Non-Directive & Delegating)',
    approachShort: 'Non-Direktif & Delegatif',
    characteristics:
      'Memiliki penguasaan pedagogi mendalam, inovatif dalam diferensiasi, mandiri mencari solusi pembelajaran, reflektif, dan berdedikasi tinggi terhadap kemajuan murid.',
    supervisorRole: 'Fasilitator, Rekan Dialog Kritis (Peer Colleague), dan Pemberi Otonomi Penuh.',
    keyInterventions: [
      'Beri ruang otonomi kreatif dan hindari instruksi yang terlalu mendikte.',
      'Dorong dan libatkan sebagai Guru Penggerak / Mentor bagi rekan sejawat di Kombel.',
      'Libatkan dalam tim pengembang kurikulum sekolah (KOSP) dan penyusun modul ajar rujukan.',
      'Fasilitasi desiminasi praktik baik tingkat gugus atau antar-sekolah binaan.'
    ],
    themeColor: 'emerald',
    bgColor: 'bg-emerald-50/80',
    borderColor: 'border-emerald-300',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800'
  },
  kuadran_2: {
    id: 'kuadran_2',
    title: 'Kuadran II: Guru Analitis / Kritikus',
    nameIndo: 'Analitis / Teoretis (The Analytical Thinker)',
    tagline: 'Abstraksi Tinggi · Komitmen Rendah',
    abstractionLevel: 'Tinggi',
    commitmentLevel: 'Rendah',
    supervisoryApproach: 'Pendekatan Kolaboratif - Negosiatif (Collaborative Approach)',
    approachShort: 'Kolaboratif & Negosiatif',
    characteristics:
      'Cerdas, wawasan teori sangat luas, kritis, banyak gagasan pembaruan, namun enggan mengeksekusi secara nyata di kelas (sering mengeluh hambatan fasilitas atau menunda tugas).',
    supervisorRole: 'Mitra Negosiasi, Penantang Solusi, dan Peneguh Kontrak Komitmen.',
    keyInterventions: [
      'Gunakan Coaching Alur TIRTA untuk menantang ide-idenya menjadi rencana aksi konkret.',
      'Sepakati target capaian jangka pendek yang terukur dengan batas waktu tegas.',
      'Ajak coachee memimpin proyek inovasi kecil agar rasa kepemilikan (ownership) tumbuh.',
      'Lakukan pemantauan berkala terhadap realisasi komitmen yang telah ditandatangani.'
    ],
    themeColor: 'indigo',
    bgColor: 'bg-indigo-50/80',
    borderColor: 'border-indigo-300',
    badgeBg: 'bg-indigo-100',
    badgeText: 'text-indigo-800'
  },
  kuadran_3: {
    id: 'kuadran_3',
    title: 'Kuadran III: Guru Pekerja Keras / Antusias',
    nameIndo: 'Pekerja Keras Antusias (The Enthusiastic Worker)',
    tagline: 'Abstraksi Rendah · Komitmen Tinggi',
    abstractionLevel: 'Rendah',
    commitmentLevel: 'Tinggi',
    supervisoryApproach: 'Pendekatan Direktif Informatif & Modeling (Directive Informational)',
    approachShort: 'Direktif Informatif & Modeling',
    characteristics:
      'Sangat rajin, disiplin hadir paling pagi, tulus menyayangi murid, patuh instruksi dinas, tetapi bingung merancang strategi diferensiasi yang tepat atau kesulitan memecahkan dinamika kelas rumit.',
    supervisorRole: 'Pembimbing Teknis, Penyedia Contoh Konkret (Modeler), dan Pemandu Langkah.',
    keyInterventions: [
      'Berikan alternatif solusi konkret (bukan membiarkan mencari sendiri tanpa panduan).',
      'Lakukan modeling (contoh langsung praktik mengajar di kelas) atau tontonkan video inspiratif.',
      'Sandingkan dalam program pendampingan sejawat (peer tutoring) bersama guru Kuadran I.',
      'Apresiasi dedikasinya secara terbuka agar kepercayaan dirinya terus terpelihara.'
    ],
    themeColor: 'blue',
    bgColor: 'bg-blue-50/80',
    borderColor: 'border-blue-300',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800'
  },
  kuadran_4: {
    id: 'kuadran_4',
    title: 'Kuadran IV: Guru Perlu Bimbingan Khusus',
    nameIndo: 'Butuh Bimbingan Intensif (The Unfocused / Struggling)',
    tagline: 'Abstraksi Rendah · Komitmen Rendah',
    abstractionLevel: 'Rendah',
    commitmentLevel: 'Rendah',
    supervisoryApproach: 'Pendekatan Direktif Kontrol & Konseling (Directive Control Approach)',
    approachShort: 'Direktif Kontrol & Konseling',
    characteristics:
      'Kompetensi mengajar masih terbatas dan motivasi kerja menurun. Pembelajaran cenderung monoton ceramah searah, administrasi terlambat, serta pasif dalam kegiatan pengembangan diri.',
    supervisorRole: 'Instruktur Tegas, Pengawas Prosedural, dan Konselor Pemulih Motivasi.',
    keyInterventions: [
      'Gunakan komunikasi tegas namun empatik: tetapkan standar minimal kinerja yang wajib dipenuhi.',
      'Berikan penugasan spesifik berstruktur langkah 1-2-3 dengan batas waktu ketat.',
      'Lakukan konseling personal bersama Kepala Sekolah untuk menggali kendala psikologis/pribadi.',
      'Jadwalkan supervisi klinis siklus berulang dan pantau setiap kemajuan kecil secara disiplin.'
    ],
    themeColor: 'amber',
    bgColor: 'bg-amber-50/80',
    borderColor: 'border-amber-300',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800'
  }
};

// ========================================================================
// PROGRAM PENGELOLAAN PEMBELAJARAN MENDALAM (PM) - ELEMEN LINGKUNGAN BELAJAR
// Fokus: Iklim Psikologis (Keamanan Emosional) & Efisiensi Waktu Belajar
// ========================================================================

export type PMLearningEnvMaturity =
  | 'Level 1: Terbatas'
  | 'Level 2: Berkembang'
  | 'Level 3: Matang'
  | 'Level 4: Membudaya';

export interface PsychologicalSafetyChecklist {
  expressWithoutFear: boolean; // Murid bebas bertanya/berpendapat tanpa cemas ditertawakan
  mistakesAsLearning: boolean; // Kesalahan dipandang sebagai proses belajar (growth mindset)
  noBullyingSarcasm: boolean; // Suasana bebas sindiran kaku / intimidasi antar murid maupun guru
  kseEmotionalRegulation: boolean; // Integrasi KSE (jeda emosi, teknik STOP, apresiasi perasaan)
  mutualSupport: boolean; // Budaya empati dan saling bantu dalam interaksi kelas
}

export interface TimeEfficiencyTracker {
  totalLessonDuration: number; // Total alokasi jam tatap muka (misal: 80 menit untuk 2 JP)
  activeLearningMinutes: number; // Murid aktif (diskusi, pemecahan masalah, kreasi karya)
  teacherTalkMinutes: number; // Guru ceramah satu arah / monolog instruksi
  transitionAdminMinutes: number; // Transisi antar sesi / pembagian kelompok / presensi
  deadTimeMinutes: number; // Jeda hampa / distraksi / menunggu tanpa instruksi
  activeTimeRatioPct: number; // (activeLearningMinutes / totalLessonDuration) * 100
  pacingSmoothness: 'Tersendat' | 'Cukup Lancar' | 'Sangat Mulus & Dinamis';
}

export interface AgencyIndicators {
  voiceAndChoice: boolean; // Murid memiliki pilihan dalam memilih bentuk tugas/sumber belajar
  selfGoalSetting: boolean; // Murid dilibatkan menyusun tujuan dan kriteria keberhasilan belajar
  metacognitiveReflection: boolean; // Refleksi reguler terhadap apa yang dipelajari dan strategi perbaikan
}

export interface SpatialFlexibility {
  flexibleSeating: boolean; // Susunan bangku dapat diubah dinamis untuk kolaborasi kelompok
  accessibleResources: boolean; // Sumber dan alat belajar mudah diakses murid secara mandiri
  beyondClassroom: boolean; // Pemanfaatan ruang luar kelas, lingkungan nyata, atau fasilitas sekolah
}

export interface PMLearningEnvRecord {
  id: string;
  schoolName: string;
  teacherId: string;
  teacherName: string;
  teacherNip: string;
  subject: string;
  gradeClass: string;
  topic: string;
  date: string; // YYYY-MM-DD
  assessorName: string;
  assessorRole: string; // 'Pengawas Sekolah' | 'Kepala Sekolah'
  assessorNip: string;
  headmasterName: string;
  headmasterNip: string;

  // Dimensi 1: Iklim Psikologis & Keamanan Emosional (25 Poin)
  dim1Psychological: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    checklist: PsychologicalSafetyChecklist;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 2: Efisiensi Alokasi Waktu Belajar & Ritme Kelas (25 Poin)
  dim2TimeEfficiency: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    tracker: TimeEfficiencyTracker;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 3: Kultur Agensi, Suara & Kepemilikan Murid (25 Poin)
  dim3StudentAgency: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    indicators: AgencyIndicators;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 4: Fleksibilitas Tata Ruang & Pemanfaatan Lingkungan (25 Poin)
  dim4PhysicalSpatial: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    spatial: SpatialFlexibility;
    notes: string;
    evidenceNotes: string;
  };

  // Kalkulasi Skor Agregat & Diagnostik
  totalScore: number; // 0 - 100
  maturityLevel: PMLearningEnvMaturity;
  timeEfficiencyCategory: 'Sangat Efisien (Optimal)' | 'Cukup Efisien' | 'Kurang Efisien (Butuh Pemangkasan Ceramah)';
  psychologicalClimateCategory: 'Sangat Aman & Kondusif' | 'Cukup Nyaman' | 'Perlu Penguatan Rasa Aman';
  keyStrengths: string[];
  keyGrowthAreas: string[];
  supervisoryRecommendations: string[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

export interface PMLearningEnvRubric {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  levels: {
    1: { label: 'Terbatas'; points: 6.25; criteria: string };
    2: { label: 'Berkembang'; points: 12.5; criteria: string };
    3: { label: 'Matang'; points: 18.75; criteria: string };
    4: { label: 'Membudaya'; points: 25.0; criteria: string };
  };
}

export const PM_LEARNING_ENV_RUBRICS: PMLearningEnvRubric[] = [
  {
    id: 'env_dim1',
    number: 1,
    title: 'Iklim Psikologis Kelas & Keamanan Emosional Murid',
    shortTitle: 'Keamanan Emosional & Iklim Psikologis',
    description:
      'Tingkat rasa aman murid dalam berekspresi, berani mengambil risiko belajar, bebas dari rasa takut dihakimi, ketiadaan sarkasme, serta pembiasaan regulasi emosi positif (KSE).',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Kelas kaku dan didominasi rasa cemas. Murid enggan bertanya karena takut salah atau dicemooh. Belum ada pembiasaan empati atau kesepakatan kelas yang mengayomi.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Kelas cukup tertib, namun murid masih ragu berpendapat spontan. Guru menegur dengan baik, namun integrasi afirmasi emosional atau rehat KSE belum konsisten diterapkan.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Atmosfer hangat dan terbuka. Murid merasa nyaman berdiskusi, perbedaan pendapat dihargai, dan guru memvalidasi usaha murid secara suportif saat menghadapi kebuntuan.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Keamanan psikologis sangat kokoh. Budaya saling mengapresiasi dan growth mindset hidup alami. Kesalahan dianggap batu loncatan belajar, murid saling mendukung dengan empati tinggi.'
      }
    }
  },
  {
    id: 'env_dim2',
    number: 2,
    title: 'Efisiensi Alokasi Waktu Belajar & Manajemen Ritme Kelas',
    shortTitle: 'Efisiensi Waktu & Ritme Belajar',
    description:
      'Optimalisasi waktu belajar aktif murid (active learning time ratio >= 70%), kelancaran transisi antar sesi, manajemen instruksi efektif, dan ketiadaan jeda hampa (dead time).',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Alokasi waktu didominasi ceramah guru (> 65% durasi tatap muka). Transisi lambat, instruksi bertele-tele, dan banyak jeda kosong murid menunggu giliran tanpa aktivitas bermakna.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Waktu belajar aktif murid berkisar 50-60%. Alur mulai terstruktur, namun durasi transisi kelompok atau penyiapan media masih menyita waktu pembelajaran esensial.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Pemanfaatan waktu efektif, murid aktif berkegiatan 65-75% waktu. Transisi berlangsung mulus dengan aba-aba jelas, guru memantau alokasi waktu tiap tahapan dengan disiplin.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Ritme sangat dinamis dan terkelola presisi. Rasio belajar aktif murid > 75%, transisi otomatis tanpa jeda hampa, manajemen waktu fleksibel sesuai ritme pemahaman murid.'
      }
    }
  },
  {
    id: 'env_dim3',
    number: 3,
    title: 'Kultur Agensi, Suara (Voice) & Kepemilikan (Ownership) Murid',
    shortTitle: 'Kultur Agensi & Suara Murid',
    description:
      'Pemberian ruang bagi murid untuk menyuarakan gagasan, memilih strategi/produk belajar (voice & choice), menetapkan target, serta melakukan metakognisi mandiri.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Pembelajaran seragam dan satu arah. Murid hanya menjalankan instruksi kaku tanpa opsi memilih tugas, cara belajar, maupun kesempatan mengevaluasi pemahamannya sendiri.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Guru mulai memberi pilihan kecil (misal: memilih anggota kelompok atau urutan soal), tetapi kepemilikan tujuan belajar masih sepenuhnya diarahkan guru.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Murid aktif diajak menentukan cara menunjukkan pemahaman (diferensiasi produk), terlibat menyepakati kriteria tugas, dan melakukan refleksi diri di akhir sesi.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Agensi murid terwujud penuh. Murid merancang lintasan belajarnya, menyuarakan ide orisinal secara mandiri, memantau kemajuannya, dan melakukan evaluasi diri metakognitif yang matang.'
      }
    }
  },
  {
    id: 'env_dim4',
    number: 4,
    title: 'Fleksibilitas Tata Ruang & Pemanfaatan Sumber Daya Lingkungan',
    shortTitle: 'Fleksibilitas Ruang & Sumber Daya',
    description:
      'Penataan fisik kelas yang mudah dimodifikasi untuk beragam moda interaksi kolaboratif, akses mandiri sumber belajar, dan perluasan ruang belajar melampaui dinding kelas.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Susunan bangku kaku berbaris searah papan tulis. Ruang gerak sempit, minim variasi penataan untuk diskusi kelompok, dan sumber belajar hanya buku teks tunggal.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Bangku ditata berkelompok, namun perpindahan antar moda belajar masih memicu kegaduhan. Akses alat dan sumber belajar mulai terbuka meski belum terkelola mandiri.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Tata ruang fleksibel dan ergonomis, memfasilitasi rotasi kelompok dan bimbingan mandiri dengan lancar. Tersedia pojok belajar kaya sumber bacaan dan alat peraga.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Lingkungan belajar melampaui sekat kelas konvensional. Penataan ruang sangat adaptif, terintegrasi dengan lingkungan sekolah/luar kelas dan sumber belajar digital nyata.'
      }
    }
  }
];

// ========================================================================
// PROGRAM PENGELOLAAN PEMBELAJARAN MENDALAM (PM) - ELEMEN PEMANFAATAN DIGITAL
// Fokus: Leveraging Digital for Deep Learning & Evaluasi SAMR
// ========================================================================

export type SAMRLevel = 'Substitution' | 'Augmentation' | 'Modification' | 'Redefinition';

export type PMDigitalMaturity =
  | 'Level 1: Terbatas (Substitution)'
  | 'Level 2: Berkembang (Augmentation)'
  | 'Level 3: Matang (Modification)'
  | 'Level 4: Membudaya (Redefinition)';

export interface DigitalChecklist {
  createsDigitalArtifacts: boolean; // Murid berkarya (infografis Canva/video/simulasi PhET/podcast/coding), bukan pasif
  realtimeCollaboration: boolean; // Kolaborasi cloud bersama (Google Docs/Slides terbagi, Padlet, Jamboard)
  adaptiveAssessmentFeedback: boolean; // Asesmen formatif adaptif (Quizizz/Kahoot/Forms) dengan analisis data instan
  digitalEthicsAndAi: boolean; // Literasi etika digital, hak cipta, dan pemanfaatan AI yang bijak & bertanggung jawab
  authenticAudience: boolean; // Karya dipublikasikan ke audiens nyata (komunitas sekolah/orang tua/jejaring belajar)
}

export interface DigitalToolUsage {
  toolsUsed: string[]; // Canva, PhET, Quizizz, Google Workspace, PMM, GeoGebra, Scratch, Wordwall, dll.
  deviceType:
    | 'Chromebook / Laptop'
    | 'Smartphone / Tablet'
    | 'Papan Interaktif Digital (PID)'
    | 'Penggunaan Papan Interaktif Digital (PID)'
    | 'Laboratorium Komputer'
    | 'Hybrid / Multi-device';
  studentHandsOnDuration: number; // Menit murid aktif mengoperasikan perangkat secara mandiri
  totalLessonDuration: number; // Total alokasi jam tatap muka (misal: 80 menit)
  studentHandsOnRatioPct: number; // (studentHandsOnDuration / totalLessonDuration) * 100
  samrLevel: SAMRLevel;
}

export interface PMDigitalRecord {
  id: string;
  schoolName: string;
  teacherId: string;
  teacherName: string;
  teacherNip: string;
  subject: string;
  gradeClass: string;
  topic: string;
  date: string; // YYYY-MM-DD
  assessorName: string;
  assessorRole: string; // 'Pengawas Sekolah' | 'Kepala Sekolah'
  assessorNip: string;
  headmasterName: string;
  headmasterNip: string;

  // Dimensi 1: Peran Murid sebagai Kreator Konten Digital Otentik (25 Poin)
  dim1CreatorRole: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    artifactsCreated: string; // Bentuk karya digital murid
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 2: Kolaborasi & Komunikasi Digital Lintas Ruang (25 Poin)
  dim2Collaboration: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    platforms: string; // Platform kolaborasi yang dipakai
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 3: Asesmen Formatif Adaptif & Umpan Balik Instan (25 Poin)
  dim3Assessment: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    assessmentTool: string; // Tools asesmen & analitik
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 4: Kewarganegaraan Digital, Etika & Pemanfaatan AI (25 Poin)
  dim4EthicsAndAi: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    aiUsageNotes: string; // Bagaimana AI atau literasi etika diintegrasikan
    notes: string;
    evidenceNotes: string;
  };

  checklist: DigitalChecklist;
  toolUsage: DigitalToolUsage;

  // Hasil Kalkulasi & Diagnostik
  totalScore: number; // 0 - 100
  maturityLevel: PMDigitalMaturity;
  samrSummary: string;
  keyStrengths: string[];
  keyGrowthAreas: string[];
  supervisoryRecommendations: string[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

export interface PMDigitalRubric {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  levels: {
    1: { label: 'Terbatas'; points: 6.25; criteria: string };
    2: { label: 'Berkembang'; points: 12.5; criteria: string };
    3: { label: 'Matang'; points: 18.75; criteria: string };
    4: { label: 'Membudaya'; points: 25.0; criteria: string };
  };
}

export const PM_DIGITAL_RUBRICS: PMDigitalRubric[] = [
  {
    id: 'dig_dim1',
    number: 1,
    title: 'Peran Murid: Dari Konsumen Pasif Menjadi Kreator Konten Digital',
    shortTitle: 'Kreator Konten Digital Otentik',
    description:
      'Tingkat keterlibatan murid dalam memproduksi karya digital bermakna (infografis, simulasi ilmiah, video edukasi, rekaman podcast, coding) bukan sekadar menonton tayangan guru.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Murid pasif 100%. Teknologi hanya digunakan guru untuk menampilkan slide teks ceramah atau memutar video satu arah tanpa murid memegang gawai/berkarya.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Murid mulai mengoperasikan perangkat digital, namun sebatas mencari informasi di Google atau menyalin teks materi ke format dokumen word dasar.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Murid aktif menghasilkan artefak digital representatif (infografis Canva, demonstrasi simulasi PhET/GeoGebra, atau presentasi kelompok interaktif).'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Murid menjadi kreator digital mandiri. Memproduksi karya otentik berdaya guna (video dokumenter mini, aplikasi Scratch, kampanye sosial digital, atau laporan sains komputasi) untuk memecahkan masalah nyata.'
      }
    }
  },
  {
    id: 'dig_dim2',
    number: 2,
    title: 'Kolaborasi & Komunikasi Digital Interaktif (*Real-Time Synergy*)',
    shortTitle: 'Kolaborasi Digital Antar-Murid',
    description:
      'Penggunaan platform digital cloud untuk memfasilitasi kerja tim simultan, berbagi ide secara visual, dan memperluas koneksi belajar melampaui sekat kelas fisik.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Tidak ada interaksi digital antar-murid. Perangkat digunakan secara soliter dan terisolasi tanpa mekanisme berbagi gagasan bersama.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Terdapat pengumpulan tugas secara digital (misal via WhatsApp atau Google Classroom), namun proses penyusunan tugas belum memanfaatkan kerja bersama secara real-time.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Murid berkolaborasi aktif dalam satu kanvas/dokumen bersama (Google Docs/Slides, Padlet, Jamboard) untuk menyusun solusi kelompok secara bersamaan.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Sinergi digital mendalam dan lintas ruang. Murid berkolaborasi lintas kelompok atau terhubung dengan pakar/audiens luar via telekonferensi dan mempublikasikan karya kolaboratif terbuka.'
      }
    }
  },
  {
    id: 'dig_dim3',
    number: 3,
    title: 'Asesmen Formatif Adaptif & Umpan Balik Instan Berbasis Data',
    shortTitle: 'Asesmen Digital Adaptif & Analitik',
    description:
      'Pemanfaatan instrumen digital gamifikasi/adaptif untuk mendiagnosis pemahaman murid seketika, menyediakan umpan balik cepat, dan memandu diferensiasi instruksional.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Asesmen masih konvensional kertas, atau tes digital sebatas pilihan ganda statis tanpa analisis umpan balik atau pembahasan tindak lanjut.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Menggunakan kuis digital (Quizizz/Google Forms), namun data skor baru ditinjau setelah pembelajaran usai sehingga belum memengaruhi alur intervensi saat sesi berlangsung.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Data asesmen digital dianalisis secara real-time di layar guru. Guru langsung mengidentifikasi miskonsepsi kelompok dan melakukan pendampingan terarah seketika.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Asesmen formatif adaptif berjenjang dan metakognitif. Murid memantau kemajuan belajarnya sendiri melalui dashboard capaian, dan guru mendiferensiasikan tantangan berikutnya secara otomatis.'
      }
    }
  },
  {
    id: 'dig_dim4',
    number: 4,
    title: 'Kewarganegaraan Digital, Etika Siber & Literasi AI (*AI Literacy*)',
    shortTitle: 'Etika Digital, Keamanan & Literasi AI',
    description:
      'Pembiasaan sikap etis di dunia digital, integritas akademik (anti-plagiasi), perlindungan data pribadi, verifikasi fakta/hoaks, dan pemanfaatan AI generatif sebagai mitra berpikir kritis.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Aspek etika digital, hak cipta, dan keamanan siber diabaikan. Murid melakukan copy-paste bebas tanpa menyertakan sumber referensi yang valid.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Guru mengingatkan secara lisan untuk tidak mencontek atau mencantumkan sumber, namun belum ada panduan operasional etika digital atau literasi informasi.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Murid terlatih memverifikasi kredibilitas sumber informasi digital, menghargai lisensi karya cipta, dan menerapkan tata krama berkomunikasi di ruang siber.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Literasi digital dan AI mengakar kuat. Murid mampu menggunakan kecerdasan artifisial (AI) secara kritis sebagai asisten bertukar ide, membedah bias informasi, dan menjaga jejak digital positif secara mandiri.'
      }
    }
  }
];

// ========================================================================
// DATA AWAL MASALAH & AKAR MASALAH KONTEKSTUAL
// Fokus: Realita Ruang Kelas, Wawancara, Bukti Fisik, & Solusi Terarah
// ========================================================================

export type ContextualProblemCategory =
  | 'keaktifan_murid'
  | 'manajemen_waktu'
  | 'diferensiasi_belajar'
  | 'iklim_psikologis'
  | 'media_digital'
  | 'asesmen_formatif'
  | 'pengembangan_modul';

export type ContextualDataSource =
  | 'observasi_awal'
  | 'wawancara_guru'
  | 'artefak_tugas'
  | 'suara_murid'
  | 'supervisi_sebelumnya';

export interface RootCauseAspect {
  aspekMetodeGuru: string; // Praktik pedagogi & strategi guru di kelas
  aspekPerencanaanModul: string; // Kualitas modul ajar, LKPD, & tujuan belajar
  aspekPengelolaanKelas: string; // Aturan main, ritme waktu, dan suasana kelas
  aspekKarakteristikMurid: string; // Kesiapan, rasa percaya diri, & keragaman murid
  aspekDayaDukung: string; // Fasilitas fisik, bahan peraga, sarana digital
}

export interface FiveWhysAnalysis {
  why1: string; // Mengapa masalah utama terjadi?
  why2: string; // Mengapa kondisi pertama terjadi?
  why3: string; // Mengapa kondisi kedua terjadi? (Akar terdalam)
}

export interface ContextualProblemRecord {
  id: string;
  schoolName: string;
  teacherId?: string;
  teacherName?: string;
  teacherNip?: string;
  subject?: string;
  gradeClass?: string;
  date: string; // YYYY-MM-DD
  assessorName: string;
  assessorRole: string; // 'Pengawas Sekolah' | 'Kepala Sekolah'
  assessorNip: string;
  headmasterName: string;
  headmasterNip: string;

  // 1. Klasifikasi Masalah Kontekstual
  problemCategory: ContextualProblemCategory;
  problemTitle: string; // Pernyataan Masalah Singkat & Padat
  severity: 'Tinggi' | 'Sedang' | 'Rendah';

  // 2. Data Awal Kontekstual (Fakta Nyata Lapangan)
  dataSources: ContextualDataSource[];
  baselineDataEvidence: string; // Uraian fakta konkret yang teramati/ditemukan

  // 3. Analisis Akar Masalah (Root Cause Diagnostic)
  rootCauses: RootCauseAspect;
  fiveWhys: FiveWhysAnalysis;

  // 4. Resep Solusi Supervisi Terarah (Action Prescription)
  recommendedIntervention: {
    supervisionAction: 'Supervisi Klinis' | 'Coaching TIRTA' | 'Pendampingan PM' | 'Modelling Pengawas' | 'Komunitas Belajar';
    targetTimeline: string;
    actionDetails: string[];
    linkedFeature?: 'supervision' | 'coaching' | 'teacher-quadrant' | 'pm-learning-env' | 'pm-digital';
  };

  // Status Tindak Lanjut
  status: 'teridentifikasi' | 'dalam_penanganan' | 'teratasi';
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export const CONTEXTUAL_CATEGORY_LABELS: Record<
  ContextualProblemCategory,
  { label: string; badge: string; color: string; bg: string; border: string }
> = {
  keaktifan_murid: {
    label: 'Keaktifan & Rasa Percaya Diri Murid',
    badge: 'Keaktifan Murid',
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    border: 'border-amber-200'
  },
  manajemen_waktu: {
    label: 'Manajemen Alokasi Waktu & Ritme Mengajar',
    badge: 'Manajemen Waktu',
    color: 'text-blue-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200'
  },
  diferensiasi_belajar: {
    label: 'Pembelajaran Berdiferensiasi & Kesiapan Murid',
    badge: 'Diferensiasi',
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200'
  },
  iklim_psikologis: {
    label: 'Iklim Emosional & Keamanan Psikologis Kelas',
    badge: 'Keamanan Emosional',
    color: 'text-rose-700',
    bg: 'bg-rose-50',
    border: 'border-rose-200'
  },
  media_digital: {
    label: 'Pemanfaatan Media & Sarana Digital Otentik',
    badge: 'Media Digital',
    color: 'text-teal-700',
    bg: 'bg-teal-50',
    border: 'border-teal-200'
  },
  asesmen_formatif: {
    label: 'Praktik Asesmen Berkelanjutan & Umpan Balik',
    badge: 'Asesmen Formatif',
    color: 'text-purple-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200'
  },
  pengembangan_modul: {
    label: 'Kontekstualisasi Modul Ajar & Bahan Ajar',
    badge: 'Modul Ajar',
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200'
  }
};

export const CONTEXTUAL_DATA_SOURCE_LABELS: Record<ContextualDataSource, string> = {
  observasi_awal: 'Pengamatan Langsung di Ruang Kelas',
  wawancara_guru: 'Wawancara & Diskusi Reflektif dengan Guru',
  artefak_tugas: 'Telaah Tugas Murid & Modul Ajar',
  suara_murid: 'Umpan Balik & Suara Murid (Student Voice)',
  supervisi_sebelumnya: 'Rekam Jejak Skor Supervisi Siklus Lalu'
};

// ========================================================================
// PROGRAM PENGELOLAAN PEMBELAJARAN MENDALAM (PM) - ELEMEN KEMITRAAN PEMBELAJARAN
// Fokus: Learning Partnerships (Murid-Guru, Antarmurid, Orang Tua, Komunitas/Dunia Nyata)
// ========================================================================

export type PMPartnershipMaturity =
  | 'Level 1: Terbatas (Emerging)'
  | 'Level 2: Berkembang (Developing)'
  | 'Level 3: Matang (Accelerating)'
  | 'Level 4: Membudaya (Deepening)';

export type PrimaryPartnerType =
  | 'Orang Tua / Keluarga'
  | 'Praktisi / Tokoh Komunitas'
  | 'Dunia Usaha / UMKM'
  | 'Instansi / Lembaga Publik'
  | 'Alumni / Komunitas Belajar Luar';

export interface PartnershipChecklist {
  studentCoDesign: boolean; // Murid aktif terlibat merancang alur belajar atau kriteria sukses
  structuredPeerFeedback: boolean; // Terjadi umpan balik antarteman menggunakan panduan/rubrik terstruktur
  familyTwoWayCommunication: boolean; // Komunikasi dua arah dengan orang tua (bukan sekadar rapor)
  authenticExpertInvolvement: boolean; // Keterlibatan praktisi/ahli/tokoh luar sebagai mentor atau narasumber
  authenticAudienceExhibition: boolean; // Karya dipamerkan/diuji oleh penerima manfaat atau masyarakat luas
}

export interface PMLearningPartnershipRecord {
  id: string;
  schoolName: string;
  teacherId: string;
  teacherName: string;
  teacherNip: string;
  subject: string;
  gradeClass: string;
  topic: string;
  date: string; // YYYY-MM-DD
  assessorName: string;
  assessorRole: string; // 'Pengawas Sekolah' | 'Kepala Sekolah'
  assessorNip: string;
  headmasterName: string;
  headmasterNip: string;

  // Profil Kemitraan Utama
  primaryPartnerType: PrimaryPartnerType;
  partnerName: string; // Nama lembaga / paguyuban / tokoh mitra
  partnerRoleInLearning: string; // Peran mitra dalam pembelajaran
  studentVoiceLevel: 'Tinggi' | 'Sedang' | 'Rendah';

  // Dimensi 1: Kemitraan Murid & Guru (Co-Designing & Agensi) - 25 Poin
  dim1StudentTeacher: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    coDesignPractices: string;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 2: Kemitraan Antarmurid (Peer Alliances & Feedback) - 25 Poin
  dim2PeerToPeer: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    peerInteractionType: string;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 3: Kemitraan Sekolah & Keluarga / Orang Tua - 25 Poin
  dim3FamilyPartnership: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    familyEngagementActivity: string;
    notes: string;
    evidenceNotes: string;
  };

  // Dimensi 4: Kemitraan Komunitas, Dunia Usaha & Audiens Autentik - 25 Poin
  dim4CommunityRealWorld: {
    score: number; // 1 - 4
    level: 'Terbatas' | 'Berkembang' | 'Matang' | 'Membudaya';
    realWorldImpact: string;
    notes: string;
    evidenceNotes: string;
  };

  checklist: PartnershipChecklist;

  // Hasil Kalkulasi
  totalScore: number; // 0 - 100
  maturityLevel: PMPartnershipMaturity;
  keyStrengths: string[];
  keyGrowthAreas: string[];
  supervisoryRecommendations: string[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

export interface PMPartnershipRubric {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  levels: {
    1: { label: 'Terbatas'; points: 6.25; criteria: string };
    2: { label: 'Berkembang'; points: 12.5; criteria: string };
    3: { label: 'Matang'; points: 18.75; criteria: string };
    4: { label: 'Membudaya'; points: 25.0; criteria: string };
  };
}

export const PM_PARTNERSHIP_RUBRICS: PMPartnershipRubric[] = [
  {
    id: 'part_dim1',
    number: 1,
    title: 'Kemitraan Murid & Guru: Perancangan Bersama (*Co-Designing Learning*) & Agensi',
    shortTitle: 'Kemitraan Murid & Guru (Co-Design)',
    description:
      'Pergeseran relasi dari instruksi satu arah menjadi mitra perancang alur belajar, perumusan kriteria sukses (rubrik), dan evaluasi reflektif bersama.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Instruksional kaku dan satu arah. Guru memegang kendali mutlak; murid hanya menjalankan tugas tanpa ruang menyuarakan ide, memilih strategi, atau menyepakati rubrik.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Guru mulai memberi pilihan terbatas (misal: memilih urutan pengerjaan soal), namun tujuan belajar dan rubrik penilaian masih ditentukan sepihak oleh guru.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Murid aktif dilibatkan dalam merumuskan kriteria keberhasilan proyek, memilih format demonstrasi pemahaman, dan melakukan dialog reflektif dua arah di akhir sesi.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Kemitraan sejati terwujud (Co-Designers). Murid memiliki agensi penuh dalam mengarahkan penyelidikan, menegosiasikan target belajar, dan bersama guru mengkaji kemajuan belajar secara egaliter.'
      }
    }
  },
  {
    id: 'part_dim2',
    number: 2,
    title: 'Kemitraan Antarmurid: Aliansi Kolaboratif & Umpan Balik Rakan Sebaya',
    shortTitle: 'Aliansi Belajar Antarmurid',
    description:
      'Pembangunan interdependensi positif, budaya saling bimbing (peer tutoring), dan penerapan protokol umpan balik kritis yang konstruktif.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Kerja kelompok formalitas tanpa struktur. Terjadi dominasi murid tertentu atau murid bekerja individual di meja yang sama tanpa interdependensi positif.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Murid berbagi tugas kelompok secara bergantian, namun interaksi masih terbatas pada pembagian teknis tanpa saling memeriksa atau memberi masukan substantif.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Terbangun aliansi kolaboratif efektif. Murid saling mengajarkan konsep dengan panduan jelas dan melakukan umpan balik rakan sebaya (peer feedback) berbasis rubrik.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Kultur kemitraan antarmurid sangat kuat. Setiap anggota bertanggung jawab atas pemahaman rekannya, aktif bernegosiasi secara demokratis, dan saling mendorong mencapai standar karya tertinggi.'
      }
    }
  },
  {
    id: 'part_dim3',
    number: 3,
    title: 'Kemitraan Sekolah & Keluarga: Dialog Berkelanjutan & Konferensi Murid (*Student-Led*)',
    shortTitle: 'Kemitraan Keluarga & Orang Tua',
    description:
      'Pelibatan orang tua sebagai mitra pendamping tumbuh kembang dan eksplorasi bakat anak, melampaui formalitas pembagian rapor semester.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Komunikasi dengan keluarga hanya bersifat administratif searah (undangan rapat, surat iuran, atau panggilan indisipliner siswa) tanpa keterlibatan dalam proses belajar.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Orang tua mulai diberi informasi berkala mengenai materi dan tugas anak di rumah, namun ruang dialog dua arah mengenai strategi pendampingan masih minim.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Keluarga dilibatkan aktif dalam penugasan kontekstual rumah (misal: wawancara narasumber keluarga) dan menghadiri pemaparan perkembangan belajar berkala.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Kemitraan keluarga sangat solid. Terlaksana Student-Led Conference di mana murid mempresentasikan portofolionya langsung di hadapan orang tua dan guru, serta orang tua rutin berkontribusi sebagai narasumber keahlian.'
      }
    }
  },
  {
    id: 'part_dim4',
    number: 4,
    title: 'Kemitraan Komunitas, Dunia Usaha & Audiens Autentik (*Place-Based Learning*)',
    shortTitle: 'Kemitraan Komunitas & Dunia Nyata',
    description:
      'Koneksi pembelajaran dengan praktisi lokal, instansi, dunia usaha, dan pengujian hasil karya murid kepada penerima manfaat nyata di masyarakat.',
    levels: {
      1: {
        label: 'Terbatas',
        points: 6.25,
        criteria:
          'Pembelajaran terisolasi di dalam kelas. Tugas dan latihan hanya dikerjakan untuk dinilai guru sendiri tanpa kaitan dengan dunia luar atau audiens nyata.'
      },
      2: {
        label: 'Berkembang',
        points: 12.5,
        criteria:
          'Menggunakan contoh atau kasus dari lingkungan sekitar, namun belum melibatkan kontak langsung dengan praktisi, komunitas, atau penerima manfaat nyata.'
      },
      3: {
        label: 'Matang',
        points: 18.75,
        criteria:
          'Bermitra dengan narasumber praktisi atau lembaga eksternal (puskesmas, petani, pengrajin lokal, UMKM) untuk memberikan wawasan kontekstual dan mentoring proyek.'
      },
      4: {
        label: 'Membudaya',
        points: 25.0,
        criteria:
          'Pembelajaran berbasis tempat nyata (Place-Based) berdaya dampak tinggi. Karya murid dipamerkan di ruang publik, diuji oleh audiens autentik, dan diadopsi untuk memecahkan persoalan riil komunitas.'
      }
    }
  }
];

// ========================================================================
// 14. SOAR STRATEGIC FRAMEWORK & 4 KERANGKA PEMBELAJARAN MENDALAM (PM)
// Kepemimpinan Pembelajaran Berbasis Inkuiri Apresiatif (Strengths, Opportunities, Aspirations, Results)
// ========================================================================

export type PMPillarKey = 'pedagogi' | 'lingkungan' | 'digital' | 'kemitraan';

export type SOARQuadrantType = 'strength' | 'opportunity' | 'aspiration' | 'result';

export interface SOARItem {
  id: string;
  quadrant: SOARQuadrantType;
  pillar: PMPillarKey;
  title: string;
  description: string;
  evidenceOrMetric: string;
  priority: 'Sangat Tinggi' | 'Tinggi' | 'Sedang';
  score: number; // 0 - 100
  assetType?: 'Modal Manusia' | 'Modal Sosial' | 'Modal Fisik' | 'Modal Lingkungan' | 'Modal Finansial' | 'Modal Budaya';
}

export interface SOARStrategicMatrixStrategy {
  id: string;
  type: 'S-O' | 'S-A' | 'O-R' | 'A-R';
  title: string;
  description: string;
  linkedPillars: PMPillarKey[];
  actionSteps: string[];
  targetOutcome: string;
  timeline: string;
  pic: string;
  progress: number; // 0 - 100
  status: 'Perencanaan' | 'Sedang Berjalan' | 'Tercapai';
}

export interface SOARAnalysisRecord {
  id: string;
  schoolName: string;
  schoolNpsn: string;
  academicYear: string;
  semester: string;
  date: string;
  title: string;
  focusPillarSummary?: string;
  leadSupervisor: string;
  supervisorNip: string;
  supervisorRole: string;
  headmasterName: string;
  headmasterNip: string;
  appreciativeInquiryStage: 'Discovery' | 'Dream' | 'Design' | 'Destiny';
  synthesisNotes: string;
  items: SOARItem[];
  strategies: SOARStrategicMatrixStrategy[];
  createdAt: string;
  updatedAt: string;
}

export interface PMPillarDefinition {
  key: PMPillarKey;
  number: number;
  name: string;
  shortName: string;
  subtitle: string;
  color: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  description: string;
  inquiryPrompts: {
    strength: string;
    opportunity: string;
    aspiration: string;
    result: string;
  };
}

export const PM_PILLAR_DEFINITIONS: Record<PMPillarKey, PMPillarDefinition> = {
  pedagogi: {
    key: 'pedagogi',
    number: 1,
    name: 'Praktik Pedagogis Berpusat Murid',
    shortName: 'Praktik Pedagogis',
    subtitle: 'Strategi, Model & Desain Pembelajaran Mendalam',
    color: 'emerald',
    badgeBg: 'bg-emerald-50',
    badgeBorder: 'border-emerald-200',
    badgeText: 'text-emerald-700',
    description:
      'Pemberdayaan guru dalam merancang pengalaman belajar mendalam berbasis masalah riil, inkuiri, pemodelan scaffolded, dan penilaian autentik.',
    inquiryPrompts: {
      strength: 'Apa praktik mengajar guru yang terbukti paling memicu antusiasme dan pemikiran kritis murid?',
      opportunity: 'Tren kurikulum, perangkat asesmen baru, atau program MGMP apa yang bisa memperkuat pedagogi guru?',
      aspiration: 'Bagaimana wujud ideal pengalaman belajar siswa di mana mereka sepenuhnya menjadi pemilik proses belajarnya?',
      result: 'Indikator autentik apa (proyek, unjuk kerja, portofolio) yang menunjukkan pemahaman murid benar-benar mendalam?'
    }
  },
  lingkungan: {
    key: 'lingkungan',
    number: 2,
    name: 'Lingkungan Belajar Berdaya Gugah',
    shortName: 'Lingkungan Belajar',
    subtitle: 'Iklim Psikologis, Keamanan Emosional & Agensi Waktu',
    color: 'amber',
    badgeBg: 'bg-amber-50',
    badgeBorder: 'border-amber-200',
    badgeText: 'text-amber-700',
    description:
      'Penciptaan rasa aman emosional, budaya bebas perundungan, penerimaan kegagalan sebagai proses belajar, dan optimalisasi waktu aktif belajar.',
    inquiryPrompts: {
      strength: 'Kondisi ruang kelas dan budaya positif apa yang membuat murid merasa nyaman berekspresi dan berani mencoba?',
      opportunity: 'Program anti-perundungan daerah atau pemanfaatan ruang terbuka apa yang belum dimaksimalkan?',
      aspiration: 'Suasana kelas dan sekolah impian seperti apa yang membangkitkan rasa memiliki dan kegembiraan belajar murid?',
      result: 'Bukti terukur apa (indeks well-being, penurunan absen, partisipasi aktif) yang menandakan lingkungan belajar berhasil?'
    }
  },
  digital: {
    key: 'digital',
    number: 3,
    name: 'Pemanfaatan Digital Berdampak',
    shortName: 'Pemanfaatan Digital',
    subtitle: 'Leveraging Digital (SAMR Model) & Literasi AI Etis',
    color: 'cyan',
    badgeBg: 'bg-cyan-50',
    badgeBorder: 'border-cyan-200',
    badgeText: 'text-cyan-700',
    description:
      'Penggunaan teknologi digital sebagai pendorong akselerasi capaian pembelajaran, bukan sekadar pengganti kertas (Redefinition & Modification SAMR).',
    inquiryPrompts: {
      strength: 'Alat digital, platform PMM, atau aplikasi edukasi apa yang telah dikuasai guru dan disenangi murid?',
      opportunity: 'Bantuan TIK Kemendikbud, akun belajar.id, atau AI edukasi apa yang dapat membuka cakrawala riset murid?',
      aspiration: 'Bagaimana murid memanfaatkan teknologi untuk memecahkan persoalan dunia nyata dan memproduksi karya global?',
      result: 'Metrik digital apa (portofolio digital, produk multimedia, penguasaan etika AI) yang membuktikan peningkatan kapasitas?'
    }
  },
  kemitraan: {
    key: 'kemitraan',
    number: 4,
    name: 'Kemitraan Pembelajaran Kolaboratif',
    shortName: 'Kemitraan Belajar',
    subtitle: 'Aliansi Murid-Guru, Antarmurid, Orang Tua & Komunitas',
    color: 'purple',
    badgeBg: 'bg-purple-50',
    badgeBorder: 'border-purple-200',
    badgeText: 'text-purple-700',
    description:
      'Perluasan ruang belajar melalui kemitraan yang setara antara guru-murid (co-design), kolaborasi antarmurid, keluarga, dan praktisi dunia nyata.',
    inquiryPrompts: {
      strength: 'Siapa saja mitra eksternal, tokoh lokal, atau orang tua yang memiliki hubungan baik dengan sekolah saat ini?',
      opportunity: 'Dunia usaha, kelompok tani/UMKM Sidrap, atau instansi publik mana yang berpotensi menjadi laboratorium nyata?',
      aspiration: 'Bagaimana bentuk aliansi belajar sekolah di mana dinding kelas runtuh dan masyarakat menjadi sumber belajar?',
      result: 'Bukti kolaborasi nyata apa (student-led conference, pameran publik, adopsi solusi oleh warga) yang terwujud?'
    }
  }
};

// ==========================================
// INSTRUMEN SUPERVISI MANAJERIAL KEPALA SEKOLAH
// 8 Dimensi Manajemen Sekolah Berbasis Skala 1 - 4
// ==========================================

export interface ManagerialIndicatorItem {
  id: string;
  dimensionKey: string;
  number: number;
  text: string;
  rubrics: {
    1: string;
    2: string;
    3: string;
    4: string;
  };
  evidenceGuidance?: string;
}

export interface ManagerialDimensionDef {
  key: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  iconName: string;
  color: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  items: ManagerialIndicatorItem[];
}

export interface ManagerialEvaluationRecord {
  id: string;
  principalId: string;
  principalName: string;
  principalNip: string;
  schoolName: string;
  date: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  scores: Record<string, number>; // itemId -> score (1-4)
  notes?: Record<string, string>; // itemId or dimensionKey -> note
  dimensionScores: Record<
    string,
    {
      total: number;
      max: number;
      percentage: number;
      average: number;
    }
  >;
  totalScore: number; // max 116
  finalScore: number; // 0 - 100
  predicate: 'Amat Baik (A)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (D)';
  catatanPengawas?: string;
  rekomendasiManajerial?: string;
  supervisorName: string;
  supervisorNip: string;
  documentationPhotos?: ManagerialActivityPhoto[];
  status: 'draft' | 'selesai';
  createdAt: string;
  updatedAt?: string;
}
import {
  COMPLETE_MANAGERIAL_DIMENSIONS,
  TOTAL_COMPLETE_ITEMS,
  MAX_COMPLETE_RAW_SCORE
} from '../data/managerialData';

export const MANAGERIAL_DIMENSIONS: ManagerialDimensionDef[] = COMPLETE_MANAGERIAL_DIMENSIONS;
export const TOTAL_MANAGERIAL_ITEMS = TOTAL_COMPLETE_ITEMS;
export const MAX_MANAGERIAL_RAW_SCORE = MAX_COMPLETE_RAW_SCORE;


/**
 * Hitung skor total, skor dimensi, skor akhir 0-100 dan predikat
 */
export function calculateManagerialScore(scores: Record<string, number>): {
  totalScore: number;
  finalScore: number;
  predicate: 'Amat Baik (A)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (D)';
  dimensionScores: Record<
    string,
    {
      total: number;
      max: number;
      percentage: number;
      average: number;
    }
  >;
  answeredCount: number;
} {
  let totalScore = 0;
  let answeredCount = 0;
  const dimensionScores: Record<
    string,
    {
      total: number;
      max: number;
      percentage: number;
      average: number;
    }
  > = {};

  MANAGERIAL_DIMENSIONS.forEach((dim) => {
    let dimTotal = 0;
    const dimMax = dim.items.length * 4;

    dim.items.forEach((item) => {
      const score = scores[item.id] || 0;
      if (score > 0) {
        dimTotal += score;
        totalScore += score;
        answeredCount++;
      }
    });

    const average = dim.items.length > 0 ? Number((dimTotal / dim.items.length).toFixed(2)) : 0;
    const percentage = dimMax > 0 ? Number(((dimTotal / dimMax) * 100).toFixed(1)) : 0;

    dimensionScores[dim.key] = {
      total: dimTotal,
      max: dimMax,
      percentage,
      average
    };
  });

  const finalScore = Number(((totalScore / MAX_MANAGERIAL_RAW_SCORE) * 100).toFixed(1));

  let predicate: 'Amat Baik (A)' | 'Baik (B)' | 'Cukup (C)' | 'Kurang (D)' = 'Kurang (D)';
  if (finalScore >= 91) {
    predicate = 'Amat Baik (A)';
  } else if (finalScore >= 81) {
    predicate = 'Baik (B)';
  } else if (finalScore >= 71) {
    predicate = 'Cukup (C)';
  }

  return {
    totalScore,
    finalScore,
    predicate,
    dimensionScores,
    answeredCount
  };
}

// ========================================================================
// 15. SWOT & TOWS MATRIX STRATEGIC ANALYSIS FOR SCHOOL PRINCIPALS
// Supervisi Manajerial: Analisis Kekuatan, Kelemahan, Peluang, Ancaman & Formulasi Strategi Terpadu
// ========================================================================

export type SWOTQuadrantType = 'strength' | 'weakness' | 'opportunity' | 'threat';
export type TOWSStrategyType = 'S-O' | 'W-O' | 'S-T' | 'W-T';

export interface SWOTItem {
  id: string;
  quadrant: SWOTQuadrantType;
  dimension: string; // e.g. 'Standar Pengelolaan', 'Standar Pendidik', 'Sarana Prasarana', 'Pembiayaan/RKAS', 'Kurikulum & Pembelajaran', 'Kemitraan & Budaya'
  title: string;
  description: string;
  impactOrEvidence: string;
  urgency: 'Sangat Tinggi' | 'Tinggi' | 'Sedang' | 'Rendah';
  score?: number; // 1 - 100
}

export interface TOWSStrategyItem {
  id: string;
  type: TOWSStrategyType; // S-O, W-O, S-T, W-T
  title: string;
  description: string;
  linkedStrengths?: string[];
  linkedWeaknesses?: string[];
  linkedOpportunities?: string[];
  linkedThreats?: string[];
  actionPlan: string[];
  targetOutput: string;
  timeline: string;
  pic: string;
  priority: 'Prioritas Utama' | 'Prioritas Menengah' | 'Jangka Panjang';
  status: 'Rencana' | 'Dalam Proses' | 'Terealisasi';
}

export interface SWOTAnalysisRecord {
  id: string;
  principalId?: string;
  schoolName: string;
  schoolNpsn: string;
  headmasterName: string;
  headmasterNip: string;
  headmasterRank?: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  date: string;
  title: string;
  focusArea: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;
  supervisorNotes: string;
  recommendation: string;
  items: SWOTItem[];
  strategies: TOWSStrategyItem[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

export type ProContraStatus = 'Terealisasi' | 'Dalam Proses' | 'Rencana Tindak Lanjut';

export interface AcademicProContraItem {
  id: string;
  aspek: string; // Aspek supervisi / inovasi akademik (misal: "Diferensiasi Pembelajaran", "Pemanfaatan PID (Papan Interaktif Digital)")
  pro: string; // Argumen pro / poin yang mendukung & manfaat pembelajaran
  kontra: string; // Argumen kontra / keberatan guru, kendala teknis & beban kerja
  analisisDampak: string; // Analisis dampak instruksional bila tantangan tidak dimitigasi
  aksiPenyelesaian: string; // Langkah aksi solutif / intervensi supervisi & mediasi pengawas
  status?: ProContraStatus;
}

export interface AcademicProContraRecord {
  id: string;
  title: string;
  schoolName: string;
  schoolNpsn?: string;
  teacherId?: string;
  teacherName?: string;
  teacherNip?: string;
  subject?: string;
  gradeClass?: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  date: string;
  headmasterName: string;
  headmasterNip: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;
  notes?: string;
  items: AcademicProContraItem[];
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// RENCANA PENDAMPINGAN BERDIFERENSIASI (RPB)
// Berdasarkan Perdirjen GTK No. 4831/B/HK.03.01/2023
// ==========================================

export type RPBQuadrant =
  | 'Kuadran I: Mandiri (Kapasitas Tinggi, Komitmen Tinggi)'
  | 'Kuadran II: Berdaya (Kapasitas Rendah, Komitmen Tinggi)'
  | 'Kuadran III: Statis (Kapasitas Tinggi, Komitmen Rendah)'
  | 'Kuadran IV: Perlu Intervensi Khusus (Kapasitas Rendah, Komitmen Rendah)';

export type RPBStrategy =
  | 'Pemacu Perubahan (Catalyst)'
  | 'Penguat Perubahan (Booster)'
  | 'Pemicu Perubahan (Trigger)'
  | 'Pendampingan Intensif (Intervensi Langsung)';

export type RPBMethod = 'Coaching' | 'Mentoring' | 'Fasilitasi' | 'Pelatihan' | 'Konsultasi';

export type RPBStage = 'Perencanaan Program' | 'Pelaksanaan Program' | 'Evaluasi & Refleksi';

export interface RPBItem {
  id: string;
  tahap: RPBStage;
  fokusAspek: string;
  metode: RPBMethod;
  aktivitasUtama: string;
  targetOutput: string;
  linimasa: string;
  pihakTerlibat: string;
  indikatorKeberhasilan: string;
  status: 'Terjadwal' | 'Sedang Berjalan' | 'Terealisasi';
}

export interface RPBRecord {
  id: string;
  title: string;
  principalId?: string;
  schoolName: string;
  schoolNpsn: string;
  headmasterName: string;
  headmasterNip: string;
  headmasterRank?: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  date: string;
  quadrant: RPBQuadrant;
  strategy: RPBStrategy;
  leadershipCapacity: 'Tinggi' | 'Sedang' | 'Rendah';
  changeCommitment: 'Tinggi' | 'Sedang' | 'Rendah';
  raporPriorities: string[];
  baselineDiagnosis: string;
  generalObjective: string;
  items: RPBItem[];
  supervisorNotes?: string;
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

// ==========================================
// POSISI MANA SAYA SEKARANG?
// Diagnosis Kedewasaan Manajerial Kepala Sekolah
// Berdasarkan Permendikbudristek 40/2021 & Model Kompetensi KS
// ==========================================

export type MaturityLevelId = 'inisiasi' | 'berkembang' | 'berdaya' | 'mahir';

export type ManagerialDimensionId =
  | 'dimensi_pbd'
  | 'dimensi_instruksional'
  | 'dimensi_sarana_digital'
  | 'dimensi_iklim_karakter'
  | 'dimensi_kemitraan';

export interface ManagerialMaturityRecord {
  id: string;
  title: string;
  date: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';

  // Principal & School Info
  principalId?: string;
  headmasterName: string;
  headmasterNip: string;
  headmasterRank?: string;
  schoolName: string;
  schoolNpsn?: string;

  // Supervisor Info
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;

  // Scores across 5 dimensions (1 - 4)
  scores: {
    dimensi_pbd: number;
    dimensi_instruksional: number;
    dimensi_sarana_digital: number;
    dimensi_iklim_karakter: number;
    dimensi_kemitraan: number;
  };
  dimensionNotes?: {
    dimensi_pbd?: string;
    dimensi_instruksional?: string;
    dimensi_sarana_digital?: string;
    dimensi_iklim_karakter?: string;
    dimensi_kemitraan?: string;
  };

  // Aggregates
  averageScore: number; // 1.00 - 4.00
  overallLevel: MaturityLevelId;
  overallLevelLabel: string;

  // Qualitative & AI Analysis
  strengthSummary: string;
  growthAreaSummary: string;
  aiActionRoadmap: string[];
  supervisorFeedback?: string;

  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

// ========================================================================
// PETA LANGKAH NYATA (30-60-90 HARI) / QUICK WINS ACTION PLAN
// ========================================================================

export type QuickWinsPhase = '30-days' | '60-days' | '90-days';
export type QuickWinsItemStatus = 'belum' | 'proses' | 'butuh_bantuan' | 'tuntas';

export interface QuickWinsActionItem {
  id: string;
  phase: QuickWinsPhase;
  phaseTitle: string; // e.g. "Fase 1 (Hari 1–30): Fondasi & Kemenangan Cepat"
  week: string; // e.g. "Minggu 1–2"
  actionTitle: string; // Aksi Nyata Konkret
  actionDetail: string; // Deskripsi & Langkah Pelaksanaan
  pic: string; // Penanggung Jawab: Guru Sasaran, Kepala Sekolah, Pengawas Pembina, Kombel
  evidenceTarget: string; // Bukti Nyata Lapangan (artefak, modul, asesmen, foto kegiatan)
  status: QuickWinsItemStatus;
  notes?: string; // Catatan Lapangan / Kendala / Catatan Dukungan Pengawas
}

export interface QuickWinsRecord {
  id: string;
  title: string;
  schoolName: string;
  schoolNpsn: string;
  headmasterName: string;
  headmasterNip: string;
  headmasterRank?: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;
  academicYear: string;
  semester: string;
  startDate: string; // YYYY-MM-DD
  targetPillar: string; // e.g. "Pembelajaran Berdiferensiasi & PMM", "Iklim Keamanan & Karakter"
  rpbStrategy?: string; // e.g. "Pemacu Perubahan (Catalyst)"
  beforeCondition: string; // Kondisi Awal Lapangan (Sebelum Pendampingan)
  expectedImpact: string; // Dampak Nyata Terwujud pada Hari ke-90
  items: QuickWinsActionItem[];
  supervisorNotes?: string; // Catatan & Komitmen Kawalan Pengawas Pembina
  status: 'draft' | 'berjalan' | 'tuntas';
  createdAt: string;
  updatedAt: string;
}

// ========================================================================
// REFLEKSI 360° & PESAN MORAL PENGAWAS (2 PINTU MANDIRI + 1 ARSIP LAPANGAN)
// ========================================================================

export type MoralFeedbackCategory =
  | 'apresiasi_penguat'
  | 'nasihat_pengingat'
  | 'suasana_psikologis'
  | 'harapan_doa';

export type MoralFeedbackSource =
  | 'mandiri_guru'
  | 'mandiri_kepsek'
  | 'catatan_lapangan';

export type MoralFeedbackStatus = 'baru' | 'direfleksikan' | 'tindak_lanjut';

export interface MoralBarometerScores {
  menenangkan: number;
  mendengarkan: number;
  solutif: number;
  memuliakan: number;
}

export interface MoralFeedbackRecord {
  id: string;
  date: string;
  schoolName: string;
  schoolNpsn?: string;
  senderRole: 'Guru' | 'Kepala Sekolah' | 'Komunitas Belajar';
  isAnonymous: boolean;
  senderName: string;
  senderSubjectOrTitle?: string;
  sourceChannel: MoralFeedbackSource;
  category: MoralFeedbackCategory;
  barometer: MoralBarometerScores;
  averageScore: number;
  message: string;
  specificMoment?: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorReflection?: string;
  supervisorCommitment?: string;
  reflectedAt?: string;
  status: MoralFeedbackStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MoralAISynthesis {
  generatedAt: string;
  overallTone: string;
  keyStrengthsToKeep: string[];
  blindSpotsToWatch: string[];
  personalCommitments: string[];
  closingReflection: string;
}

export const MORAL_CATEGORY_LABELS: Record<
  MoralFeedbackCategory,
  { label: string; shortLabel: string; description: string; badgeColor: string }
> = {
  apresiasi_penguat: {
    label: 'Apresiasi & Penguat Jiwa',
    shortLabel: 'Apresiasi',
    description: 'Hal baik dari cara pendampingan pengawas yang menyentuh hati dan patut dijaga.',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200'
  },
  nasihat_pengingat: {
    label: 'Nasihat & Pengingat Moral',
    shortLabel: 'Nasihat Moral',
    description: 'Pengingat halus dan masukan jujur agar pengawas tetap rendah hati, sabar, dan adil.',
    badgeColor: 'bg-amber-50 text-amber-800 border-amber-200'
  },
  suasana_psikologis: {
    label: 'Kesan Suasana Psikologis',
    shortLabel: 'Iklim Psikologis',
    description: 'Kesan batin guru & kepala sekolah terkait rasa aman, nyaman, atau ketegangan saat supervisi.',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-200'
  },
  harapan_doa: {
    label: 'Harapan & Doa Pendidikan',
    shortLabel: 'Harapan & Doa',
    description: 'Harapan tulus dan doa pendidik untuk arah pembinaan sekolah binaan ke depan.',
    badgeColor: 'bg-indigo-50 text-indigo-800 border-indigo-200'
  }
};

export const MORAL_SOURCE_LABELS: Record<
  MoralFeedbackSource,
  { label: string; shortLabel: string; badgeColor: string }
> = {
  mandiri_guru: {
    label: 'Pintu 1: Kiriman Mandiri Guru (Tanpa Login / Kiosk)',
    shortLabel: 'Kiriman Guru',
    badgeColor: 'bg-teal-50 text-teal-800 border-teal-200'
  },
  mandiri_kepsek: {
    label: 'Pintu 2: Kiriman Mandiri Kepala Sekolah (Akun Binaan)',
    shortLabel: 'Kiriman Kepsek',
    badgeColor: 'bg-blue-50 text-blue-800 border-blue-200'
  },
  catatan_lapangan: {
    label: 'Pintu 3: Catatan Lapangan / Lisan oleh Pengawas',
    shortLabel: 'Catatan Lapangan',
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-300'
  }
};

// ========================================================================
// INTERPRETASI TEMUAN, KONTRIBUSI & SINTESIS TERPADU PENGAWAS
// ========================================================================

export type FindingDomainKey =
  | 'Akademik & Pedagogik'
  | 'Manajerial & Kepemimpinan'
  | 'Pembelajaran Mendalam (PM)'
  | 'Iklim & Suara Hati 360°';

export type ContributionRecipientKey =
  | 'Guru & Pembelajaran Kelas'
  | 'Kepala Sekolah & Tata Kelola'
  | 'Pengawas & Ekosistem Binaan'
  | 'Konseptual / Best Practice Daerah';

export interface FindingInterpretationItem {
  id: string;
  domain: FindingDomainKey;
  findingTitle: string;
  empiricalData: string;
  interpretation: string;
  rootCauseOrFactor: string;
  implication: string;
  priority: 'Tinggi' | 'Menengah' | 'Penguatan';
}

export interface ContributionDimensionItem {
  id: string;
  recipient: ContributionRecipientKey;
  title: string;
  beforeState: string;
  concreteContribution: string;
  measuredImpact: string;
  supportingEvidence: string;
}

export interface SynthesisPropositionItem {
  id: string;
  theme: string;
  crossModuleThread: string;
  synthesisStatement: string;
  strategicRecommendation: string;
  picAndHorizon: string;
}

export interface SynthesisSnapshotMetrics {
  totalTeachers: number;
  totalPrincipals: number;
  totalSupervisions: number;
  avgSupervisionScore: number;
  totalPMReports: number;
  totalLearningEnv: number;
  totalDigitalPM: number;
  totalPartnershipPM: number;
  totalContextualProblems: number;
  totalSOAR: number;
  totalSWOT: number;
  totalRPB: number;
  totalQuickWins: number;
  totalMaturity: number;
  totalMoralFeedbacks: number;
  avgMoralBarometer: number;
}

export interface SynthesisContributionRecord {
  id: string;
  title: string;
  scopeLabel: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  date: string;
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  supervisorRank?: string;
  headmasterName?: string;
  headmasterNip?: string;
  executiveSummary: string;
  interpretations: FindingInterpretationItem[];
  contributions: ContributionDimensionItem[];
  syntheses: SynthesisPropositionItem[];
  grandSynthesisStatement: string;
  closingReflection: string;
  snapshotMetrics?: SynthesisSnapshotMetrics;
  status: 'draft' | 'final';
  createdAt: string;
  updatedAt: string;
}

// =========================================================================
// TELAAH MODUL AJAR / RPP KURIKULUM MERDEKA (Deep Learning & Alignment)
// =========================================================================

export type RppReviewScore = 0 | 1 | 2;

export type RppReviewSectionCode = 'I' | 'II' | 'III' | 'IV' | 'V' | 'VI';

export interface RppReviewIndicator {
  id: number;
  sectionCode: RppReviewSectionCode;
  sectionTitle: string;
  text: string;
}

export interface RppReviewSection {
  code: RppReviewSectionCode;
  title: string;
  indicatorIds: number[];
}

export const RPP_REVIEW_SECTIONS: RppReviewSection[] = [
  { code: 'I', title: 'Identitas & Informasi Umum', indicatorIds: [1, 2, 3, 4] },
  { code: 'II', title: 'Komponen Inti: Tujuan & Pemahaman', indicatorIds: [5, 6, 7] },
  { code: 'III', title: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam', indicatorIds: [8, 9, 10, 11, 12, 13] },
  { code: 'IV', title: 'Asesmen & Tindak Lanjut', indicatorIds: [14, 15, 16, 17] },
  { code: 'V', title: 'Validitas & Keselarasan Konstruktif (Alignment)', indicatorIds: [18, 19] },
  { code: 'VI', title: 'Lampiran Pendukung', indicatorIds: [20, 21] }
];

export const RPP_REVIEW_INDICATORS: RppReviewIndicator[] = [
  // I. Identitas & Informasi Umum
  {
    id: 1,
    sectionCode: 'I',
    sectionTitle: 'Identitas & Informasi Umum',
    text: 'Mencantumkan identitas lengkap (penyusun, satuan pendidikan, tahun ajaran, jenjang/fase/kelas, alokasi waktu).'
  },
  {
    id: 2,
    sectionCode: 'I',
    sectionTitle: 'Identitas & Informasi Umum',
    text: 'Mencantumkan kompetensi awal (hasil asesmen awal/kesiapan belajar murid) sebagai pijakan perencanaan.'
  },
  {
    id: 3,
    sectionCode: 'I',
    sectionTitle: 'Identitas & Informasi Umum',
    text: 'Mencantumkan 8 Dimensi Profil Lulusan / Profil Pelajar Pancasila yang relevan dengan topik dan aktivitas belajar (Keimanan & Ketakwaan, Kewargaan, Penalaran Kritis, Kreativitas, Kolaborasi, Kemandirian, Kesehatan, Komunikasi).'
  },
  {
    id: 4,
    sectionCode: 'I',
    sectionTitle: 'Identitas & Informasi Umum',
    text: 'Mencantumkan sarana prasarana, target peserta didik, praktik pedagogis (model/strategi), lingkungan belajar, dan pemanfaatan digital (jika relevan).'
  },
  // II. Komponen Inti: Tujuan & Pemahaman
  {
    id: 5,
    sectionCode: 'II',
    sectionTitle: 'Komponen Inti: Tujuan & Pemahaman',
    text: 'Tujuan Pembelajaran (TP) dirumuskan secara operasional (memuat kompetensi dan lingkup materi) serta selaras dengan CP.'
  },
  {
    id: 6,
    sectionCode: 'II',
    sectionTitle: 'Komponen Inti: Tujuan & Pemahaman',
    text: 'Mencantumkan Pemahaman Bermakna (manfaat kontekstual jangka panjang yang diperoleh murid setelah belajar).'
  },
  {
    id: 7,
    sectionCode: 'II',
    sectionTitle: 'Komponen Inti: Tujuan & Pemahaman',
    text: 'Mencantumkan Pertanyaan Pemantik yang memantik rasa ingin tahu, berpikir kritis, dan eksplorasi konsep.'
  },
  // III. Langkah Kegiatan & Pengalaman Pembelajaran Mendalam
  {
    id: 8,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Pendahuluan: Memuat apersepsi kontekstual, motivasi, penyampaian tujuan, dan asesmen awal untuk memetakan kesiapan murid.'
  },
  {
    id: 9,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Kegiatan Inti (Siklus Pembelajaran Mendalam): Dirancang dengan prinsip Berkesadaran (Mindful), Bermakna (Meaningful), dan Menggembirakan (Joyful) melalui pengalaman belajar Memahami – Mengaplikasi – Merefleksi.'
  },
  {
    id: 10,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Diferensiasi Pembelajaran: Memuat penyesuaian konten, proses, atau produk sesuai kesiapan, minat, atau profil belajar murid.'
  },
  {
    id: 11,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Integrasi Program Prioritas & Karakter: Mengintegrasikan penguatan literasi-numerasi, pembiasaan karakter (7 Kebiasaan Anak Indonesia Hebat / budaya positif), dan/atau kecakapan digital/koding secara natural dalam aktivitas.'
  },
  {
    id: 12,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Penutup: Memuat kegiatan refleksi mendalam (murid dan guru), penyimpulan bersama, serta umpan balik/tindak lanjut pertemuan berikutnya.'
  },
  {
    id: 13,
    sectionCode: 'III',
    sectionTitle: 'Langkah Kegiatan & Pengalaman Pembelajaran Mendalam',
    text: 'Pembagian alokasi waktu pada pendahuluan, inti, dan penutup proporsional dan realistis.'
  },
  // IV. Asesmen & Tindak Lanjut
  {
    id: 14,
    sectionCode: 'IV',
    sectionTitle: 'Asesmen & Tindak Lanjut',
    text: 'Merancang asesmen awal (assessment as/for learning) untuk memetakan kemampuan prasyarat murid.'
  },
  {
    id: 15,
    sectionCode: 'IV',
    sectionTitle: 'Asesmen & Tindak Lanjut',
    text: 'Merancang asesmen formatif (proses) beserta instrumen observasi/kinerja dan rubrik/KKTP (Kriteria Ketercapaian Tujuan Pembelajaran).'
  },
  {
    id: 16,
    sectionCode: 'IV',
    sectionTitle: 'Asesmen & Tindak Lanjut',
    text: 'Merancang asesmen sumatif (akhir lingkup materi/tujuan) yang mengukur pemahaman mendalam dan penalaran kritis (HOTS).'
  },
  {
    id: 17,
    sectionCode: 'IV',
    sectionTitle: 'Asesmen & Tindak Lanjut',
    text: 'Mencantumkan rencana program pengayaan dan remedial berdasarkan hasil asesmen.'
  },
  // V. Validitas & Keselarasan Konstruktif (Alignment)
  {
    id: 18,
    sectionCode: 'V',
    sectionTitle: 'Validitas & Keselarasan Konstruktif (Alignment)',
    text: 'Terdapat benang merah yang konsisten antara rumusan TP → Aktivitas Inti → Instrumen Asesmen (tidak ada tujuan yang tidak diajarkan atau soal yang melenceng dari tujuan).'
  },
  {
    id: 19,
    sectionCode: 'V',
    sectionTitle: 'Validitas & Keselarasan Konstruktif (Alignment)',
    text: 'Tingkat kedalaman kognitif pada langkah pembelajaran sepadan dengan tuntutan kata kerja operasional pada TP dan soal asesmen.'
  },
  // VI. Lampiran Pendukung
  {
    id: 20,
    sectionCode: 'VI',
    sectionTitle: 'Lampiran Pendukung',
    text: 'Melampirkan Lembar Kerja Peserta Didik (LKPD) yang mendorong eksplorasi/aplikasi konsep dengan instruksi yang jelas.'
  },
  {
    id: 21,
    sectionCode: 'VI',
    sectionTitle: 'Lampiran Pendukung',
    text: 'Melampirkan bahan bacaan guru & murid, glosarium, serta daftar pustaka yang relevan dan mutakhir.'
  }
];

export const RPP_REVIEW_MAX_SCORE = 42;

export type RppReviewCategoryLabel =
  | 'Amat Baik'
  | 'Baik'
  | 'Cukup'
  | 'Kurang';

export function getRppReviewCategory(finalScore: number): {
  label: RppReviewCategoryLabel;
  description: string;
} {
  if (finalScore >= 91) {
    return {
      label: 'Amat Baik',
      description: 'Sangat Layak digunakan tanpa revisi'
    };
  }
  if (finalScore >= 81) {
    return {
      label: 'Baik',
      description: 'Layak digunakan dengan catatan kecil'
    };
  }
  if (finalScore >= 71) {
    return {
      label: 'Cukup',
      description: 'Perlu perbaikan pada beberapa komponen inti/keselarasan'
    };
  }
  return {
    label: 'Kurang',
    description: 'Perlu pendampingan/coaching dan revisi menyeluruh'
  };
}

export function calculateRppReviewTotals(scores: Record<number, RppReviewScore | undefined>): {
  totalScore: number;
  finalScore: number;
  answeredCount: number;
  category: RppReviewCategoryLabel;
  categoryDescription: string;
} {
  let totalScore = 0;
  let answeredCount = 0;
  RPP_REVIEW_INDICATORS.forEach((ind) => {
    const val = scores[ind.id];
    if (val === 0 || val === 1 || val === 2) {
      totalScore += val;
      answeredCount += 1;
    }
  });
  const finalScore = Math.round((totalScore / RPP_REVIEW_MAX_SCORE) * 1000) / 10;
  const cat = getRppReviewCategory(finalScore);
  return {
    totalScore,
    finalScore,
    answeredCount,
    category: cat.label,
    categoryDescription: cat.description
  };
}

export interface RppReviewRecord {
  id: string;
  teacherId?: string;
  satuanPendidikan: string;
  namaGuru: string;
  nipGuru: string;
  mapelFaseKelas: string;
  topikMateri: string;
  alokasiWaktu: string;
  tanggalTelaah: string;
  academicYear?: string;
  semester?: 'Ganjil' | 'Genap';
  reviewerRole: 'Kepala Sekolah' | 'Pengawas Sekolah';
  reviewerName: string;
  reviewerNip: string;
  reviewerRank?: string;
  scores: Record<number, RppReviewScore>;
  notes: Record<number, string>;
  totalScore: number;
  finalScore: number;
  category: RppReviewCategoryLabel;
  categoryDescription: string;
  strengthsNote: string;
  improvementsNote: string;
  followUpRecommendation: string;
  status: 'draft' | 'selesai';
  createdAt: string;
  updatedAt: string;
}

// =========================================================================
// TRIANGULASI DATA & ANALISIS CONSTRUCTIVE ALIGNMENT (CP-TP-ATP-MATERI ESENSIAL)
// 5 Lampiran Lengkap Instrumen Penelitian & Supervisi Pembelajaran Mendalam
// =========================================================================

export type DocAlignmentScore = 1 | 2 | 3;
export type DeepLearningObsScore = 0 | 1 | 2;
export type ExpertValidationScore = 1 | 2 | 3 | 4;
export type ExpertValidationConclusion =
  | 'Layak digunakan tanpa revisi'
  | 'Layak digunakan dengan revisi sesuai saran'
  | 'Tidak layak digunakan';

export interface TriangulationFocusDef {
  no: number;
  focusTitle: string;
  aspect: string;
  operationalIndicators: string[];
  docCodes: string[];
  obsCodes: string[];
  teacherInterviewCodes: string[];
  principalInterviewCodes: string[];
  codeSummary: string;
}

export const CONSTRUCTIVE_ALIGNMENT_TITLE =
  'Analisis Constructive Alignment Capaian Pembelajaran, Tujuan Pembelajaran, Alur Tujuan Pembelajaran, dan Materi Esensial dalam Mewujudkan Pembelajaran Mendalam di Sekolah Dasar';

export const TRIANGULATION_BLUEPRINT: TriangulationFocusDef[] = [
  {
    no: 1,
    focusTitle: 'Keselarasan Perumusan TP dan ATP terhadap CP',
    aspect: 'Penurunan CP ke TP & Pengurutan ATP',
    operationalIndicators: [
      'Kelengkapan pemetaan elemen CP',
      'Ketepatan kompetensi & konten TP',
      'Logika pengurutan ATP (prasyarat/progresif)',
      'Proporsi alokasi waktu eksplorasi',
      'Kontekstualisasi ATP sesuai karakteristik siswa'
    ],
    docCodes: ['D.1', 'D.2', 'D.3', 'D.4', 'D.5'],
    obsCodes: ['O.2'],
    teacherInterviewCodes: ['W.G1', 'W.G2'],
    principalInterviewCodes: ['W.KS1'],
    codeSummary: 'Dokumen: D.1, D.2, D.3, D.4, D.5 | Observasi: O.2 | Wawancara: W.G1, W.G2, W.KS1'
  },
  {
    no: 2,
    focusTitle: 'Ketepatan Seleksi Materi Esensial & Keselarasan Asesmen',
    aspect: 'Reduksi Didaktik & Validitas Evaluasi',
    operationalIndicators: [
      'Fokus pada konsep inti (big ideas)',
      'Pemangkasan materi hafalan/non-esensial',
      'Kesesuaian level kognitif asesmen dengan TP'
    ],
    docCodes: ['D.6', 'D.7', 'D.8'],
    obsCodes: ['O.1', 'O.5'],
    teacherInterviewCodes: ['W.G3', 'W.G5'],
    principalInterviewCodes: ['W.KS2'],
    codeSummary: 'Dokumen: D.6, D.7, D.8 | Observasi: O.1, O.5 | Wawancara: W.G3, W.G5, W.KS2'
  },
  {
    no: 3,
    focusTitle: 'Perwujudan Pembelajaran Mendalam (Deep Learning) & Faktor Pendukung/Penghambat',
    aspect: 'Praktik Kelas Berkesadaran, Bermakna, & Menggembirakan',
    operationalIndicators: [
      'Aktivasi pengetahuan prasyarat',
      'Eksplorasi & penalaran tingkat tinggi',
      'Koneksi antarkonsep & konteks nyata',
      'Asesmen formatif & umpan balik',
      'Refleksi kesadaran belajar siswa'
    ],
    docCodes: [],
    obsCodes: ['O.1', 'O.2', 'O.3', 'O.4', 'O.5', 'O.6'],
    teacherInterviewCodes: ['W.G1', 'W.G2', 'W.G3', 'W.G4', 'W.G5'],
    principalInterviewCodes: ['W.KS1', 'W.KS2', 'W.KS3'],
    codeSummary: 'Observasi: O.1 – O.6 | Wawancara: W.G1 – W.G5, W.KS1 – W.KS3'
  }
];

export const DOC_ALIGNMENT_CHECKLIST_LABELS: Record<
  'cp' | 'atp' | 'modulAjar' | 'bahanAjar' | 'asesmen',
  string
> = {
  cp: 'Dokumen CP',
  atp: 'Dokumen ATP',
  modulAjar: 'Modul Ajar/RPP',
  bahanAjar: 'Bahan Ajar',
  asesmen: 'Kisi-kisi & Soal Asesmen'
};

export interface DocAlignmentItemDef {
  code: 'D.1' | 'D.2' | 'D.3' | 'D.4' | 'D.5' | 'D.6' | 'D.7' | 'D.8';
  title: string;
  indicator: string;
  criteria3: string;
  criteria2: string;
  criteria1: string;
}

export const DOCUMENT_ALIGNMENT_ITEMS: DocAlignmentItemDef[] = [
  {
    code: 'D.1',
    title: 'Pemetaan Elemen CP',
    indicator: 'Seluruh elemen kompetensi pada CP fase terpetakan ke dalam TP.',
    criteria3: 'Semua elemen terpetakan utuh.',
    criteria2: 'Sebagian elemen terpetakan.',
    criteria1: 'Banyak elemen CP terlewat.'
  },
  {
    code: 'D.2',
    title: 'Ketepatan Rumusan TP',
    indicator: 'TP memuat kompetensi (kata kerja terukur) + lingkup materi sesuai CP.',
    criteria3: 'Kompetensi & konten setara CP.',
    criteria2: 'Kata kerja terlalu umum/kabur.',
    criteria1: 'Tidak mencerminkan tuntutan CP.'
  },
  {
    code: 'D.3',
    title: 'Logika Urutan ATP',
    indicator: 'TP disusun berurutan (sederhana ke kompleks / prasyarat ke lanjutan).',
    criteria3: 'Alur sangat logis & sistematis.',
    criteria2: 'Alur cukup runtut tapi ada loncatan.',
    criteria1: 'Urutan acak / sekadar ikut bab buku.'
  },
  {
    code: 'D.4',
    title: 'Proporsi Alokasi Waktu',
    indicator: 'Pembagian JP memberi ruang cukup untuk pendalaman konsep.',
    criteria3: 'JP proporsional untuk eksplorasi.',
    criteria2: 'JP padat namun masih realistis.',
    criteria1: 'JP tidak realistis / mengejar target bab.'
  },
  {
    code: 'D.5',
    title: 'Kontekstualisasi ATP',
    indicator: 'Terdapat bukti penyesuaian ATP dengan karakteristik murid/sekolah.',
    criteria3: 'Terlihat adaptasi lokal yang jelas.',
    criteria2: 'Modifikasi minimal pada redaksi.',
    criteria1: 'Salinan utuh dari platform digital.'
  },
  {
    code: 'D.6',
    title: 'Fokus Konsep Inti (Materi Esensial)',
    indicator: 'Bahan ajar berfokus pada konsep prasyarat utama (big ideas).',
    criteria3: 'Materi mengerucut pada konsep inti.',
    criteria2: 'Konsep inti ada tapi bercampur pengayaan.',
    criteria1: 'Materi didominasi hafalan/definisi.'
  },
  {
    code: 'D.7',
    title: 'Reduksi Materi Non-Esensial',
    indicator: 'Guru memangkas materi periferal agar beban kognitif terjaga.',
    criteria3: 'Terlihat pemangkasan materi berlebih.',
    criteria2: 'Pemangkasan dilakukan sebagian kecil.',
    criteria1: 'Semua isi buku teks dimasukkan utuh.'
  },
  {
    code: 'D.8',
    title: 'Keselarasan Asesmen',
    indicator: 'Instrumen asesmen mengukur level kognitif yang setara dengan TP.',
    criteria3: 'Soal/rubrik sesuai level kognitif TP.',
    criteria2: 'Sebagian soal turun ke level hafalan.',
    criteria1: 'Asesmen tidak nyambung dengan TP.'
  }
];

export interface DeepLearningObsItemDef {
  code: 'O.1' | 'O.2' | 'O.3' | 'O.4' | 'O.5' | 'O.6';
  dimension: string;
  indicator: string;
}

export const DEEP_LEARNING_OBS_ITEMS: DeepLearningObsItemDef[] = [
  {
    code: 'O.1',
    dimension: 'Fokus Materi Esensial',
    indicator:
      'Alokasi waktu kelas terpusat pada pendalaman konsep kunci; siswa tidak habis waktu menyalin catatan panjang dari papan/buku.'
  },
  {
    code: 'O.2',
    dimension: 'Aktivasi Pengetahuan Awal',
    indicator:
      'Guru mengaitkan konsep baru dengan materi prasyarat (sesuai urutan ATP) dan pengalaman konkret siswa.'
  },
  {
    code: 'O.3',
    dimension: 'Eksplorasi & Penalaran Kritis',
    indicator:
      'Siswa diajak menyelidiki, membandingkan, berdiskusi, atau memecahkan masalah (bukan sekadar mendengar ceramah).'
  },
  {
    code: 'O.4',
    dimension: 'Koneksi Antarkonsep',
    indicator:
      'Guru memfasilitasi siswa menghubungkan konsep yang dipelajari dengan fenomena kehidupan nyata atau mata pelajaran lain.'
  },
  {
    code: 'O.5',
    dimension: 'Asesmen Formatif Berjalan',
    indicator:
      'Guru memeriksa pemahaman siswa di tengah proses belajar dan memberikan umpan balik konstruktif sebelum berpindah materi.'
  },
  {
    code: 'O.6',
    dimension: 'Refleksi Kesadaran Belajar',
    indicator:
      'Di akhir pembelajaran, siswa menyimpulkan makna materi dan merefleksikan pemahaman serta kesulitan belajarnya.'
  }
];

export interface InterviewItemDef {
  code: string;
  topic: string;
  question: string;
  note?: string;
}

export const TEACHER_INTERVIEW_ITEMS: InterviewItemDef[] = [
  {
    code: 'W.G1',
    topic: 'Analisis CP menjadi TP',
    question:
      'Bagaimana langkah Bapak/Ibu saat pertama kali membaca CP di awal tahun ajaran sebelum menurunkannya menjadi TP? Bagian mana yang paling menantang untuk diterjemahkan?'
  },
  {
    code: 'W.G2',
    topic: 'Penyusunan & Kontekstualisasi ATP',
    question:
      'Apakah ATP yang digunakan saat ini disusun mandiri, melalui KKG/Kombel, atau diunduh dari platform digital? Bagian mana yang Bapak/Ibu sesuaikan dengan kondisi murid di kelas ini?'
  },
  {
    code: 'W.G3',
    topic: 'Kriteria Seleksi Materi Esensial',
    question:
      'Buku paket memuat banyak sekali materi dan subbab. Bagaimana cara Bapak/Ibu menentukan mana materi esensial yang wajib diajarkan mendalam dan mana yang bisa dipangkas?'
  },
  {
    code: 'W.G4',
    topic: 'Keselarasan Perencanaan & Praktik Kelas',
    note: 'Disesuaikan dengan hasil observasi',
    question:
      'Saat pembelajaran tadi, terlihat bagian [sebutkan temuan observasi] cukup menyita waktu. Faktor apa yang membuat pelaksanaan di kelas berjalan seperti itu dibandingkan rencana di ATP?'
  },
  {
    code: 'W.G5',
    topic: 'Keselarasan Asesmen',
    note: 'Disesuaikan dengan analisis soal',
    question:
      'Bagaimana cara Bapak/Ibu memastikan soal ulangan atau asesmen harian benar-benar mengukur TP yang sudah dirancang, serta sejauh mana soal ujian bersama (gugus/kecamatan) memengaruhi pilihan materi Bapak/Ibu?'
  }
];

export const PRINCIPAL_INTERVIEW_ITEMS: InterviewItemDef[] = [
  {
    code: 'W.KS1',
    topic: 'Kebijakan Penjaminan Mutu Perangkat',
    question:
      'Bagaimana mekanisme sekolah dalam memeriksa keselarasan antara CP, TP, ATP, dan materi esensial sebelum guru mulai mengajar di awal semester?'
  },
  {
    code: 'W.KS2',
    topic: 'Peran Komunitas Belajar (Kombel/KKG)',
    question:
      'Sejauh mana forum Kombel di sekolah dimanfaatkan untuk membedah CP dan menyepakati materi esensial antarguru fase?'
  },
  {
    code: 'W.KS3',
    topic: 'Kendala Transformasi Pembelajaran Mendalam',
    question:
      'Menurut hasil supervisi Bapak/Ibu, apa hambatan utama guru untuk beralih dari pola mengejar ketuntasan bab buku teks menuju pembelajaran mendalam?'
  }
];

export interface ExpertValidationItemDef {
  id: number;
  aspect: string;
  indicator: string;
}

export const EXPERT_VALIDATION_ITEMS: ExpertValidationItemDef[] = [
  {
    id: 1,
    aspect: 'Validitas Isi (Content Validity)',
    indicator:
      'Kesesuaian indikator instrumen dengan konsep Constructive Alignment, Kurikulum Merdeka (CP–TP–ATP–Materi Esensial), dan Pembelajaran Mendalam.'
  },
  {
    id: 2,
    aspect: 'Validitas Konstruk',
    indicator:
      'Keterpaduan dan keterkaitan antara instrumen analisis dokumen, lembar observasi, dan pedoman wawancara (triangulasi teknik & sumber).'
  },
  {
    id: 3,
    aspect: 'Kejelasan Rubrik & Pengukuran',
    indicator:
      'Kejelasan kriteria penskoran (skala 1–3 pada dokumen dan 0–2 pada observasi) sehingga meminimalkan subjektivitas penilai.'
  },
  {
    id: 4,
    aspect: 'Kebahasaan & Keterbacaan',
    indicator:
      'Rumusan kalimat pertanyaan wawancara dan pernyataan indikator jelas, baku, komunikatif, serta tidak menimbulkan makna ganda.'
  }
];

export const CA_DOC_MAX_SCORE = 24;
export const CA_OBS_MAX_SCORE = 12;
export const CA_VALIDATION_MAX_SCORE = 16;

export interface ConstructiveAlignmentRecord {
  id: string;
  teacherId?: string;
  // Lampiran 2: Identitas Dokumen
  satuanPendidikan: string;
  kodeInforman: string;
  namaGuru: string;
  faseKelasMapel: string;
  tanggalAnalisis: string;
  kelengkapanBerkas: {
    cp: boolean;
    atp: boolean;
    modulAjar: boolean;
    bahanAjar: boolean;
    asesmen: boolean;
  };
  docScores: Record<string, DocAlignmentScore>;
  docNotes: Record<string, string>;
  docTotalScore: number;
  docPercentage: number;

  // Lampiran 3: Observasi Pembelajaran Mendalam
  obsSekolahKelasFase: string;
  obsKodeGuruMapel: string;
  obsTopikMateri: string;
  obsHariTanggalJam: string;
  obsScores: Record<string, DeepLearningObsScore>;
  obsNotes: Record<string, string>;
  obsTotalScore: number;
  obsPercentage: number;

  // Lampiran 4: Wawancara Mendalam (Guru & Kepala Sekolah)
  teacherInterviewAnswers: Record<string, string>;
  principalInterviewAnswers: Record<string, string>;
  interviewSummaryNote: string;

  // Lampiran 5: Validasi Ahli (Expert Judgment)
  validationScores: Record<number, ExpertValidationScore>;
  validationNotes: string;
  validationConclusion: ExpertValidationConclusion;
  validationCityDate: string;
  validatorName: string;
  validatorNipNidn: string;

  // Triangulasi & Status
  triangulationSynthesis: string;
  status: 'draft' | 'selesai';
  createdAt: string;
  updatedAt: string;
}

export function calculateConstructiveAlignmentMetrics(record: {
  docScores: Record<string, DocAlignmentScore | undefined>;
  obsScores: Record<string, DeepLearningObsScore | undefined>;
  teacherInterviewAnswers: Record<string, string | undefined>;
  principalInterviewAnswers: Record<string, string | undefined>;
  validationScores: Record<number, ExpertValidationScore | undefined>;
}) {
  let docTotal = 0;
  let docAnswered = 0;
  DOCUMENT_ALIGNMENT_ITEMS.forEach((item) => {
    const sc = record.docScores[item.code];
    if (sc === 1 || sc === 2 || sc === 3) {
      docTotal += sc;
      docAnswered += 1;
    }
  });
  const docPercentage = Math.round((docTotal / CA_DOC_MAX_SCORE) * 1000) / 10;

  let obsTotal = 0;
  let obsAnswered = 0;
  DEEP_LEARNING_OBS_ITEMS.forEach((item) => {
    const sc = record.obsScores[item.code];
    if (sc === 0 || sc === 1 || sc === 2) {
      obsTotal += sc;
      obsAnswered += 1;
    }
  });
  const obsPercentage = Math.round((obsTotal / CA_OBS_MAX_SCORE) * 1000) / 10;

  let valTotal = 0;
  let valAnswered = 0;
  EXPERT_VALIDATION_ITEMS.forEach((item) => {
    const sc = record.validationScores[item.id];
    if (sc === 1 || sc === 2 || sc === 3 || sc === 4) {
      valTotal += sc;
      valAnswered += 1;
    }
  });
  const valPercentage = Math.round((valTotal / CA_VALIDATION_MAX_SCORE) * 1000) / 10;

  const teacherInterviewAnswered = TEACHER_INTERVIEW_ITEMS.filter(
    (i) => (record.teacherInterviewAnswers[i.code] || '').trim().length > 0
  ).length;
  const principalInterviewAnswered = PRINCIPAL_INTERVIEW_ITEMS.filter(
    (i) => (record.principalInterviewAnswers[i.code] || '').trim().length > 0
  ).length;

  const gapDocVsObs = Math.round((docPercentage - obsPercentage) * 10) / 10;

  const focusMetrics = TRIANGULATION_BLUEPRINT.map((f) => {
    const fDocTotal = f.docCodes.reduce((acc, c) => acc + (record.docScores[c] || 0), 0);
    const fDocMax = f.docCodes.length * 3;
    const fDocPct = fDocMax > 0 ? Math.round((fDocTotal / fDocMax) * 100) : null;

    const fObsTotal = f.obsCodes.reduce((acc, c) => acc + (record.obsScores[c] || 0), 0);
    const fObsMax = f.obsCodes.length * 2;
    const fObsPct = fObsMax > 0 ? Math.round((fObsTotal / fObsMax) * 100) : null;

    const wTotal = f.teacherInterviewCodes.length + f.principalInterviewCodes.length;
    const wFilled =
      f.teacherInterviewCodes.filter((c) => (record.teacherInterviewAnswers[c] || '').trim().length > 0).length +
      f.principalInterviewCodes.filter((c) => (record.principalInterviewAnswers[c] || '').trim().length > 0).length;

    const diff = fDocPct !== null && fObsPct !== null ? Math.abs(fDocPct - fObsPct) : null;
    let statusLabel: 'Selaras Kuat' | 'Selaras Sebagian' | 'Kesenjangan' | 'Belum Lengkap' = 'Belum Lengkap';
    if (fObsPct !== null && (fDocPct !== null || f.docCodes.length === 0)) {
      if (diff !== null && diff > 25) statusLabel = 'Kesenjangan';
      else if ((fDocPct === null || fDocPct >= 80) && fObsPct >= 75) statusLabel = 'Selaras Kuat';
      else if ((fDocPct === null || fDocPct >= 60) && fObsPct >= 50) statusLabel = 'Selaras Sebagian';
      else statusLabel = 'Kesenjangan';
    }

    return {
      no: f.no,
      focusTitle: f.focusTitle,
      docPct: fDocPct,
      obsPct: fObsPct,
      interviewFilled: wFilled,
      interviewTotal: wTotal,
      statusLabel
    };
  });

  const overallAlignmentIndex =
    docAnswered > 0 && obsAnswered > 0
      ? Math.round(((docPercentage + obsPercentage) / 2) * 10) / 10
      : docAnswered > 0
      ? docPercentage
      : obsPercentage;

  const overallCategory =
    overallAlignmentIndex >= 85
      ? 'Sangat Selaras'
      : overallAlignmentIndex >= 67
      ? 'Selaras Sebagian'
      : 'Tidak Selaras / Perlu Penguatan';

  return {
    docTotal,
    docAnswered,
    docPercentage,
    obsTotal,
    obsAnswered,
    obsPercentage,
    valTotal,
    valAnswered,
    valPercentage,
    teacherInterviewAnswered,
    principalInterviewAnswered,
    gapDocVsObs,
    focusMetrics,
    overallAlignmentIndex,
    overallCategory
  };
}

// ==========================================
// MASDA: RUMUS MASTER ARTIKULASI PENGAWAS SEKOLAH
// (Masalah, Alasan, Sumber Bukti, Dampak, Aksi)
// ==========================================

export type MasdaContext =
  | 'Menyampaikan hasil supervisi akademik'
  | 'Memberikan umpan balik kepada guru'
  | 'Menyampaikan evaluasi kepada kepala sekolah'
  | 'Memimpin rapat pembinaan'
  | 'Berbicara di depan forum pendidikan'
  | 'Menanggapi pertanyaan yang membutuhkan argumentasi profesional';

export type MasdaTargetRole = 'Guru' | 'Kepala Sekolah' | 'Forum Pembinaan';

export type MasdaReasonStatus = 'dugaan' | 'terkonfirmasi';

export type MasdaEvidenceSource =
  | 'Hasil observasi kelas'
  | 'Catatan aktivitas murid'
  | 'Hasil asesmen'
  | 'Hasil wawancara dengan guru'
  | 'Dokumen perencanaan pembelajaran'
  | 'Rapor Pendidikan'
  | 'Hasil refleksi guru dan murid';

export const MASDA_CONTEXT_OPTIONS: MasdaContext[] = [
  'Menyampaikan hasil supervisi akademik',
  'Memberikan umpan balik kepada guru',
  'Menyampaikan evaluasi kepada kepala sekolah',
  'Memimpin rapat pembinaan',
  'Berbicara di depan forum pendidikan',
  'Menanggapi pertanyaan yang membutuhkan argumentasi profesional'
];

export const MASDA_EVIDENCE_SOURCE_OPTIONS: MasdaEvidenceSource[] = [
  'Hasil observasi kelas',
  'Catatan aktivitas murid',
  'Hasil asesmen',
  'Hasil wawancara dengan guru',
  'Dokumen perencanaan pembelajaran',
  'Rapor Pendidikan',
  'Hasil refleksi guru dan murid'
];

export interface MasdaElementGuide {
  key: 'masalah' | 'alasan' | 'sumberBukti' | 'dampak' | 'aksi';
  letter: 'M' | 'A' | 'S' | 'D' | 'A';
  label: string;
  shortQuestion: string;
  description: string;
  keyQuestions: string[];
  sentenceStarter: string;
  confirmedStarter?: string;
  example: string;
  defaultIntonation: string;
  emphasisTip: string;
  toneTip: string;
  principle: string;
}

export const MASDA_ELEMENT_GUIDES: MasdaElementGuide[] = [
  {
    key: 'masalah',
    letter: 'M',
    label: 'Masalah',
    shortQuestion: 'Apa persoalan utamanya?',
    description:
      'Inti pembicaraan. Sebelum berbicara, tentukan satu persoalan yang paling penting agar pendengar fokus dan tidak bingung.',
    keyQuestions: [
      'Apa yang belum berjalan sebagaimana mestinya?',
      'Apa kesenjangan antara tujuan dan kenyataan?',
      'Persoalan mana yang paling mendesak untuk diperbaiki?'
    ],
    sentenceStarter: 'Masalah utama yang kita temukan adalah ...',
    example:
      'Masalah utama pembelajaran hari ini adalah belum semua murid terlibat aktif dalam proses pembelajaran.',
    defaultIntonation: 'Masalah utama ↑ / pembelajaran hari ini adalah / belum semua murid terlibat aktif. ↓',
    emphasisTip: 'Tekankan "masalah utama" dan inti persoalan.',
    toneTip: 'Jelas, tenang, langsung ke pokok bahasan.',
    principle: 'Satu pembicaraan, satu fokus utama.'
  },
  {
    key: 'alasan',
    letter: 'A',
    label: 'Alasan',
    shortQuestion: 'Mengapa persoalan itu terjadi?',
    description:
      'Kemungkinan penyebab munculnya persoalan. Bedakan penyebab yang sudah terbukti dengan yang masih berupa dugaan.',
    keyQuestions: [
      'Faktor apa yang menyebabkan masalah tersebut?',
      'Apakah strategi pembelajaran sudah sesuai dengan kebutuhan murid?',
      'Apakah murid memiliki kesempatan yang cukup untuk berpartisipasi?',
      'Apakah penyebabnya sudah terbukti atau masih perlu dikonfirmasi?'
    ],
    sentenceStarter: 'Kondisi ini diduga terjadi karena ...',
    confirmedStarter: 'Kondisi ini terjadi karena ...',
    example:
      'Kondisi ini diduga terjadi karena kesempatan berbicara dan menjelaskan gagasan belum merata kepada seluruh murid.',
    defaultIntonation:
      'Kondisi ini diduga terjadi karena / kesempatan berbicara belum merata / kepada seluruh murid. ↓',
    emphasisTip: 'Tekankan kata kunci penyebab utamanya.',
    toneTip: 'Objektif, analitis, dan tidak menghakimi guru.',
    principle: 'Jangan langsung menyimpulkan bahwa guru tidak kompeten. Analisis penyebabnya terlebih dahulu.'
  },
  {
    key: 'sumberBukti',
    letter: 'S',
    label: 'Sumber Bukti',
    shortQuestion: 'Apa fakta yang mendukungnya?',
    description: 'Dasar objektif dari argumentasi pengawas sekolah agar rekomendasi tidak terkesan berasumsi.',
    keyQuestions: [
      'Apa yang saya lihat?',
      'Apa yang saya dengar?',
      'Data apa yang mendukung pernyataan tersebut?',
      'Apakah bukti saya cukup untuk menarik kesimpulan?'
    ],
    sentenceStarter: 'Berdasarkan hasil observasi, ditemukan bahwa ...',
    example:
      'Berdasarkan hasil observasi, dari 28 murid, hanya 10 murid yang aktif menjawab atau mengajukan pertanyaan. Selain itu, sebagian murid belum mampu menjelaskan kembali konsep yang dipelajari.',
    defaultIntonation:
      'Berdasarkan hasil observasi / dari 28 murid / hanya 10 murid / yang aktif menjawab atau mengajukan pertanyaan. ↓',
    emphasisTip: 'Perlambat tempo ketika menyebut angka atau data.',
    toneTip: 'Lugas, netral, berbasis fakta nyata.',
    principle: 'Bedakan fakta, asumsi, dan interpretasi.'
  },
  {
    key: 'dampak',
    letter: 'D',
    label: 'Dampak',
    shortQuestion: 'Apa akibatnya jika tidak diperbaiki?',
    description: 'Menjelaskan urgensi mengapa masalah tersebut penting untuk segera ditangani.',
    keyQuestions: [
      'Apa akibatnya terhadap pemahaman murid?',
      'Apa akibatnya terhadap hasil belajar?',
      'Apakah masalah ini memengaruhi kesempatan belajar murid?',
      'Apa risiko jika praktik tersebut terus berulang?'
    ],
    sentenceStarter: 'Jika kondisi ini terus berlangsung, maka ...',
    example:
      'Jika kondisi ini terus berlangsung, maka sebagian murid berpotensi mengalami kesulitan memahami konsep dan kurang berkembang dalam menyampaikan gagasan.',
    defaultIntonation:
      'Jika kondisi ini terus berlangsung / maka sebagian murid berpotensi mengalami kesulitan / dalam memahami konsep. ↓',
    emphasisTip: 'Tekankan risiko nyata bagi belajar murid.',
    toneTip: 'Serius, terukur, namun tidak menakut-nakuti.',
    principle: 'Jelaskan dampak yang logis dan relevan, bukan dampak yang berlebihan.'
  },
  {
    key: 'aksi',
    letter: 'A',
    label: 'Aksi',
    shortQuestion: 'Apa langkah perbaikannya?',
    description:
      'Bagian terpenting karena supervisi harus menghasilkan perbaikan nyata, bukan sekadar menemukan kekurangan.',
    keyQuestions: [
      'Apa yang dilakukan?',
      'Siapa yang melakukan?',
      'Kapan dilaksanakan?',
      'Bagaimana keberhasilannya diukur?'
    ],
    sentenceStarter: 'Langkah prioritas yang perlu kita lakukan adalah ...',
    example:
      'Langkah prioritas yang perlu kita lakukan adalah memberikan pertanyaan pemantik kepada seluruh murid, menggunakan diskusi kelompok kecil, serta memberikan kesempatan kepada setiap murid untuk menjelaskan hasil pemikirannya.',
    defaultIntonation:
      'Langkah prioritas yang perlu kita lakukan adalah / menggunakan pertanyaan pemantik / dan diskusi kelompok kecil / serta memberikan kesempatan kepada setiap murid / untuk menjelaskan hasil pemikirannya. ↓',
    emphasisTip: 'Tekankan tindakan prioritas dan tindak lanjut.',
    toneTip: 'Optimistis, suportif, dan mengajak berkolaborasi.',
    principle: 'Rekomendasi harus konkret, realistis, dan dapat diamati.'
  }
];

export interface MasdaArticulationRecord {
  id: string;
  title: string;
  context: MasdaContext;
  date: string;
  schoolName: string;
  targetRole: MasdaTargetRole;
  targetId?: string;
  targetName: string;
  subjectOrFocus: string;
  linkedSupervisionId?: string;

  // M — Masalah
  masalah: string;
  masalahIntonation: string;
  masalahEmphasis: string;

  // A — Alasan
  alasan: string;
  alasanStatus: MasdaReasonStatus;
  alasanIntonation: string;
  alasanEmphasis: string;

  // S — Sumber Bukti
  sumberBukti: string;
  evidenceSources: MasdaEvidenceSource[];
  sumberBuktiIntonation: string;
  sumberBuktiEmphasis: string;

  // D — Dampak
  dampak: string;
  dampakIntonation: string;
  dampakEmphasis: string;

  // A — Aksi (4 pertanyaan wajib + tindak lanjut)
  aksi: string;
  aksiApa: string;
  aksiSiapa: string;
  aksiKapan: string;
  aksiUkuranKeberhasilan: string;
  aksiTindakLanjut: string;
  aksiIntonation: string;
  aksiEmphasis: string;

  // Metadata Pengawas
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  status: 'draft' | 'siap';
  createdAt: string;
  updatedAt: string;
}

export function calculateMasdaCompleteness(record: Partial<MasdaArticulationRecord>): {
  completedCore: number;
  completedAksiDetails: number;
  percentage: number;
  missingLabels: string[];
} {
  const missingLabels: string[] = [];
  let completedCore = 0;

  if ((record.masalah || '').trim().length > 0) completedCore += 1;
  else missingLabels.push('M — Masalah');

  if ((record.alasan || '').trim().length > 0) completedCore += 1;
  else missingLabels.push('A — Alasan');

  if ((record.sumberBukti || '').trim().length > 0) completedCore += 1;
  else missingLabels.push('S — Sumber Bukti');

  if ((record.dampak || '').trim().length > 0) completedCore += 1;
  else missingLabels.push('D — Dampak');

  if ((record.aksi || '').trim().length > 0 || (record.aksiApa || '').trim().length > 0) completedCore += 1;
  else missingLabels.push('A — Aksi');

  const aksiDetails = [
    record.aksiApa,
    record.aksiSiapa,
    record.aksiKapan,
    record.aksiUkuranKeberhasilan
  ];
  const completedAksiDetails = aksiDetails.filter((v) => (v || '').trim().length > 0).length;

  const totalUnits = 9; // 5 unsur inti + 4 rincian aksi (Apa, Siapa, Kapan, Ukuran)
  const percentage = Math.round(((completedCore + completedAksiDetails) / totalUnits) * 100);

  return { completedCore, completedAksiDetails, percentage, missingLabels };
}

export function buildMasdaFullNarrative(record: MasdaArticulationRecord): {
  mText: string;
  aReasonText: string;
  sText: string;
  dText: string;
  aActionText: string;
  plainText: string;
} {
  const clean = (s: string) => s.trim();
  const ensurePeriod = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

  const mRaw = clean(record.masalah);
  const mText = mRaw
    ? /^(masalah utama)/i.test(mRaw)
      ? ensurePeriod(mRaw)
      : `Masalah utama yang kita temukan adalah ${ensurePeriod(mRaw.charAt(0).toLowerCase() + mRaw.slice(1))}`
    : '(Belum diisi)';

  const aRaw = clean(record.alasan);
  const starter =
    record.alasanStatus === 'terkonfirmasi'
      ? 'Kondisi ini terjadi karena '
      : 'Kondisi ini diduga terjadi karena ';
  const aReasonText = aRaw
    ? /^(kondisi ini|penyebabnya)/i.test(aRaw)
      ? ensurePeriod(aRaw)
      : `${starter}${ensurePeriod(aRaw.charAt(0).toLowerCase() + aRaw.slice(1))}`
    : '(Belum diisi)';

  const sRaw = clean(record.sumberBukti);
  const sText = sRaw
    ? /^(berdasarkan|dari hasil|data )/i.test(sRaw)
      ? ensurePeriod(sRaw)
      : `Berdasarkan ${record.evidenceSources.length > 0 ? record.evidenceSources[0].toLowerCase() : 'hasil pengamatan'}, ${ensurePeriod(sRaw.charAt(0).toLowerCase() + sRaw.slice(1))}`
    : '(Belum diisi)';

  const dRaw = clean(record.dampak);
  const dText = dRaw
    ? /^(jika kondisi|kondisi tersebut|apabila)/i.test(dRaw)
      ? ensurePeriod(dRaw)
      : `Jika kondisi ini terus berlangsung, maka ${ensurePeriod(dRaw.charAt(0).toLowerCase() + dRaw.slice(1))}`
    : '(Belum diisi)';

  const actRaw = clean(record.aksi || record.aksiApa);
  const followUpRaw = clean(record.aksiTindakLanjut);
  let aActionText = actRaw
    ? /^(oleh karena itu|langkah prioritas|saya merekomendasikan)/i.test(actRaw)
      ? ensurePeriod(actRaw)
      : `Langkah prioritas yang perlu kita lakukan adalah ${ensurePeriod(actRaw.charAt(0).toLowerCase() + actRaw.slice(1))}`
    : '(Belum diisi)';
  if (followUpRaw) {
    aActionText += ` ${ensurePeriod(followUpRaw)}`;
  }

  const plainText = [
    `MASDA — ${record.title}`,
    `Konteks: ${record.context}`,
    `Sasaran: ${record.targetName} (${record.schoolName})`,
    '',
    `M — Masalah:\n${mText}`,
    '',
    `A — Alasan (${record.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'}):\n${aReasonText}`,
    '',
    `S — Sumber Bukti:\n${sText}`,
    '',
    `D — Dampak:\n${dText}`,
    '',
    `A — Aksi:\n${aActionText}`
  ].join('\n');

  return { mText, aReasonText, sText, dText, aActionText, plainText };
}

// ==========================================
// EMPAT WAJAH GURU
// Pemetaan Kecenderungan Profesional dan Strategi Pendampingan Guru
// (Metafora reflektif sementara — bukan diagnosis/label permanen)
// ==========================================

export type EmpatWajahId = 'lokomotif' | 'robot' | 'penjaga_gawang' | 'kartu_mati';

export type EmpatWajahRootCauseKey = 'kompetensi' | 'motivasi' | 'kondisiKerja' | 'dukungan';

export interface EmpatWajahMeta {
  id: EmpatWajahId;
  label: string;
  shortLabel: string;
  focusIdentification: string;
  mentoringStrategy: string;
  reflectiveDescription: string;
  recommendedActions: string[];
  quadrantHint: string;
  accentHex: string;
}

export const EMPAT_WAJAH_ETHICAL_NOTE =
  'Keempat istilah (Guru Lokomotif, Guru Robot, Guru Penjaga Gawang, dan Guru Kartu Mati) digunakan sebagai metafora reflektif dan indikasi sementara yang wajib diverifikasi melalui dialog profesional serta bukti nyata—bukan diagnosis atau label permanen terhadap pribadi guru.';

export const EMPAT_WAJAH_DEFINITIONS: Record<EmpatWajahId, EmpatWajahMeta> = {
  lokomotif: {
    id: 'lokomotif',
    label: 'Guru Lokomotif',
    shortLabel: 'Lokomotif',
    focusIdentification: 'Inisiatif dan kemampuan menggerakkan perubahan',
    mentoringStrategy: 'Mentoring dan berbagi praktik baik',
    reflectiveDescription:
      'Menunjukkan kecenderungan aktif mencoba inovasi, berefleksi dari bukti belajar murid, dan menginspirasi rekan sejawat.',
    recommendedActions: [
      'Ajak menjadi narasumber atau fasilitator berbagi praktik baik di Komunitas Belajar (Kombel).',
      'Berikan tantangan mentoring sejawat bersama guru lain yang sedang mengembangkan strategi kelas.',
      'Fasilitasi dokumentasi karya inovasi untuk diseminasi sekolah binaan.'
    ],
    quadrantHint: 'Inisiatif Tinggi & Reflektif/Terbuka Tinggi',
    accentHex: '#059669'
  },
  robot: {
    id: 'robot',
    label: 'Guru Robot',
    shortLabel: 'Robot',
    focusIdentification: 'Rutinitas pembelajaran yang kurang reflektif',
    mentoringStrategy: 'Coaching reflektif berbasis bukti',
    reflectiveDescription:
      'Cenderung disiplin dan tekun menjalankan prosedur pembelajaran, namun masih membutuhkan ruang jeda untuk mengevaluasi dampak belajar murid.',
    recommendedActions: [
      'Lakukan coaching reflektif berbasis data asesmen dan catatan aktivitas murid.',
      'Bantu guru membandingkan rencana mengajar dengan respons belajar nyata di kelas.',
      'Ajak mencoba satu pertanyaan pemantik atau variasi refleksi akhir pelajaran setiap pekan.'
    ],
    quadrantHint: 'Pelaksanaan Rutin Tinggi & Reflektivitas Perlu Dikuatkan',
    accentHex: '#2563eb'
  },
  penjaga_gawang: {
    id: 'penjaga_gawang',
    label: 'Guru Penjaga Gawang',
    shortLabel: 'Penjaga Gawang',
    focusIdentification: 'Kecenderungan mempertahankan kebiasaan',
    mentoringStrategy: 'Dialog profesional dan uji coba perubahan',
    reflectiveDescription:
      'Berhati-hati terhadap perubahan baru dan nyaman dengan pola yang sudah dikenal sehingga perlu dialog setara serta eksperimen kecil berisiko rendah.',
    recommendedActions: [
      'Bangun dialog profesional yang menghargai pengalaman lama guru sebagai fondasi.',
      'Sepakati satu uji coba perubahan kecil (micro-experiment) di satu kelas atau satu topik saja.',
      'Tinjau hasil uji coba bersama tanpa menghakimi agar rasa aman terhadap perubahan tumbuh.'
    ],
    quadrantHint: 'Keterbukaan Perubahan Perlu Dialog & Uji Coba Bertahap',
    accentHex: '#d97706'
  },
  kartu_mati: {
    id: 'kartu_mati',
    label: 'Guru Kartu Mati',
    shortLabel: 'Kartu Mati',
    focusIdentification: 'Rendahnya keterlibatan dan inisiatif',
    mentoringStrategy: 'Pendampingan individual dan penguatan motivasi',
    reflectiveDescription:
      'Indikasi sementara adanya penurunan energi, keterlibatan, atau rasa terhubung dengan tugas—sering dipengaruhi faktor beban kerja, kesehatan, atau dukungan lingkungan.',
    recommendedActions: [
      'Lakukan percakapan empatik satu-lawan-satu untuk memahami kondisi dan hambatan nyata.',
      'Telusuri faktor sistemik (beban kerja, kondisi pribadi, kejelasan dukungan pimpinan).',
      'Susun target awal yang sangat ringan dan realistis dengan apresiasi atas kemajuan kecil.'
    ],
    quadrantHint: 'Keterlibatan & Reflektivitas Memerlukan Penguatan Individual',
    accentHex: '#be123c'
  }
};

export interface EmpatWajahObsItem {
  code: string;
  axis: 'y_inisiatif' | 'x_reflektif';
  dimension: string;
  statement: string;
}

export const EMPAT_WAJAH_OBS_ITEMS: EmpatWajahObsItem[] = [
  {
    code: 'OBS-1',
    axis: 'y_inisiatif',
    dimension: 'Inisiatif & Inovasi',
    statement: 'Guru mengambil prakarsa memperbaiki pembelajaran tanpa menunggu instruksi langsung.'
  },
  {
    code: 'OBS-2',
    axis: 'y_inisiatif',
    dimension: 'Inisiatif & Inovasi',
    statement: 'Guru aktif berkontribusi dan berbagi ide dalam forum Kombel atau kolaborasi rekan sejawat.'
  },
  {
    code: 'OBS-3',
    axis: 'x_reflektif',
    dimension: 'Reflektivitas Pembelajaran',
    statement: 'Guru mengevaluasi proses mengajar berdasarkan bukti pemahaman dan respons murid, bukan sekadar menuntaskan materi.'
  },
  {
    code: 'OBS-4',
    axis: 'x_reflektif',
    dimension: 'Reflektivitas Pembelajaran',
    statement: 'Guru mampu menyesuaikan strategi di tengah atau setelah pembelajaran ketika murid mengalami kendala.'
  },
  {
    code: 'OBS-5',
    axis: 'x_reflektif',
    dimension: 'Keterbukaan Perubahan',
    statement: 'Guru terbuka mendiskusikan umpan balik supervisi dan mempertimbangkan alternatif praktik baru.'
  },
  {
    code: 'OBS-6',
    axis: 'x_reflektif',
    dimension: 'Keterbukaan Perubahan',
    statement: 'Guru bersedia melakukan uji coba perubahan skala kecil untuk meningkatkan keterlibatan murid.'
  },
  {
    code: 'OBS-7',
    axis: 'y_inisiatif',
    dimension: 'Keterlibatan & Energi',
    statement: 'Guru menunjukkan kehadiran aktif dan antusiasme profesional dalam interaksi belajar dengan murid.'
  },
  {
    code: 'OBS-8',
    axis: 'y_inisiatif',
    dimension: 'Keterlibatan & Energi',
    statement: 'Guru menindaklanjuti kesepakatan pembinaan atau rencana perbaikan pada pertemuan berikutnya.'
  }
];

export const EMPAT_WAJAH_ROOT_CAUSE_FACTORS: Array<{
  key: EmpatWajahRootCauseKey;
  label: string;
  helper: string;
}> = [
  {
    key: 'kompetensi',
    label: 'Kompetensi',
    helper: 'Penguasaan strategi pembelajaran, asesmen formatif, dan pedagogik kontekstual.'
  },
  {
    key: 'motivasi',
    label: 'Motivasi',
    helper: 'Rasa percaya diri, kebermaknaan peran, apresiasi, dan kesiapan bertumbuh.'
  },
  {
    key: 'kondisiKerja',
    label: 'Kondisi Kerja',
    helper: 'Beban administrasi/mengajar, ketersediaan waktu persiapan, sarana, dan ukuran kelas.'
  },
  {
    key: 'dukungan',
    label: 'Dukungan',
    helper: 'Kepemimpinan kepala sekolah, budaya Kombel, umpan balik konstruktif, dan lingkungan.'
  }
];

export interface EmpatWajahMonitoringEntry {
  id: string;
  cycleLabel: string;
  date: string;
  inisiatifScore: number; // 1.0 - 4.0
  reflektifScore: number; // 1.0 - 4.0
  tendency: EmpatWajahId;
  evidenceNote: string;
  reflectionNote: string;
}

export interface EmpatWajahGuruRecord {
  id: string;
  teacherId?: string;
  teacherName: string;
  teacherNip: string;
  schoolName: string;
  subjectAndGrade: string;
  date: string;
  academicYear: string;
  linkedSupervisionId?: string;

  // Komponen 1: Observasi Perilaku Profesional (8 indikator skala 1-4)
  obsScores: Record<string, number>;
  obsEvidenceNotes: Record<string, string>;
  obsSummaryEvidence: string;

  // Komponen 2: Refleksi Mandiri Guru
  refStrength: string;
  refChallenge: string;
  refHabitHardToChange: string;
  refSupportNeeded: string;
  refSmallExperiment: string;
  refReadinessInisiatif: number; // 1-4
  refReadinessReflektif: number; // 1-4

  // Komponen 3: Analisis Kecenderungan (Indikasi Sementara + Verifikasi Dialog)
  suggestedTendency: EmpatWajahId;
  verifiedTendency: EmpatWajahId;
  inisiatifIndex: number; // 1.0 - 4.0 (Sumbu Y)
  reflektifIndex: number; // 1.0 - 4.0 (Sumbu X)
  verificationStatus: 'indikasi_sementara' | 'terverifikasi_dialog';
  dialogNote: string;
  teacherAgreement: 'sepakat' | 'perlu_penyesuaian' | 'belum_dialog';

  // Komponen 4: Diagnosis Akar Masalah (4 faktor sistemik)
  rootCauseScores: Record<EmpatWajahRootCauseKey, number>; // 1 (hambatan besar) - 4 (sangat mendukung)
  rootCauseNotes: Record<EmpatWajahRootCauseKey, string>;

  // Komponen 5: Rekomendasi Pendampingan
  mentoringStrategy: string;
  actionPlan: string;
  supportParties: string;
  timeline: string;
  successEvidence: string;

  // Komponen 6: Monitoring Transformasi
  monitoringLogs: EmpatWajahMonitoringEntry[];

  // Supervisor Metadata
  supervisorName: string;
  supervisorNip: string;
  supervisorRole: string;
  status: 'draft' | 'aktif' | 'terverifikasi';
  createdAt: string;
  updatedAt: string;
}

export function calculateEmpatWajahAnalysis(record: {
  obsScores: Record<string, number>;
  refReadinessInisiatif: number;
  refReadinessReflektif: number;
  rootCauseScores: Record<EmpatWajahRootCauseKey, number>;
}) {
  const yItems = EMPAT_WAJAH_OBS_ITEMS.filter((i) => i.axis === 'y_inisiatif');
  const xItems = EMPAT_WAJAH_OBS_ITEMS.filter((i) => i.axis === 'x_reflektif');

  const avgOf = (codes: string[]) => {
    const vals = codes.map((c) => Number(record.obsScores[c] || 0)).filter((v) => v >= 1 && v <= 4);
    if (vals.length === 0) return 0;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  };

  const obsY = avgOf(yItems.map((i) => i.code));
  const obsX = avgOf(xItems.map((i) => i.code));

  const refY = record.refReadinessInisiatif >= 1 ? record.refReadinessInisiatif : obsY || 2.5;
  const refX = record.refReadinessReflektif >= 1 ? record.refReadinessReflektif : obsX || 2.5;

  // Bobot terpadu Pilihan C: 65% observasi berbasis bukti + 35% refleksi mandiri guru
  const inisiatifIndex = Math.round(((obsY > 0 ? obsY * 0.65 + refY * 0.35 : refY)) * 100) / 100;
  const reflektifIndex = Math.round(((obsX > 0 ? obsX * 0.65 + refX * 0.35 : refX)) * 100) / 100;

  let suggestedTendency: EmpatWajahId;
  if (inisiatifIndex >= 2.75 && reflektifIndex >= 2.75) {
    suggestedTendency = 'lokomotif';
  } else if (inisiatifIndex >= 2.75 && reflektifIndex < 2.75) {
    suggestedTendency = 'robot';
  } else if (inisiatifIndex < 2.75 && reflektifIndex >= 2.75) {
    suggestedTendency = 'penjaga_gawang';
  } else {
    suggestedTendency = 'kartu_mati';
  }

  // Hitung kedekatan relatif (%) terhadap tiap metafora (hanya indikasi reflektif)
  const anchors: Record<EmpatWajahId, { y: number; x: number }> = {
    lokomotif: { y: 3.7, x: 3.7 },
    robot: { y: 3.5, x: 1.8 },
    penjaga_gawang: { y: 1.8, x: 3.5 },
    kartu_mati: { y: 1.4, x: 1.4 }
  };
  const invDists = (Object.keys(anchors) as EmpatWajahId[]).map((id) => {
    const dy = inisiatifIndex - anchors[id].y;
    const dx = reflektifIndex - anchors[id].x;
    const d = Math.sqrt(dx * dx + dy * dy);
    return { id, w: 1 / (d + 0.35) };
  });
  const totalW = invDists.reduce((acc, item) => acc + item.w, 0);
  const patternMatchPct = invDists.reduce(
    (acc, item) => {
      acc[item.id] = Math.round((item.w / totalW) * 100);
      return acc;
    },
    {} as Record<EmpatWajahId, number>
  );

  // Faktor akar masalah terendah (skor 1 = hambatan besar)
  const lowestFactor = [...EMPAT_WAJAH_ROOT_CAUSE_FACTORS].sort(
    (a, b) => (record.rootCauseScores[a.key] || 4) - (record.rootCauseScores[b.key] || 4)
  )[0];

  const obsAnsweredCount = EMPAT_WAJAH_OBS_ITEMS.filter(
    (i) => (record.obsScores[i.code] || 0) >= 1
  ).length;

  return {
    obsY: Math.round(obsY * 100) / 100,
    obsX: Math.round(obsX * 100) / 100,
    inisiatifIndex,
    reflektifIndex,
    suggestedTendency,
    patternMatchPct,
    lowestFactor,
    obsAnsweredCount
  };
}

// ==========================================
// KOMPAS BATAS PROFESIONAL
// (Refleksi "Familiarity Breeds Contempt" — Warmth with Boundaries)
// ==========================================

export type BoundaryQuadrantId =
  | 'hangat_berbatas'
  | 'terlalu_akrab'
  | 'kaku_berjarak'
  | 'acuh_terputus';

export type BoundaryBiasLevel = 'rendah' | 'waspada' | 'tinggi';

export type BoundaryRelationTarget =
  | 'Kepala Sekolah Binaan'
  | 'Guru Binaan'
  | 'Komunitas Belajar (Kombel)';

export const BOUNDARY_PRINCIPLE_NOTE =
  'Berpijak pada refleksi "familiarity breeds contempt" (keakraban yang berlebihan dapat mengurangi rasa hormat atau membuat hal penting dianggap biasa saja), fitur ini bukan untuk menjauhi guru dan kepala sekolah, melainkan menjaga keseimbangan: hangat dalam sikap, tegas dalam standar, dan bermartabat dalam relasi (Warmth with Boundaries).';

export const BOUNDARY_QUADRANT_META: Record<
  BoundaryQuadrantId,
  {
    id: BoundaryQuadrantId;
    label: string;
    shortLabel: string;
    description: string;
    riskNote: string;
    recommendation: string;
    accentHex: string;
  }
> = {
  hangat_berbatas: {
    id: 'hangat_berbatas',
    label: 'Hangat & Berbatas Profesional',
    shortLabel: 'Zona Ideal',
    description:
      'Relasi terasa dekat, aman, dan saling menghargai, namun tujuan supervisi, objektivitas temuan, serta akuntabilitas tindak lanjut tetap terjaga jelas.',
    riskNote: 'Tetap rawat kesegaran makna kunjungan agar tidak berubah menjadi rutinitas biasa.',
    recommendation:
      'Pertahankan keseimbangan ini; hadirkan variasi pertanyaan reflektif dan apresiasi berbasis bukti pada setiap kunjungan.',
    accentHex: '#059669'
  },
  terlalu_akrab: {
    id: 'terlalu_akrab',
    label: 'Terlalu Akrab Tanpa Batas',
    shortLabel: 'Bias Keakraban',
    description:
      'Kehangatan tinggi namun batas profesional mulai kabur—muncul rasa sungkan, temuan melunak, atau kesepakatan perbaikan mudah ditunda.',
    riskNote:
      'Risiko "familiarity breeds contempt": peran pengawas dan agenda perbaikan berpotensi dianggap biasa saja.',
    recommendation:
      'Kembalikan struktur agenda kunjungan, sampaikan bukti objektif tanpa melunakkan fakta, dan tetapkan tenggat tindak lanjut dengan santun.',
    accentHex: '#d97706'
  },
  kaku_berjarak: {
    id: 'kaku_berjarak',
    label: 'Kaku & Berjarak',
    shortLabel: 'Terlalu Formal',
    description:
      'Standar dan ketegasan tinggi tetapi kehangatan relasi rendah—guru atau kepala sekolah bisa merasa dinilai, cemas, atau menutup masalah nyata.',
    riskNote: 'Risiko kepatuhan semu: perubahan hanya dilakukan saat ada kunjungan pengawas.',
    recommendation:
      'Awali kunjungan dengan mendengarkan konteks sekolah secara empatik dan apresiasi upaya kecil sebelum masuk ke catatan perbaikan.',
    accentHex: '#2563eb'
  },
  acuh_terputus: {
    id: 'acuh_terputus',
    label: 'Acuh / Terputus',
    shortLabel: 'Perlu Rekoneksi',
    description:
      'Baik kehangatan relasi maupun ketegasan standar berada pada tingkat rendah sehingga pendampingan kehilangan pengaruh dan kepercayaan.',
    riskNote: 'Risiko keterputusan peran kepengawasan dari kebutuhan nyata satuan pendidikan.',
    recommendation:
      'Lakukan kunjungan rekoneksi satu-lawan-satu untuk mendengar kebutuhan mendesak sekolah dan menyepakati ulang kontrak pendampingan.',
    accentHex: '#be123c'
  }
};

export interface BoundaryReflectionItem {
  code: string;
  axis: 'x_warmth' | 'y_boundary';
  label: string;
  statement: string;
}

export const BOUNDARY_REFLECTION_ITEMS: BoundaryReflectionItem[] = [
  {
    code: 'W-1',
    axis: 'x_warmth',
    label: 'Mendengarkan Utuh',
    statement: 'Saya mendengarkan cerita dan konteks guru/kepala sekolah tanpa memotong atau terburu-buru menghakimi.'
  },
  {
    code: 'W-2',
    axis: 'x_warmth',
    label: 'Menjaga Martabat',
    statement: 'Bahasa saya memuliakan profesi dan menjaga perasaan lawan bicara saat membahas kekurangan.'
  },
  {
    code: 'W-3',
    axis: 'x_warmth',
    label: 'Rasa Aman Psikologis',
    statement: 'Guru/kepala sekolah tampak nyaman mengakui tantangan nyata tanpa rasa takut.'
  },
  {
    code: 'W-4',
    axis: 'x_warmth',
    label: 'Hadir Mendukung',
    statement: 'Saya memberikan apresiasi spesifik atas usaha nyata, bukan hanya mencari kekurangan.'
  },
  {
    code: 'W-5',
    axis: 'x_warmth',
    label: 'Empati Kontekstual',
    statement: 'Saya memahami kondisi nyata, beban kerja, dan keterbatasan sekolah sebelum memberi arahan.'
  },
  {
    code: 'W-6',
    axis: 'x_warmth',
    label: 'Kerendahan Hati',
    statement: 'Saya terbuka menerima masukan balik dari guru/kepala sekolah dan mengakui keterbatasan secara tulus.'
  },
  {
    code: 'B-1',
    axis: 'y_boundary',
    label: 'Objektivitas Temuan',
    statement: 'Saya menyampaikan fakta dan skor apa adanya tanpa melunakkan temuan karena rasa sungkan.'
  },
  {
    code: 'B-2',
    axis: 'y_boundary',
    label: 'Disiplin Agenda',
    statement: 'Porsi waktu kunjungan didominasi telaah bukti belajar murid, bukan sekadar obrolan santai.'
  },
  {
    code: 'B-3',
    axis: 'y_boundary',
    label: 'Akuntabilitas RTL',
    statement: 'Saya menagih kesepakatan tindak lanjut secara konsisten sesuai jadwal yang disepakati bersama.'
  },
  {
    code: 'B-4',
    axis: 'y_boundary',
    label: 'Pemisahan Peran',
    statement: 'Saya memisahkan dengan tegas kedekatan pribadi/silaturahmi dari penilaian profesional.'
  },
  {
    code: 'B-5',
    axis: 'y_boundary',
    label: 'Konsistensi Keadilan',
    statement: 'Saya menerapkan ukuran mutu dan perlakuan profesional yang sama adilnya pada semua sekolah binaan.'
  },
  {
    code: 'B-6',
    axis: 'y_boundary',
    label: 'Etika & Marwah Peran',
    statement: 'Saya menjaga etika komunikasi (luring maupun grup pesan) agar santun, terstruktur, dan bebas candaan yang mengaburkan peran.'
  }
];

export const BOUNDARY_BIAS_SIGNALS: Array<{
  key: 'softenedScore' | 'chatDominated' | 'delayedRtlNoAction';
  question: string;
  helper: string;
}> = [
  {
    key: 'softenedScore',
    question: 'Pernah melunakkan skor atau catatan temuan karena tidak enak hati?',
    helper: 'Tanda klasik bias sungkan akibat kedekatan personal.'
  },
  {
    key: 'chatDominated',
    question: 'Kunjungan terakhir lebih banyak obrolan santai dibanding telaah bukti?',
    helper: 'Tanda normalisasi kunjungan sehingga fungsi supervisi memudar.'
  },
  {
    key: 'delayedRtlNoAction',
    question: 'Ada kesepakatan tindak lanjut yang tertunda tanpa teguran profesional?',
    helper: 'Tanda batas akuntabilitas mulai melemah.'
  }
];

export interface BoundaryRecoveryProtocol {
  id: string;
  situation: string;
  contextLabel: string;
  script: string;
  masdaHint: string;
}

export const BOUNDARY_RECOVERY_PROTOCOLS: BoundaryRecoveryProtocol[] = [
  {
    id: 'prot-1',
    situation: 'Mengembalikan fokus rapat dari obrolan santai ke bukti belajar murid',
    contextLabel: 'Disiplin Agenda',
    script:
      '“Terima kasih atas suasana hangatnya hari ini. Supaya kunjungan kita tetap memberi manfaat nyata bagi murid, mari kita sisakan 30 menit ke depan khusus untuk menelaah bukti pembelajaran dan menyepakati satu langkah perbaikan.”',
    masdaHint: 'Hangat di awal → Batas waktu jelas → Fokus bukti.'
  },
  {
    id: 'prot-2',
    situation: 'Menyampaikan temuan kurang baik kepada kepala sekolah yang sudah sangat akrab',
    contextLabel: 'Objektivitas Relasi',
    script:
      '“Justru karena saya sangat menghargai hubungan baik kita, saya perlu jujur menyampaikan data apa adanya. Dari hasil telaah terakhir, ada satu area yang masih perlu kita perkuat bersama agar tidak merugikan mutu layanan murid.”',
    masdaHint: 'Gunakan kedekatan untuk memperkuat kejujuran, bukan menutupi fakta.'
  },
  {
    id: 'prot-3',
    situation: 'Menegur halus tindak lanjut supervisi yang berulang kali tertunda',
    contextLabel: 'Akuntabilitas RTL',
    script:
      '“Pada pertemuan sebelumnya kita sudah sepakat menerapkan tindak lanjut ini. Dari catatan hari ini belum terlihat progresnya—boleh kita bedah sebentar apa kendala utamanya, lalu kita kunci tenggat baru yang realistis dan terukur?”',
    masdaHint: 'Tenang, berbasis fakta tanggal/kesepakatan, tanpa menyalahkan pribadi.'
  },
  {
    id: 'prot-4',
    situation: 'Menolak secara elegan permintaan pelonggaran skor atau administrasi',
    contextLabel: 'Integritas Standar',
    script:
      '“Saya memahami situasinya tidak mudah, dan kita tetap bisa mencari dukungan agar prosesnya terasa lebih ringan. Namun untuk pencatatan skor, saya wajib menjaga konsistensi standar agar data perbaikan sekolah kita tetap valid dan adil bagi semua.”',
    masdaHint: 'Empati pada beban → Tegas pada prinsip keadilan dan validitas data.'
  },
  {
    id: 'prot-5',
    situation: 'Memulihkan makna kunjungan rutin agar tidak dianggap biasa saja',
    contextLabel: 'Pencegahan Normalisasi',
    script:
      '“Agar kunjungan kali ini tidak terasa seperti rutinitas biasa, hari ini kita fokus pada satu pertanyaan kunci saja: perubahan kecil apa yang paling terasa dampaknya bagi murid sejak pertemuan terakhir kita?”',
    masdaHint: 'Satu fokus tajam menghidupkan kembali kewibawaan dan kebermaknaan.'
  }
];

export interface ProfessionalBoundaryRecord {
  id: string;
  date: string;
  schoolName: string;
  targetRole: BoundaryRelationTarget;
  targetName: string;
  visitFrequencyNote: string; // misal: "Sangat sering (2x sebulan / kenal > 3 tahun)"

  // 12 Indikator (W-1 s.d. W-6 & B-1 s.d. B-6, skala 1-4)
  scores: Record<string, number>;
  warmthIndex: number; // Sumbu X (1.0 - 4.0)
  boundaryIndex: number; // Sumbu Y (1.0 - 4.0)
  quadrant: BoundaryQuadrantId;

  // Detektor Bias Keakraban
  biasSignals: {
    softenedScore: boolean;
    chatDominated: boolean;
    delayedRtlNoAction: boolean;
  };
  biasScore: number; // 0 - 3
  biasLevel: BoundaryBiasLevel;

  // Refleksi & Protokol Pemulihan
  personalReflection: string;
  boundaryAdjustmentPlan: string;
  selectedProtocolId?: string;
  nextVisitCommitment: string;

  supervisorName: string;
  supervisorNip: string;
  status: 'draft' | 'selesai';
  createdAt: string;
  updatedAt: string;
}

export function calculateBoundaryMetrics(record: {
  scores: Record<string, number>;
  biasSignals: {
    softenedScore: boolean;
    chatDominated: boolean;
    delayedRtlNoAction: boolean;
  };
}) {
  const avgAxis = (axis: 'x_warmth' | 'y_boundary') => {
    const items = BOUNDARY_REFLECTION_ITEMS.filter((i) => i.axis === axis);
    const vals = items.map((i) => Number(record.scores[i.code] || 0)).filter((v) => v >= 1 && v <= 4);
    if (vals.length === 0) return 0;
    return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 100) / 100;
  };

  const warmthIndex = avgAxis('x_warmth');
  const boundaryIndex = avgAxis('y_boundary');

  let quadrant: BoundaryQuadrantId;
  if (warmthIndex >= 2.75 && boundaryIndex >= 2.75) quadrant = 'hangat_berbatas';
  else if (warmthIndex >= 2.75 && boundaryIndex < 2.75) quadrant = 'terlalu_akrab';
  else if (warmthIndex < 2.75 && boundaryIndex >= 2.75) quadrant = 'kaku_berjarak';
  else quadrant = 'acuh_terputus';

  const biasScore =
    (record.biasSignals.softenedScore ? 1 : 0) +
    (record.biasSignals.chatDominated ? 1 : 0) +
    (record.biasSignals.delayedRtlNoAction ? 1 : 0);

  const biasLevel: BoundaryBiasLevel =
    biasScore >= 2 || quadrant === 'terlalu_akrab'
      ? biasScore >= 2
        ? 'tinggi'
        : 'waspada'
      : biasScore === 1
      ? 'waspada'
      : 'rendah';

  return { warmthIndex, boundaryIndex, quadrant, biasScore, biasLevel };
}






