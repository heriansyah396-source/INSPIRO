/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MasdaArticulationRecord } from '../types/inspiro';

export const SEED_MASDA_ARTICULATIONS: MasdaArticulationRecord[] = [
  {
    id: 'masda-seed-001',
    title: 'Umpan Balik Partisipasi Aktif Murid dalam Tanya Jawab',
    context: 'Menyampaikan hasil supervisi akademik',
    date: '2026-12-20',
    schoolName: 'UPT SDN 1 Pangkajene',
    targetRole: 'Guru',
    targetName: 'Nurhayati, S.Pd.',
    subjectOrFocus: 'IPAS / Kelas V — Diskusi & Keaktifan Murid',
    masalah:
      'Masalah utama pembelajaran hari ini adalah belum semua murid terlibat aktif dalam proses pembelajaran.',
    masalahIntonation:
      'Masalah utama ↑ / pembelajaran hari ini adalah / belum semua murid terlibat aktif. ↓',
    masalahEmphasis: 'masalah utama, terlibat aktif',
    alasan:
      'Kondisi ini diduga terjadi karena kesempatan untuk bertanya dan menyampaikan gagasan belum merata kepada seluruh murid.',
    alasanStatus: 'dugaan',
    alasanIntonation:
      'Kondisi ini diduga terjadi karena / kesempatan berbicara belum merata / kepada seluruh murid. ↓',
    alasanEmphasis: 'merata',
    sumberBukti:
      'Berdasarkan hasil observasi, dari 28 murid, hanya 10 murid yang aktif menjawab atau mengajukan pertanyaan. Selain itu, sebagian murid belum mampu menjelaskan kembali konsep yang dipelajari.',
    evidenceSources: ['Hasil observasi kelas', 'Catatan aktivitas murid'],
    sumberBuktiIntonation:
      'Berdasarkan hasil observasi / dari 28 murid / hanya 10 murid / yang aktif menjawab atau mengajukan pertanyaan. ↓',
    sumberBuktiEmphasis: '28 murid, hanya 10 murid (perlambat tempo)',
    dampak:
      'Jika kondisi ini terus berlangsung, maka sebagian murid berpotensi mengalami kesulitan memahami konsep dan kurang berkembang dalam menyampaikan gagasan.',
    dampakIntonation:
      'Jika kondisi ini terus berlangsung / maka sebagian murid berpotensi mengalami kesulitan / dalam memahami konsep. ↓',
    dampakEmphasis: 'berpotensi mengalami kesulitan, memahami konsep',
    aksi:
      'Langkah prioritas yang perlu kita lakukan adalah memberikan pertanyaan pemantik kepada seluruh murid, menggunakan diskusi kelompok kecil, serta memberikan kesempatan kepada setiap murid untuk menjelaskan hasil pemikirannya.',
    aksiApa:
      'Menerapkan pertanyaan pemantik terbuka, diskusi kelompok kecil (3–4 murid), dan giliran presentasi merata.',
    aksiSiapa: 'Guru kelas V bersama pendampingan kepala sekolah.',
    aksiKapan: 'Mulai pertemuan berikutnya selama 2 minggu ke depan.',
    aksiUkuranKeberhasilan:
      'Minimal 75% murid (≥ 21 dari 28 murid) tercatat aktif bertanya, menjawab, atau menjelaskan konsep.',
    aksiTindakLanjut:
      'Pada pertemuan berikutnya, guru dapat mencatat jumlah murid yang terlibat aktif sebagai dasar evaluasi perbaikan.',
    aksiIntonation:
      'Langkah prioritas yang perlu kita lakukan adalah / menggunakan pertanyaan pemantik / dan diskusi kelompok kecil / serta memberikan kesempatan kepada setiap murid / untuk menjelaskan hasil pemikirannya. ↓',
    aksiEmphasis: 'pertanyaan pemantik, diskusi kelompok kecil, setiap murid',
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    supervisorRole: 'Pengawas Sekolah',
    status: 'siap',
    createdAt: '2026-12-20T08:00:00.000Z',
    updatedAt: '2026-12-20T08:00:00.000Z'
  },
  {
    id: 'masda-seed-002',
    title: 'Evaluasi Pemanfaatan Rapor Pendidikan untuk Kombel Literasi',
    context: 'Menyampaikan evaluasi kepada kepala sekolah',
    date: '2026-12-22',
    schoolName: 'UPT SDN 2 Rappang',
    targetRole: 'Kepala Sekolah',
    targetName: 'Kepala Sekolah Binaan',
    subjectOrFocus: 'Perencanaan Berbasis Data (PBD) & Kombel Sekolah',
    masalah:
      'Masalah utama yang kita temukan adalah program Komunitas Belajar (Kombel) sekolah belum berfokus pada perbaikan capaian literasi dasar.',
    masalahIntonation:
      'Masalah utama ↑ / yang kita temukan adalah / program Kombel sekolah belum berfokus pada literasi dasar. ↓',
    masalahEmphasis: 'belum berfokus, literasi dasar',
    alasan:
      'Kondisi ini terjadi karena agenda pertemuan Kombel masih lebih banyak membahas administrasi rutin dibandingkan membedah akar masalah Rapor Pendidikan.',
    alasanStatus: 'terkonfirmasi',
    alasanIntonation:
      'Kondisi ini terjadi karena / agenda Kombel masih didominasi administrasi rutin / bukan membedah akar masalah Rapor Pendidikan. ↓',
    alasanEmphasis: 'administrasi rutin, akar masalah',
    sumberBukti:
      'Berdasarkan telaah dokumen Rapor Pendidikan dan jadwal Kombel semester ini, 3 dari 4 pertemuan terakhir belum mencantumkan topik strategi membaca pemahaman.',
    evidenceSources: ['Rapor Pendidikan', 'Dokumen perencanaan pembelajaran'],
    sumberBuktiIntonation:
      'Berdasarkan Rapor Pendidikan dan jadwal Kombel / 3 dari 4 pertemuan terakhir / belum membahas strategi membaca pemahaman. ↓',
    sumberBuktiEmphasis: '3 dari 4 pertemuan terakhir (perlambat tempo)',
    dampak:
      'Jika kondisi ini terus berlangsung, maka guru tidak memperoleh ruang belajar bersama untuk mengatasi kendala literasi murid sebelum asesmen akhir tahun.',
    dampakIntonation:
      'Jika kondisi ini terus berlangsung / guru kehilangan ruang belajar bersama / untuk meningkatkan literasi murid. ↓',
    dampakEmphasis: 'ruang belajar bersama, literasi murid',
    aksi:
      'Langkah prioritas yang perlu kita lakukan adalah menyusun jadwal Kombel tematik dua mingguan dengan fokus berbagi praktik baik membaca pemahaman dan menelaah hasil asesmen formatif kelas.',
    aksiApa:
      'Menetapkan agenda Kombel tematik literasi dan sesi bedah karya/asesmen formatif guru.',
    aksiSiapa: 'Kepala sekolah bersama koordinator Kombel dan seluruh guru kelas.',
    aksiKapan: 'Dimulai pada pekan pertama bulan depan dan dievaluasi setiap akhir bulan.',
    aksiUkuranKeberhasilan:
      'Terlaksana minimal 2 sesi Kombel literasi per bulan dengan notulen praktik baik yang diterapkan di kelas.',
    aksiTindakLanjut:
      'Pada kunjungan pendampingan berikutnya, kita tinjau bersama notulen Kombel dan contoh lembar kerja literasi murid.',
    aksiIntonation:
      'Langkah prioritas yang perlu kita lakukan adalah / menyusun jadwal Kombel tematik dua mingguan / yang berfokus pada praktik baik membaca pemahaman. ↓',
    aksiEmphasis: 'Kombel tematik dua mingguan, praktik baik',
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    supervisorRole: 'Pengawas Sekolah',
    status: 'siap',
    createdAt: '2026-12-22T09:00:00.000Z',
    updatedAt: '2026-12-22T09:00:00.000Z'
  }
];
