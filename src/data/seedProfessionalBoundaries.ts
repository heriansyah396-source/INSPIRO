/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ProfessionalBoundaryRecord } from '../types/inspiro';

export const SEED_PROFESSIONAL_BOUNDARIES: ProfessionalBoundaryRecord[] = [
  {
    id: 'pb-seed-001',
    date: '2026-12-19',
    schoolName: 'UPT SDN 1 Pangkajene',
    targetRole: 'Kepala Sekolah Binaan',
    targetName: 'Kepala Sekolah Binaan',
    visitFrequencyNote: 'Rutin bulanan (kenal lama, koordinasi intens)',
    scores: {
      'W-1': 4,
      'W-2': 4,
      'W-3': 4,
      'W-4': 3,
      'W-5': 4,
      'W-6': 4,
      'B-1': 4,
      'B-2': 3,
      'B-3': 3,
      'B-4': 4,
      'B-5': 4,
      'B-6': 3
    },
    warmthIndex: 3.83,
    boundaryIndex: 3.5,
    quadrant: 'hangat_berbatas',
    biasSignals: {
      softenedScore: false,
      chatDominated: false,
      delayedRtlNoAction: false
    },
    biasScore: 0,
    biasLevel: 'rendah',
    personalReflection:
      'Suasana dialog sangat akrab namun seluruh agenda telaah RKAS dan RTL supervisi tetap berjalan tepat waktu dan berbasis bukti.',
    boundaryAdjustmentPlan:
      'Tetap menjaga pembukaan singkat 5 menit untuk silaturahmi lalu masuk ke satu fokus utama agar kunjungan tidak berubah menjadi rutinitas biasa.',
    selectedProtocolId: 'prot-5',
    nextVisitCommitment:
      'Mengawali kunjungan berikutnya dengan pertanyaan kunci tentang perubahan belajar murid.',
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    status: 'selesai',
    createdAt: '2026-12-19T08:00:00.000Z',
    updatedAt: '2026-12-19T08:00:00.000Z'
  },
  {
    id: 'pb-seed-002',
    date: '2026-12-22',
    schoolName: 'UPT SDN 2 Rappang',
    targetRole: 'Guru Binaan',
    targetName: 'Komunitas Guru Kelas Atas',
    visitFrequencyNote: 'Sangat akrab (rekan sejawat lama, sering berkunjung)',
    scores: {
      'W-1': 4,
      'W-2': 4,
      'W-3': 4,
      'W-4': 4,
      'W-5': 3,
      'W-6': 4,
      'B-1': 2,
      'B-2': 2,
      'B-3': 2,
      'B-4': 3,
      'B-5': 2,
      'B-6': 2
    },
    warmthIndex: 3.83,
    boundaryIndex: 2.17,
    quadrant: 'terlalu_akrab',
    biasSignals: {
      softenedScore: true,
      chatDominated: true,
      delayedRtlNoAction: false
    },
    biasScore: 2,
    biasLevel: 'tinggi',
    personalReflection:
      'Karena sudah terlalu dekat sebagai sejawat lama, porsi obrolan santai lebih lama daripada telaah bukti pembelajaran dan saya sempat menahan umpan balik tajam karena rasa sungkan.',
    boundaryAdjustmentPlan:
      'Menggunakan protokol kalimat elegan untuk membatasi obrolan santai 10 menit pertama lalu fokus penuh pada fakta observasi serta kesepakatan tenggat RTL.',
    selectedProtocolId: 'prot-1',
    nextVisitCommitment:
      'Menyampaikan satu temuan jujur berbasis bukti menggunakan alur MASDA tanpa melunakkan data.',
    supervisorName: 'Heriansyah, S.Pd., M.Pd.',
    supervisorNip: '19800512 200501 1 008',
    status: 'selesai',
    createdAt: '2026-12-22T09:00:00.000Z',
    updatedAt: '2026-12-22T09:00:00.000Z'
  }
];
