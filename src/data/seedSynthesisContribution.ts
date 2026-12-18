/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SynthesisContributionRecord } from '../types/inspiro';

export const SEED_SYNTHESIS_CONTRIBUTION_RECORDS: SynthesisContributionRecord[] = [
  {
    id: 'synth-sidrap-2026-1',
    title: 'Sintesis Lintas Instrumen: Transformasi Pendampingan Akademik & Manajerial Kabupaten Sidenreng Rappang',
    scopeLabel: 'Seluruh Sekolah Binaan Kab. Sidenreng Rappang',
    academicYear: '2025/2026',
    semester: 'Genap',
    date: '2026-11-12',
    supervisorName: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    supervisorNip: '19830819 201001 1 002',
    supervisorRole: 'Pengawas Sekolah Pembina',
    supervisorRank: 'Penata Tk. I / III.d',
    headmasterName: 'Perwakilan Kepala Sekolah Binaan',
    headmasterNip: '-',
    executiveSummary:
      'Berdasarkan triangulasi data supervisi akademik 12 indikator, audit manajerial 8 dimensi, implementasi 4 elemen Pembelajaran Mendalam (PM), Peta Langkah 30-60-90 hari, dan umpan balik moral 360°, pendampingan yang menggeser pola inspeksi administratif ke coaching dialogis alur TIRTA terbukti mempercepat kesadaran reflektif guru serta menguatkan perencanaan berbasis data di tingkat satuan pendidikan.',
    interpretations: [
      {
        id: 'interp-1',
        domain: 'Akademik & Pedagogik',
        findingTitle: 'Kesenjangan antara Kelengkapan Administrasi dan Diferensiasi Proses di Kelas',
        empiricalData:
          'Mayoritas guru telah menyusun modul ajar lengkap dan mengondisikan kelas secara baik, namun skor indikator asesmen awal serta diferensiasi proses/produk masih tertinggal dibanding indikator pendahuluan.',
        interpretation:
          'Guru sudah memahami format dokumen Kurikulum Merdeka secara administratif, tetapi masih membutuhkan pendampingan teknis saat menerjemahkan hasil asesmen awal ke dalam pengelompokan aktivitas belajar yang adaptif di tengah jam pelajaran.',
        rootCauseOrFactor:
          'Keterbatasan waktu persiapan media bertingkat dan kebiasaan mengajar seragam (one-size-fits-all) yang selama ini dianggap paling aman mengejar ketuntasan materi.',
        implication:
          'Fokus supervisi siklus berikutnya perlu diarahkan pada praktik micro-teaching diferensiasi sederhana dan klinik perangkat asesmen diagnostik 5 menit sebelum inti pelajaran.',
        priority: 'Tinggi'
      },
      {
        id: 'interp-2',
        domain: 'Pembelajaran Mendalam (PM)',
        findingTitle: 'Pemanfaatan Digital Menguat pada Presentasi, Belum Merata pada Redefinisi Karya Murid',
        empiricalData:
          'Audit elemen Pemanfaatan Digital & Kemitraan menunjukkan guru aktif memakai proyektor dan kuis daring (tahap Augmentation SAMR), namun kolaborasi riset murid berbasis konteks lokal Sidrap masih berkembang bertahap.',
        interpretation:
          'Transformasi digital baru menyentuh efisiensi penyampaian guru; agensi murid untuk mencipta solusi autentik menggunakan teknologi masih terbuka luas untuk ditingkatkan.',
        rootCauseOrFactor:
          'Kekhawatiran guru terhadap penyalahgunaan gawai serta belum terbiasanya merancang rubrik literasi AI yang etis dan proyek lintas mata pelajaran.',
        implication:
          'Kombel sekolah didorong menyusun satu proyek kolaboratif Place-Based Learning per semester dengan panduan etika pemanfaatan digital.',
        priority: 'Menengah'
      },
      {
        id: 'interp-3',
        domain: 'Manajerial & Kepemimpinan',
        findingTitle: 'Perencanaan Berbasis Data (PBD) Mulai Menggerakkan RKAS Berdampak Murid',
        empiricalData:
          'Data Diagnosis Kedewasaan Manajerial KS dan RPB menunjukkan sekolah pada Kuadran I–II merespons cepat ketika peta prioritas Rapor Pendidikan dihubungkan langsung dengan pos anggaran RKAS dan Quick Wins 30-60-90 hari.',
        interpretation:
          'Kepala sekolah lebih mudah mengambil keputusan manajerial ketika pengawas hadir membawa pemetaan posisi yang jelas, bukan sekadar daftar temuan kesalahan.',
        rootCauseOrFactor:
          'Pendekatan RPB berdiferensiasi sesuai Perdirjen GTK No. 4831/2023 memberi kejelasan metode pendampingan (Coaching, Mentoring, Fasilitasi) sesuai kapasitas tiap sekolah.',
        implication:
          'Pertahankan sinkronisasi antara Rapor Pendidikan, RPB, dan evaluasi 30-60-90 hari setiap triwulan.',
        priority: 'Penguatan'
      },
      {
        id: 'interp-4',
        domain: 'Iklim & Suara Hati 360°',
        findingTitle: 'Keamanan Psikologis Menjadi Prasyarat Terbukanya Kejujuran Akademik Guru',
        empiricalData:
          'Barometer Refleksi 360° menunjukkan skor tertinggi pada sikap memuliakan profesi pendidik dan ketenangan suasana pasca-observasi, disertai pesan pengingat agar tempo diskusi tidak terburu-buru.',
        interpretation:
          'Ketika pengawas mendengarkan tanpa menghakimi di 10 menit awal dialog, guru berani mengakui kesulitan nyata di kelas sehingga tindak lanjut coaching menjadi tepat sasaran.',
        rootCauseOrFactor:
          'Pergeseran paradigma pengawas sebagai mitra refleksi (servant leadership) dan hadirnya kanal suara hati tanpa rasa takut.',
        implication:
          'Menjaga durasi dialog reflektif yang memadai pada setiap jadwal kunjungan sekolah binaan.',
        priority: 'Tinggi'
      }
    ],
    contributions: [
      {
        id: 'contrib-1',
        recipient: 'Guru & Pembelajaran Kelas',
        title: 'Transformasi Umpan Balik Berbasis Bukti Kelas & Coaching TIRTA',
        beforeState:
          'Guru cenderung memandang supervisi sebagai pemeriksaan dokumen administratif yang menegangkan dan terputus dari praktik kelas harian.',
        concreteContribution:
          'Menghadirkan instrumen 12 indikator yang terhubung langsung dengan pemetaan 4 Kuadran Glickman, coaching alur TIRTA, serta RTL konkret yang ringan dipraktikkan.',
        measuredImpact:
          'Peningkatan kepercayaan diri guru mencoba asesmen diagnostik singkat dan diferensiasi aktivitas inti dari Siklus I ke Siklus berikutnya.',
        supportingEvidence:
          'Rekam Growth Tracker Multi-Siklus, Jurnal Coaching TIRTA, dan apresiasi langsung guru pada portal Suara Hati 360°.'
      },
      {
        id: 'contrib-2',
        recipient: 'Kepala Sekolah & Tata Kelola',
        title: 'Digitalisasi Siklus RPB, SWOT-TOWS, dan Eksekusi 30-60-90 Hari',
        beforeState:
          'Program tindak lanjut manajerial sering bersifat umum dan sulit dipantau progresnya antar-kunjungan pengawas.',
        concreteContribution:
          'Menyediakan pemetaan posisi kedewasaan manajerial, RPB Perdirjen GTK 4831/2023, matriks SWOT-TOWS, dan pelacak lampu lalu lintas 30-60-90 hari dalam satu sistem terpadu.',
        measuredImpact:
          'Kepala sekolah memiliki peta prioritas PBD yang terukur serta dokumen resmi siap cetak untuk akuntabilitas dinas dan satuan pendidikan.',
        supportingEvidence:
          'Dokumen RPB sekolah binaan, hasil audit 8 dimensi manajerial, dan laporan Quick Wins.'
      },
      {
        id: 'contrib-3',
        recipient: 'Pengawas & Ekosistem Binaan',
        title: 'Transparansi Etik Pengawasan melalui Refleksi 360°',
        beforeState:
          'Evaluasi mutu kepengawasan jarang memperoleh umpan balik jujur dari guru di lapangan secara terstruktur.',
        concreteContribution:
          'Membangun kanal Suara Hati Guru (tanpa login & opsi anonim) dan Kepala Sekolah dengan 4 Barometer Kehadiran Etik.',
        measuredImpact:
          'Terjaganya akuntabilitas moral pengawas dan penyesuaian cara komunikasi di sekolah berdasarkan masukan nyata pendidik.',
        supportingEvidence:
          'Skor Barometer 360° dan catatan komitmen perbaikan sikap pengawas.'
      },
      {
        id: 'contrib-4',
        recipient: 'Konseptual / Best Practice Daerah',
        title: 'Model Integrasi Kepengawasan Digital Berbasis Data & Nurani (INSPIRO)',
        beforeState:
          'Pelaporan pengawas dan analisis mutu sekolah binaan tersebar di berkas terpisah sehingga sulit disintesis menjadi rekomendasi kebijakan wilayah.',
        concreteContribution:
          'Mengintegrasikan diagnosis masalah kontekstual, observasi kelas, 4 kerangka Pembelajaran Mendalam, dan evaluasi etik ke dalam satu arsitektur aplikasi terpadu.',
        measuredImpact:
          'Menghasilkan basis bukti empiris siap pakai untuk penyusunan Best Practice Pengawas, bahan refleksi Dinas Pendidikan, maupun publikasi ilmiah pendidikan.',
        supportingEvidence:
          'Peta Mutu Antar-Sekolah Binaan, Growth Tracker Regional, dan Arsip Dossier Sintesis INSPIRO.'
      }
    ],
    syntheses: [
      {
        id: 'synth-item-1',
        theme: 'Keterpaduan Diagnosis Awal, Aksi Terdiferensiasi, dan Pertumbuhan Berkelanjutan',
        crossModuleThread:
          'Data Awal Kontekstual → RPB & 4 Kuadran Glickman → Supervisi 12 Indikator → Coaching TIRTA → Growth Tracker Siklus',
        synthesisStatement:
          'Mutu pembelajaran di sekolah binaan bertumbuh secara konsisten apabila intervensi pengawas tidak berhenti pada skor observasi tunggal, melainkan dirangkai sebagai siklus utuh dari diagnosis akar masalah, pendampingan berdiferensiasi sesuai kesiapan individu, hingga refleksi lintas siklus.',
        strategicRecommendation:
          'Jadikan Growth Tracker dan 4 Kuadran Guru sebagai rujukan utama penjadwalan kunjungan prioritas pada semester berikutnya.',
        picAndHorizon: 'Pengawas Pembina & Kepala Sekolah · Awal Semester Baru'
      },
      {
        id: 'synth-item-2',
        theme: 'Sinergi Kepemimpinan Manajerial dengan Pembelajaran Mendalam (PM)',
        crossModuleThread:
          'Diagnosis Kedewasaan KS & SWOT-TOWS → 4 Elemen PM (Pedagogi, Lingkungan, Digital, Kemitraan) → Quick Wins 30-60-90 Hari',
        synthesisStatement:
          'Keberhasilan Pembelajaran Mendalam di ruang kelas sangat bergantung pada dukungan manajerial kepala sekolah dalam menyediakan iklim psikologis yang aman, tata kelola waktu belajar yang efektif, serta pembiayaan RKAS yang berpihak pada inovasi guru.',
        strategicRecommendation:
          'Integrasikan minimal dua indikator Lingkungan Belajar & Kemitraan PM ke dalam target Quick Wins 30-60-90 hari setiap sekolah binaan.',
        picAndHorizon: 'Kepala Sekolah & Komunitas Belajar · Triwulan Berjalan'
      },
      {
        id: 'synth-item-3',
        theme: 'Kepengawasan Transformatif yang Memuliakan dan Berdampak Nyata',
        crossModuleThread:
          'Peta Mutu Akademik + Audit Manajerial + Barometer Refleksi 360° Suara Hati',
        synthesisStatement:
          'Efektivitas aplikasi dan instrumen kepengawasan modern mencapai puncaknya ketika kecanggihan analitik data berjalan beriringan dengan kerendahan hati, empati dialogis, dan keterbukaan pengawas untuk ikut dievaluasi oleh guru yang didampinginya.',
        strategicRecommendation:
          'Pertahankan sesi Refleksi 360° setiap akhir rangkaian kunjungan sekolah sebagai standar mutu layanan kepengawasan.',
        picAndHorizon: 'Pengawas Sekolah Pembina · Berkelanjutan'
      }
    ],
    grandSynthesisStatement:
      'Transformasi kepengawasan sekolah melalui INSPIRO membuktikan bahwa peningkatan mutu pendidikan di Kabupaten Sidenreng Rappang terjadi paling efektif melalui sintesis tiga pilar: (1) ketajaman diagnosis berbasis data lintas instrumen akademik–manajerial, (2) pendampingan berdiferensiasi yang menggerakkan Pembelajaran Mendalam dan eksekusi 30-60-90 hari, serta (3) kepemimpinan pelayan yang dijaga melalui refleksi moral 360° bersama guru dan kepala sekolah.',
    closingReflection:
      'Data dan sintesis ini menjadi pijakan reflektif bahwa di balik setiap angka capaian terdapat ikhtiar manusiawi para guru dan kepala sekolah yang layak didukung dengan ilmu yang jernih dan hati yang tulus.',
    status: 'final',
    createdAt: '2026-11-12T08:00:00.000Z',
    updatedAt: '2026-11-12T08:00:00.000Z'
  }
];
