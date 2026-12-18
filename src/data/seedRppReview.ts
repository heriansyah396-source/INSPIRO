/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RppReviewRecord } from '../types/inspiro';

export const SEED_RPP_REVIEW_RECORDS: RppReviewRecord[] = [
  {
    id: 'rpp-review-seed-001',
    teacherId: 'guru-1',
    satuanPendidikan: 'UPT SMPN 1 Pangkajene',
    namaGuru: 'Siti Aminah, S.Pd., M.Pd.',
    nipGuru: '19860412 201101 2 015',
    mapelFaseKelas: 'Matematika / Fase D / Kelas VIII',
    topikMateri: 'Sistem Persamaan Linear Dua Variabel (SPLDV) Kontekstual',
    alokasiWaktu: '3 × 40 Menit (1 Pertemuan)',
    tanggalTelaah: '2026-11-10',
    academicYear: '2026/2027',
    semester: 'Ganjil',
    reviewerRole: 'Pengawas Sekolah',
    reviewerName: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    reviewerNip: '19830819 201001 1 002',
    reviewerRank: 'Penata Tk. I / III.d',
    scores: {
      1: 2,
      2: 2,
      3: 2,
      4: 2,
      5: 2,
      6: 2,
      7: 2,
      8: 2,
      9: 2,
      10: 1,
      11: 2,
      12: 2,
      13: 2,
      14: 2,
      15: 1,
      16: 2,
      17: 1,
      18: 2,
      19: 2,
      20: 2,
      21: 1
    },
    notes: {
      10: 'Diferensiasi proses sudah tampak, tambahkan pilihan produk presentasi bagi kelompok visual/kinestetik.',
      15: 'Lampirkan rubrik KKTP yang lebih eksplisit pada skala ketercapaian observasi kelompok.',
      17: 'Rincikan bentuk kegiatan pengayaan bagi murid yang melampaui KKTP.',
      21: 'Tambahkan glosarium istilah SPLDV dan 1 sumber bacaan digital terbaru.'
    },
    totalScore: 38,
    finalScore: 90.5,
    category: 'Baik',
    categoryDescription: 'Layak digunakan dengan catatan kecil',
    strengthsNote:
      'Struktur Modul Ajar sangat rapi dan utuh; tujuan pembelajaran selaras kuat dengan aktivitas Memahami–Mengaplikasi–Merefleksi serta asesmen kontekstual berbasis jual-beli hasil pertanian Sidrap.',
    improvementsNote:
      'Perlu mempertajam rubrik KKTP pada asesmen formatif proses, memperluas pilihan diferensiasi produk, serta melengkapi glosarium dan rincian pengayaan.',
    followUpRecommendation:
      'Mentoring ringan 15 menit pasca-telaah dan berbagi template LKPD SPLDV kontekstual dalam forum MGMP Matematika.',
    status: 'selesai',
    createdAt: '2026-11-10T02:00:00.000Z',
    updatedAt: '2026-11-10T02:00:00.000Z'
  }
];
