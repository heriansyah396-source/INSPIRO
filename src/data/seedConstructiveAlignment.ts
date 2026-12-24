/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ConstructiveAlignmentRecord } from '../types/inspiro';

export const SEED_CONSTRUCTIVE_ALIGNMENT_RECORDS: ConstructiveAlignmentRecord[] = [
  {
    id: 'ca-seed-001',
    teacherId: 'guru-1',
    satuanPendidikan: 'UPT SDN 1 Pangkajene',
    kodeInforman: 'G-01 / Guru Kelas V',
    namaGuru: 'Nurhayati, S.Pd.',
    faseKelasMapel: 'Fase C / Kelas V / IPAS',
    tanggalAnalisis: '2026-11-18',
    kelengkapanBerkas: {
      cp: true,
      atp: true,
      modulAjar: true,
      bahanAjar: true,
      asesmen: true
    },
    docScores: {
      'D.1': 3,
      'D.2': 3,
      'D.3': 3,
      'D.4': 2,
      'D.5': 2,
      'D.6': 3,
      'D.7': 2,
      'D.8': 2
    },
    docNotes: {
      'D.1': 'Seluruh elemen Pemahaman IPAS dan Keterampilan Proses terpetakan rapi ke TP semester ganjil.',
      'D.2': 'KKO operasional terukur (menganalisis, menyajikan) selaras dengan tuntutan CP.',
      'D.3': 'Urutan ATP progresif dari pengamatan sederhana menuju simulasi ekosistem.',
      'D.4': 'JP untuk eksplorasi sedikit padat pada pekan menjelang asesmen tengah semester.',
      'D.5': 'Sudah menyebut contoh rantai makanan sawah di Sidrap namun penyesuaian tugas belum rinci.',
      'D.6': 'Konsep inti hubungan antarmakhluk hidup tergambar jelas sebagai big idea.',
      'D.7': 'Sebagian istilah klasifikasi rinci masih ikut termuat dari buku teks.',
      'D.8': 'Soal uraian sudah HOTS, namun 40% soal pilihan ganda masih berkutat pada hafalan definisi.'
    },
    docTotalScore: 20,
    docPercentage: 83.3,

    obsSekolahKelasFase: 'UPT SDN 1 Pangkajene / Kelas V / Fase C',
    obsKodeGuruMapel: 'G-01 / IPAS',
    obsTopikMateri: 'Harmoni dalam Ekosistem Sawah',
    obsHariTanggalJam: 'Rabu, 18 November 2026 · Jam ke-2–3',
    obsScores: {
      'O.1': 2,
      'O.2': 2,
      'O.3': 2,
      'O.4': 2,
      'O.5': 1,
      'O.6': 1
    },
    obsNotes: {
      'O.1': 'Siswa langsung mengolah kartu rantai makanan tanpa menyalin catatan panjang.',
      'O.2': 'Apersepsi mengaitkan pengalaman murid melihat burung pipit dan tikus di sawah.',
      'O.3': 'Kelompok berdiskusi menentukan dampak bila satu komponen ekosistem hilang.',
      'O.4': 'Terkoneksi langsung dengan persoalan gagal panen di lingkungan sekitar.',
      'O.5': 'Umpan balik diberikan pada 2 kelompok, sementara kelompok lain menunggu giliran.',
      'O.6': 'Refleksi dilakukan singkat karena bel istirahat sudah hampir berbunyi.'
    },
    obsTotalScore: 10,
    obsPercentage: 83.3,

    teacherInterviewAnswers: {
      'W.G1':
        'Kami mulai dengan memetakan kalimat CP bersama rekan KKG gugus, memisahkan kompetensi dan lingkup materi. Tantangan terbesar ada pada menurunkan keterampilan proses agar terukur per pertemuan.',
      'W.G2':
        'ATP diadaptasi dari contoh PMM lalu disesuaikan konteks pertanian lokal Sidrap serta kalender panen lingkungan sekolah.',
      'W.G3':
        'Saya menandai konsep mana yang menjadi prasyarat kelas VI dan memotong hafalan istilah latin yang belum dibutuhkan murid SD.',
      'W.G4':
        'Sesi diskusi kelompok lebih seru dari dugaan sehingga waktu penutup untuk refleksi tertulis berkurang 10 menit.',
      'W.G5':
        'Soal harian saya sesuaikan TP, tetapi kadang masih terbawa kisi-kisi soal bersama gugus yang cenderung banyak menanyakan definisi.'
    },
    principalInterviewAnswers: {
      'W.KS1':
        'Awal semester diadakan telaah silang perangkat ajar antar-fase sebelum pengesahan Kepala Sekolah bersama Pengawas Pembina.',
      'W.KS2':
        'Komunitas Belajar sekolah rutin bertemu dua minggu sekali untuk bedah CP, merumuskan KKTP, dan berbagi contoh asesmen autentik.',
      'W.KS3':
        'Hambatan utama adalah kebiasaan lama guru mengejar ketuntasan seluruh halaman buku teks dan kekhawatiran terhadap format ujian bersama.'
    },
    interviewSummaryNote:
      'Guru sudah memiliki kesadaran tinggi terhadap reduksi didaktik & kontekstualisasi lokal, namun memerlukan penguatan manajemen waktu refleksi penutup serta penyelarasan kisi-kisi asesmen gugus.',

    validationScores: {
      1: 4,
      2: 4,
      3: 4,
      4: 3
    },
    validationNotes:
      'Instrumen sangat koheren memadukan analisis dokumen, observasi, dan wawancara. Pertegas istilah teknis pada W.G4 agar mudah dipahami guru kelas awal.',
    validationConclusion: 'Layak digunakan dengan revisi sesuai saran',
    validationCityDate: 'Pangkajene, 15 November 2026',
    validatorName: 'Dr. H. Muh. Yusran, M.Pd.',
    validatorNipNidn: '19750410 200012 1 004',

    triangulationSynthesis:
      'Analisis dokumen (83,3%) selaras konsisten dengan observasi pembelajaran mendalam di kelas (83,3%, selisih 0 poin). Kekuatan utama terletak pada aktivasi pengetahuan awal dan koneksi konteks lokal sawah Sidrap. Area penguatan prioritas berada pada asesmen formatif merata (O.5), penyediaan waktu refleksi sadar murid (O.6), serta pengurangan porsi soal hafalan (D.8) melalui koordinasi kisi-kisi bersama di forum Kombel/KKG.',
    status: 'selesai',
    createdAt: '2026-11-18T03:00:00.000Z',
    updatedAt: '2026-11-18T03:00:00.000Z'
  }
];
