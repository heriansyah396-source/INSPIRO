/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { EmpatWajahGuruRecord } from '../types/inspiro';

export const SEED_EMPAT_WAJAH_GURU: EmpatWajahGuruRecord[] = [
  {
    id: 'ewg-seed-001',
    teacherName: 'Nurhayati, S.Pd.',
    teacherNip: '19860315 201001 2 014',
    schoolName: 'UPT SDN 1 Pangkajene',
    subjectAndGrade: 'IPAS / Kelas V',
    date: '2026-12-18',
    academicYear: '2026/2027',
    obsScores: {
      'OBS-1': 4,
      'OBS-2': 4,
      'OBS-3': 3,
      'OBS-4': 4,
      'OBS-5': 4,
      'OBS-6': 4,
      'OBS-7': 4,
      'OBS-8': 3
    },
    obsEvidenceNotes: {
      'OBS-1': 'Merancang LKPD eksploratif dari konteks lingkungan sekolah tanpa diminta.',
      'OBS-3': 'Mencatat murid yang belum tuntas di jurnal refleksi setelah pembelajaran.'
    },
    obsSummaryEvidence:
      'Hasil observasi kelas menunjukkan murid aktif berdiskusi kelompok dan guru menyesuaikan pertanyaan pemantik saat murid kesulitan memahami siklus air.',
    refStrength: 'Mudah membangun kedekatan dengan murid dan senang mencoba media pembelajaran kontekstual.',
    refChallenge: 'Mengatur waktu refleksi akhir agar semua kelompok sempat menyimpulkan hasil belajar.',
    refHabitHardToChange: 'Kadang terlalu cepat membantu menjawab saat murid masih berpikir.',
    refSupportNeeded: 'Ruang berbagi praktik baik di Kombel dan umpan balik manajemen waktu refleksi.',
    refSmallExperiment: 'Memberi waktu tunggu 5 detik setelah pertanyaan pemantik dan kartu refleksi 2 menit.',
    refReadinessInisiatif: 4,
    refReadinessReflektif: 4,
    suggestedTendency: 'lokomotif',
    verifiedTendency: 'lokomotif',
    inisiatifIndex: 3.82,
    reflektifIndex: 3.82,
    verificationStatus: 'terverifikasi_dialog',
    dialogNote:
      'Guru sepakat diposisikan sebagai penggerak praktik baik di Kombel sekolah sekaligus terus mengasah teknik waktu tunggu saat diskusi.',
    teacherAgreement: 'sepakat',
    rootCauseScores: {
      kompetensi: 4,
      motivasi: 4,
      kondisiKerja: 3,
      dukungan: 4
    },
    rootCauseNotes: {
      kompetensi: 'Sangat baik dalam merancang pembelajaran berbasis proyek sederhana.',
      motivasi: 'Energi dan rasa memiliki terhadap kemajuan murid tinggi.',
      kondisiKerja: 'Jadwal tugas tambahan cukup padat pada pekan asesmen.',
      dukungan: 'Kepala sekolah mendukung penuh inisiatif berbagi di Kombel.'
    },
    mentoringStrategy: 'Mentoring dan berbagi praktik baik',
    actionPlan:
      'Menjadi fasilitator sesi berbagi strategi diskusi kelompok & waktu tunggu di Kombel sekolah serta mendampingi 1 guru rekan dalam observasi sejawat.',
    supportParties: 'Kepala Sekolah, Koordinator Kombel, Pengawas Pembina',
    timeline: 'Januari – Maret 2027',
    successEvidence: 'Dokumentasi 2 sesi Kombel dan catatan penerapan oleh minimal 2 guru rekan.',
    monitoringLogs: [
      {
        id: 'mon-001-a',
        cycleLabel: 'Baseline',
        date: '2026-10-15',
        inisiatifScore: 3.4,
        reflektifScore: 3.1,
        tendency: 'lokomotif',
        evidenceNote: 'Mulai mencoba LKPD kontekstual di kelas V.',
        reflectionNote: 'Perlu penguatan dokumentasi refleksi murid.'
      },
      {
        id: 'mon-001-b',
        cycleLabel: 'Siklus 1',
        date: '2026-12-18',
        inisiatifScore: 3.82,
        reflektifScore: 3.82,
        tendency: 'lokomotif',
        evidenceNote: 'Membagikan contoh LKPD di forum Kombel dan mulai memakai exit ticket.',
        reflectionNote: 'Rekan sejawat merasa terbantu dan antusias mencoba.'
      }
    ],
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    supervisorRole: 'Pengawas Sekolah',
    status: 'terverifikasi',
    createdAt: '2026-12-18T08:00:00.000Z',
    updatedAt: '2026-12-18T08:00:00.000Z'
  },
  {
    id: 'ewg-seed-002',
    teacherName: 'H. Rusdi, S.Pd.',
    teacherNip: '19790821 200604 1 009',
    schoolName: 'UPT SDN 2 Rappang',
    subjectAndGrade: 'Matematika / Kelas VI',
    date: '2026-12-21',
    academicYear: '2026/2027',
    obsScores: {
      'OBS-1': 3,
      'OBS-2': 3,
      'OBS-3': 2,
      'OBS-4': 2,
      'OBS-5': 2,
      'OBS-6': 2,
      'OBS-7': 3,
      'OBS-8': 3
    },
    obsEvidenceNotes: {
      'OBS-3': 'Pembelajaran berjalan tertib sesuai buku teks, namun belum tampak asesmen cek pemahaman di tengah sesi.',
      'OBS-7': 'Guru hadir tepat waktu, disiplin, dan ramah kepada murid.'
    },
    obsSummaryEvidence:
      'Guru konsisten menjalankan alur latihan soal dengan tertib, tetapi sebagian murid yang belum paham masih kurang terdeteksi sebelum latihan mandiri.',
    refStrength: 'Disiplin waktu, menguasai urutan materi, dan administrasi kelas selalu rapi.',
    refChallenge: 'Memastikan murid dengan kemampuan beragam benar-benar memahami konsep sebelum lanjut ke soal berikutnya.',
    refHabitHardToChange: 'Langsung mencontohkan langkah pengerjaan di papan tulis agar cepat selesai.',
    refSupportNeeded: 'Contoh praktis asesmen formatif singkat 3 menit berbasis bukti.',
    refSmallExperiment: 'Menggunakan mini-whiteboard atau angkat kartu jawab untuk mengecek pemahaman di tengah pelajaran.',
    refReadinessInisiatif: 3,
    refReadinessReflektif: 2,
    suggestedTendency: 'robot',
    verifiedTendency: 'robot',
    inisiatifIndex: 3.0,
    reflektifIndex: 2.0,
    verificationStatus: 'terverifikasi_dialog',
    dialogNote:
      'Guru merasa nyaman dengan strategi pengecekan pemahaman sederhana dan memahami pentingnya jeda refleksi dari bukti jawaban murid.',
    teacherAgreement: 'sepakat',
    rootCauseScores: {
      kompetensi: 2,
      motivasi: 3,
      kondisiKerja: 3,
      dukungan: 3
    },
    rootCauseNotes: {
      kompetensi: 'Perlu penguatan variasi asesmen formatif dan pertanyaan reflektif.',
      motivasi: 'Tetap bersemangat dan peduli pada ketuntasan nilai kelas VI.',
      kondisiKerja: 'Fokus mengejar target materi akhir jenjang membuat ritme mengajar cenderung terburu-buru.',
      dukungan: 'Dukungan kepala sekolah baik, tinggal penguatan coaching berbasis data kelas.'
    },
    mentoringStrategy: 'Coaching reflektif berbasis bukti',
    actionPlan:
      'Menjadwalkan 2 sesi coaching reflektif alur TIRTA setelah observasi singkat untuk membedah 5 contoh pekerjaan murid dan merancang umpan balik spesifik.',
    supportParties: 'Pengawas Pembina & Kepala Sekolah',
    timeline: 'Januari – Februari 2027',
    successEvidence: 'Catatan asesmen formatif tengah sesi dan peningkatan jumlah murid yang mampu menjelaskan alasan jawabannya.',
    monitoringLogs: [
      {
        id: 'mon-002-a',
        cycleLabel: 'Baseline',
        date: '2026-11-10',
        inisiatifScore: 2.9,
        reflektifScore: 1.75,
        tendency: 'robot',
        evidenceNote: 'Sangat tertib pada urutan ceramah–latihan soal buku paket.',
        reflectionNote: 'Belum ada jeda refleksi berbasis kesalahan umum murid.'
      },
      {
        id: 'mon-002-b',
        cycleLabel: 'Siklus 1',
        date: '2026-12-21',
        inisiatifScore: 3.0,
        reflektifScore: 2.0,
        tendency: 'robot',
        evidenceNote: 'Mulai mengidentifikasi 2 kesalahan umum murid di papan tulis.',
        reflectionNote: 'Guru melihat murid lebih berani bertanya saat dibahas bersama.'
      }
    ],
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    supervisorRole: 'Pengawas Sekolah',
    status: 'aktif',
    createdAt: '2026-12-21T08:00:00.000Z',
    updatedAt: '2026-12-21T08:00:00.000Z'
  },
  {
    id: 'ewg-seed-003',
    teacherName: 'Salma, S.Pd.',
    teacherNip: '19751104 200012 2 005',
    schoolName: 'UPT SDN 1 Pangkajene',
    subjectAndGrade: 'Bahasa Indonesia / Kelas III',
    date: '2026-12-23',
    academicYear: '2026/2027',
    obsScores: {
      'OBS-1': 2,
      'OBS-2': 2,
      'OBS-3': 3,
      'OBS-4': 3,
      'OBS-5': 3,
      'OBS-6': 2,
      'OBS-7': 2,
      'OBS-8': 2
    },
    obsEvidenceNotes: {
      'OBS-5': 'Sangat mau berdialog saat suasana dibuat santai dan tidak terkesan dinilai.',
      'OBS-6': 'Masih ragu mencoba media digital karena takut mengacaukan ritme kelas.'
    },
    obsSummaryEvidence:
      'Guru berpengalaman memahami karakter murid kelas III dengan hangat, namun masih lebih memilih metode lama dibanding uji coba perubahan baru.',
    refStrength: 'Sabar mendampingi murid membaca awal dan mengenal latar belakang keluarga murid.',
    refChallenge: 'Khawatir waktu habis jika mencoba diskusi kelompok atau media baru.',
    refHabitHardToChange: 'Menggunakan lembar salin-tulis yang sudah dipakai bertahun-tahun.',
    refSupportNeeded: 'Pendampingan bertahap tanpa tekanan dan contoh nyata di kelas yang selevel.',
    refSmallExperiment: 'Mencoba satu sesi membaca berpasangan selama 15 menit setiap hari Rabu.',
    refReadinessInisiatif: 2,
    refReadinessReflektif: 3,
    suggestedTendency: 'penjaga_gawang',
    verifiedTendency: 'penjaga_gawang',
    inisiatifIndex: 2.0,
    reflektifIndex: 2.83,
    verificationStatus: 'indikasi_sementara',
    dialogNote:
      'Akan dilakukan dialog santai pasca-libur semester untuk menyepakati uji coba kecil membaca berpasangan.',
    teacherAgreement: 'belum_dialog',
    rootCauseScores: {
      kompetensi: 3,
      motivasi: 2,
      kondisiKerja: 3,
      dukungan: 2
    },
    rootCauseNotes: {
      kompetensi: 'Penguasaan kelas rendah kuat, hanya perlu rasa aman mencoba variasi baru.',
      motivasi: 'Takut gagal jika metode baru membuat kelas kurang terkendali.',
      kondisiKerja: 'Jumlah murid kelas III cukup banyak (30 siswa).',
      dukungan: 'Perlu teman kolaborasi sejawat agar tidak merasa mencoba sendirian.'
    },
    mentoringStrategy: 'Dialog profesional dan uji coba perubahan',
    actionPlan:
      'Mengadakan dialog apresiatif dilanjutkan satu uji coba kecil (micro-experiment) membaca berpasangan bersama guru rekan kelas paralel.',
    supportParties: 'Guru Rekan Kelas Paralel & Kepala Sekolah',
    timeline: 'Januari 2027',
    successEvidence: 'Foto/catatan 2 sesi uji coba membaca berpasangan dan refleksi rasa nyaman guru.',
    monitoringLogs: [
      {
        id: 'mon-003-a',
        cycleLabel: 'Baseline',
        date: '2026-12-23',
        inisiatifScore: 2.0,
        reflektifScore: 2.83,
        tendency: 'penjaga_gawang',
        evidenceNote: 'Guru terbuka berdiskusi tetapi belum mulai uji coba metode baru.',
        reflectionNote: 'Menunggu dialog penyepakatan eksperimen kecil.'
      }
    ],
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    supervisorRole: 'Pengawas Sekolah',
    status: 'aktif',
    createdAt: '2026-12-23T08:00:00.000Z',
    updatedAt: '2026-12-23T08:00:00.000Z'
  }
];
