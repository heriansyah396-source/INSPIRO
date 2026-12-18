/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  FileCheck2,
  Plus,
  Search,
  Eye,
  Edit2,
  Trash2,
  Printer,
  FileDown,
  ArrowLeft,
  Save,
  CheckCircle2,
  Clock,
  Check,
  ListChecks,
  AlertCircle,
  BookOpen,
  UserCheck
} from 'lucide-react';
import {
  AppSettings,
  Principal,
  RPP_REVIEW_INDICATORS,
  RPP_REVIEW_MAX_SCORE,
  RPP_REVIEW_SECTIONS,
  RppReviewRecord,
  RppReviewScore,
  Teacher,
  calculateRppReviewTotals
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import { exportRppReviewToWord } from '../utils/storage';
import { printDocumentElement } from '../utils/documentExport';

interface RppReviewViewProps {
  records: RppReviewRecord[];
  teachers: Teacher[];
  principals: Principal[];
  settings: AppSettings;
  onSaveRecord: (record: RppReviewRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type ViewMode = 'list' | 'form' | 'print';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCategoryBadgeClasses(category: RppReviewRecord['category']): string {
  switch (category) {
    case 'Amat Baik':
      return 'bg-emerald-50 text-emerald-800 border border-emerald-200';
    case 'Baik':
      return 'bg-blue-50 text-blue-800 border border-blue-200';
    case 'Cukup':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    default:
      return 'bg-rose-50 text-rose-800 border border-rose-200';
  }
}

function computeSectionBreakdown(scores: Record<number, RppReviewScore | undefined>) {
  return RPP_REVIEW_SECTIONS.map((sec) => {
    const max = sec.indicatorIds.length * 2;
    const total = sec.indicatorIds.reduce((sum, id) => sum + (scores[id] ?? 0), 0);
    const pct = max > 0 ? Math.round((total / max) * 100) : 0;
    return { code: sec.code, title: sec.title, total, max, pct };
  });
}

function buildEmptyRecord(settings: AppSettings): RppReviewRecord {
  const now = new Date().toISOString();
  return {
    id: `rpp-review-${Date.now()}`,
    teacherId: undefined,
    satuanPendidikan: settings.schoolName || '',
    namaGuru: '',
    nipGuru: '',
    mapelFaseKelas: '',
    topikMateri: '',
    alokasiWaktu: '2 × 40 Menit',
    tanggalTelaah: getTodayIso(),
    academicYear: '2026/2027',
    semester: 'Ganjil',
    reviewerRole: 'Pengawas Sekolah',
    reviewerName: settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    reviewerNip: settings.supervisorNip || '19830819 201001 1 002',
    reviewerRank: settings.supervisorRank || 'Penata Tk. I / III.d',
    scores: {},
    notes: {},
    totalScore: 0,
    finalScore: 0,
    category: 'Kurang',
    categoryDescription: 'Perlu pendampingan/coaching dan revisi menyeluruh',
    strengthsNote: '',
    improvementsNote: '',
    followUpRecommendation: '',
    status: 'draft',
    createdAt: now,
    updatedAt: now
  };
}

export const RppReviewView: React.FC<RppReviewViewProps> = ({
  records,
  teachers,
  principals,
  settings,
  onSaveRecord,
  onDeleteRecord,
  showToast
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'selesai' | 'draft'>('all');

  const [draft, setDraft] = useState<RppReviewRecord>(() => buildEmptyRecord(settings));
  const [activePrintId, setActivePrintId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const availableSchools = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.satuanPendidikan) set.add(r.satuanPendidikan);
    });
    teachers.forEach((t) => {
      if (t.satuanPendidikan) set.add(t.satuanPendidikan);
    });
    return Array.from(set).sort();
  }, [records, teachers]);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...records]
      .sort((a, b) => (b.tanggalTelaah || '').localeCompare(a.tanggalTelaah || ''))
      .filter((r) => {
        const matchSearch =
          !q ||
          r.namaGuru.toLowerCase().includes(q) ||
          r.topikMateri.toLowerCase().includes(q) ||
          r.mapelFaseKelas.toLowerCase().includes(q) ||
          r.satuanPendidikan.toLowerCase().includes(q) ||
          (r.nipGuru || '').toLowerCase().includes(q);
        const matchSchool = schoolFilter === 'all' || r.satuanPendidikan === schoolFilter;
        const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
        const matchStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchSearch && matchSchool && matchCategory && matchStatus;
      });
  }, [records, searchTerm, schoolFilter, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = records.length;
    const avg =
      total > 0
        ? Math.round((records.reduce((acc, r) => acc + (r.finalScore || 0), 0) / total) * 10) / 10
        : 0;
    const excellent = records.filter((r) => r.finalScore >= 91).length;
    const needsRevision = records.filter((r) => r.finalScore <= 80).length;
    return { total, avg, excellent, needsRevision };
  }, [records]);

  const liveCalc = useMemo(() => calculateRppReviewTotals(draft.scores), [draft.scores]);
  const liveSections = useMemo(() => computeSectionBreakdown(draft.scores), [draft.scores]);

  const activePrintRecord = useMemo(
    () => records.find((r) => r.id === activePrintId) || null,
    [records, activePrintId]
  );

  const handleStartNew = () => {
    setDraft(buildEmptyRecord(settings));
    setViewMode('form');
  };

  const handleEdit = (rec: RppReviewRecord) => {
    setDraft({
      ...rec,
      scores: { ...rec.scores },
      notes: { ...rec.notes }
    });
    setViewMode('form');
  };

  const handleOpenPrint = (rec: RppReviewRecord) => {
    setActivePrintId(rec.id);
    setViewMode('print');
  };

  const handleSelectTeacher = (teacherId: string) => {
    const t = teachers.find((item) => item.id === teacherId);
    if (!t) {
      setDraft((prev) => ({ ...prev, teacherId: undefined }));
      return;
    }
    const matchingPrincipal = principals.find(
      (p) => p.satuanPendidikan.toLowerCase() === (t.satuanPendidikan || '').toLowerCase()
    );
    setDraft((prev) => ({
      ...prev,
      teacherId: t.id,
      satuanPendidikan: t.satuanPendidikan || prev.satuanPendidikan,
      namaGuru: t.nama,
      nipGuru: t.nip || '',
      mapelFaseKelas: [t.mapel, t.kelas].filter(Boolean).join(' / '),
      reviewerName:
        prev.reviewerRole === 'Kepala Sekolah' && matchingPrincipal
          ? matchingPrincipal.nama
          : prev.reviewerName,
      reviewerNip:
        prev.reviewerRole === 'Kepala Sekolah' && matchingPrincipal
          ? matchingPrincipal.nip
          : prev.reviewerNip
    }));
  };

  const handleReviewerRoleChange = (role: 'Kepala Sekolah' | 'Pengawas Sekolah') => {
    if (role === 'Pengawas Sekolah') {
      setDraft((prev) => ({
        ...prev,
        reviewerRole: role,
        reviewerName: settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
        reviewerNip: settings.supervisorNip || '19830819 201001 1 002',
        reviewerRank: settings.supervisorRank || 'Penata Tk. I / III.d'
      }));
    } else {
      const matched = principals.find(
        (p) => p.satuanPendidikan.toLowerCase() === (draft.satuanPendidikan || '').toLowerCase()
      );
      setDraft((prev) => ({
        ...prev,
        reviewerRole: role,
        reviewerName: matched?.nama || settings.pengawasPembinaName || '',
        reviewerNip: matched?.nip || settings.pengawasPembinaNip || ''
      }));
    }
  };

  const handleSetScore = (indicatorId: number, value: RppReviewScore) => {
    setDraft((prev) => ({
      ...prev,
      scores: {
        ...prev.scores,
        [indicatorId]: value
      }
    }));
  };

  const handleSetNote = (indicatorId: number, text: string) => {
    setDraft((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [indicatorId]: text.slice(0, 500)
      }
    }));
  };

  const handleAutoSummarizeNotes = () => {
    const strong: string[] = [];
    const revise: string[] = [];
    RPP_REVIEW_INDICATORS.forEach((ind) => {
      const sc = draft.scores[ind.id];
      const customNote = (draft.notes[ind.id] || '').trim();
      if (sc === 2) {
        strong.push(`Indikator ${ind.id} (${ind.sectionTitle})`);
      } else if (sc === 0 || sc === 1) {
        const label = sc === 0 ? 'belum ada' : 'kurang sesuai';
        revise.push(
          `Indikator ${ind.id} [${label}]${customNote ? `: ${customNote}` : ''}`
        );
      }
    });

    const strengthsSummary =
      strong.length > 0
        ? `Komponen yang telah lengkap dan selaras (${strong.length} indikator): ${strong.slice(0, 8).join(', ')}${strong.length > 8 ? ', dan lainnya.' : '.'}`
        : 'Belum ada indikator yang mencapai skor 2 (Lengkap).';

    const improvementsSummary =
      revise.length > 0
        ? `Komponen prioritas revisi (${revise.length} indikator): ${revise.join('; ')}.`
        : 'Seluruh indikator yang dinilai telah mencapai skor 2 (Sesuai/Lengkap).';

    setDraft((prev) => ({
      ...prev,
      strengthsNote: strengthsSummary,
      improvementsNote: improvementsSummary,
      followUpRecommendation:
        prev.followUpRecommendation ||
        (revise.length === 0
          ? 'Dokumen layak digunakan dan dapat dijadikan contoh praktik baik pada forum KKG/MGMP.'
          : revise.length <= 4
          ? 'Mentoring singkat pasca-telaah untuk melengkapi catatan kecil sebelum pelaksanaan di kelas.'
          : 'Coaching/pendampingan terarah dan revisi menyeluruh sebelum Modul Ajar digunakan.')
    }));
    showToast('Ringkasan Terisi', 'Catatan kekuatan & perbaikan disusun otomatis dari skor telaah.', 'success');
  };

  const handleSave = async (targetStatus: 'draft' | 'selesai') => {
    const cleanName = draft.namaGuru.trim().slice(0, 150);
    const cleanSchool = draft.satuanPendidikan.trim().slice(0, 200);
    const cleanMapel = draft.mapelFaseKelas.trim().slice(0, 150);
    const cleanTopic = draft.topikMateri.trim().slice(0, 300);

    if (!cleanName) {
      showToast('Data Belum Lengkap', 'Nama Guru wajib diisi terlebih dahulu.', 'warning');
      return;
    }
    if (!cleanSchool) {
      showToast('Data Belum Lengkap', 'Nama Satuan Pendidikan wajib diisi.', 'warning');
      return;
    }
    if (!cleanMapel || !cleanTopic) {
      showToast('Data Belum Lengkap', 'Mata Pelajaran/Fase/Kelas dan Topik/Materi Pokok wajib diisi.', 'warning');
      return;
    }
    if (targetStatus === 'selesai' && liveCalc.answeredCount < RPP_REVIEW_INDICATORS.length) {
      showToast(
        'Belum Seluruh Indikator Dinilai',
        `Baru ${liveCalc.answeredCount} dari 21 indikator diberi skor. Lengkapi semua skor atau simpan sebagai Draft.`,
        'warning'
      );
      return;
    }

    setIsSaving(true);
    try {
      const normalizedScores: Record<number, RppReviewScore> = {};
      RPP_REVIEW_INDICATORS.forEach((ind) => {
        const val = draft.scores[ind.id];
        if (val === 0 || val === 1 || val === 2) {
          normalizedScores[ind.id] = val;
        }
      });

      const finalRecord: RppReviewRecord = {
        ...draft,
        satuanPendidikan: cleanSchool,
        namaGuru: cleanName,
        nipGuru: draft.nipGuru.trim().slice(0, 50),
        mapelFaseKelas: cleanMapel,
        topikMateri: cleanTopic,
        alokasiWaktu: draft.alokasiWaktu.trim().slice(0, 100),
        tanggalTelaah: (draft.tanggalTelaah || getTodayIso()).slice(0, 30),
        reviewerName: draft.reviewerName.trim().slice(0, 150) || settings.supervisorName,
        reviewerNip: draft.reviewerNip.trim().slice(0, 50),
        scores: normalizedScores,
        totalScore: liveCalc.totalScore,
        finalScore: liveCalc.finalScore,
        category: liveCalc.category,
        categoryDescription: liveCalc.categoryDescription,
        strengthsNote: draft.strengthsNote.slice(0, 3000),
        improvementsNote: draft.improvementsNote.slice(0, 3000),
        followUpRecommendation: draft.followUpRecommendation.slice(0, 3000),
        status: targetStatus,
        updatedAt: new Date().toISOString()
      };

      await onSaveRecord(finalRecord);
      showToast(
        targetStatus === 'selesai' ? 'Telaah Tersimpan' : 'Draft Tersimpan',
        `Instrumen Telaah Modul Ajar ${cleanName} (Nilai: ${liveCalc.finalScore}) berhasil disimpan.`,
        'success'
      );
      setActivePrintId(finalRecord.id);
      setViewMode(targetStatus === 'selesai' ? 'print' : 'list');
    } finally {
      setIsSaving(false);
    }
  };

  // =========================================================================
  // PRINT PREVIEW VIEW (A4 Resmi + PDF + Word)
  // =========================================================================
  if (viewMode === 'print' && activePrintRecord) {
    const rec = activePrintRecord;
    const secBreakdown = computeSectionBreakdown(rec.scores);
    const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
    const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

    return (
      <div className="space-y-5 max-w-4xl mx-auto pb-16">
        {/* Action bar (hidden when printing) */}
        <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Telaah</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleEdit(rec)}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Ubah Data</span>
            </button>
            <button
              type="button"
              onClick={() => exportRppReviewToWord(rec, settings)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                printDocumentElement(
                  'printable-rpp-review-doc',
                  `TELAAH_MODUL_AJAR_${rec.namaGuru || 'GURU'}`
                )
              }
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>

        {/* Printable Document */}
        <div
          id="printable-rpp-review-doc"
          className="print-page bg-white p-6 sm:p-10 border border-slate-300 rounded-lg shadow-xs text-slate-900 text-[11px] leading-snug"
        >
          {/* Kop Resmi */}
          <div className="border-b-4 border-double border-slate-900 pb-3 mb-4">
            <table className="w-full border-collapse">
              <tbody>
                <tr>
                  <td className="w-16 align-middle text-left p-0">
                    <img src={logoLeft} alt="Logo Daerah" className="w-14 h-14 object-contain mx-auto" />
                  </td>
                  <td className="align-middle text-center px-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-800">
                      {settings.governmentAgency || `PEMERINTAH KABUPATEN ${(settings.schoolCity || 'SIDENRENG RAPPANG').toUpperCase()}`}
                    </div>
                    <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                      DINAS PENDIDIKAN DAN KEBUDAYAAN
                    </div>
                    <div className="text-xs font-extrabold uppercase text-slate-900 mt-0.5">
                      {(rec.satuanPendidikan || settings.schoolName || '').toUpperCase()}
                    </div>
                    <div className="text-[9.5px] text-slate-600 mt-0.5">
                      {settings.schoolAddress}
                    </div>
                  </td>
                  <td className="w-16 align-middle text-right p-0">
                    <img src={logoRight} alt="Logo Tut Wuri Handayani" className="w-14 h-14 object-contain mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Document Title */}
          <div className="text-center mb-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wide underline text-slate-950">
              INSTRUMEN TELAAH MODUL AJAR / RPP KURIKULUM MERDEKA
            </h2>
            <p className="text-[10.5px] italic text-slate-700 mt-0.5">
              (Terintegrasi Pembelajaran Mendalam / Deep Learning &amp; Keselarasan Konstruktif)
            </p>
          </div>

          {/* A. Identitas */}
          <div className="mb-3.5">
            <h3 className="text-[11px] font-bold text-slate-950 bg-slate-100 px-2.5 py-1 border border-slate-300 mb-1.5">
              A. Identitas Dokumen &amp; Guru
            </h3>
            <table className="w-full text-[10.5px] border-collapse">
              <tbody>
                <tr>
                  <td className="py-0.5 w-56 text-slate-800">• Nama Satuan Pendidikan</td>
                  <td className="py-0.5 w-3">:</td>
                  <td className="py-0.5 font-semibold">{rec.satuanPendidikan}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• Nama Guru</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5 font-bold text-slate-950">{rec.namaGuru}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• NIP</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5 font-mono">{rec.nipGuru || '-'}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• Mata Pelajaran / Fase / Kelas</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5 font-medium">{rec.mapelFaseKelas}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• Topik / Materi Pokok</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5 font-medium">{rec.topikMateri}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• Alokasi Waktu</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5">{rec.alokasiWaktu || '-'}</td>
                </tr>
                <tr>
                  <td className="py-0.5 text-slate-800">• Hari / Tanggal Telaah</td>
                  <td className="py-0.5">:</td>
                  <td className="py-0.5">{rec.tanggalTelaah}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* B. Petunjuk */}
          <div className="mb-3.5 text-[10px]">
            <h3 className="text-[11px] font-bold text-slate-950 bg-slate-100 px-2.5 py-1 border border-slate-300 mb-1.5">
              B. Petunjuk Pengisian
            </h3>
            <p className="text-slate-700 leading-relaxed px-1">
              Berilah tanda centang (<strong>✓</strong>) pada kolom skor sesuai kondisi dokumen Modul Ajar / RPP yang ditelaah dengan kriteria:
              <strong> Skor 0 (Tidak Ada):</strong> Komponen tidak tercantum dalam dokumen ·
              <strong> Skor 1 (Kurang Sesuai):</strong> Tercantum namun belum sesuai prinsip Kurikulum Merdeka / Pembelajaran Mendalam atau belum selaras ·
              <strong> Skor 2 (Sesuai / Lengkap):</strong> Tercantum lengkap, jelas, mendalam, dan selaras dari awal hingga akhir.
            </p>
          </div>

          {/* C. Aspek yang Ditelaah */}
          <div className="mb-4">
            <h3 className="text-[11px] font-bold text-slate-950 bg-slate-100 px-2.5 py-1 border border-slate-300 mb-1.5">
              C. Aspek yang Ditelaah
            </h3>
            <table className="w-full border-collapse border border-slate-400 text-[9.8px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="border border-slate-400 py-1.5 px-1.5 w-8 text-center">No</th>
                  <th className="border border-slate-400 py-1.5 px-2 text-left">Komponen &amp; Indikator Telaah</th>
                  <th className="border border-slate-400 py-1.5 px-1 w-8 text-center">0</th>
                  <th className="border border-slate-400 py-1.5 px-1 w-8 text-center">1</th>
                  <th className="border border-slate-400 py-1.5 px-1 w-8 text-center">2</th>
                  <th className="border border-slate-400 py-1.5 px-2 w-48 text-left">Catatan / Saran Perbaikan</th>
                </tr>
              </thead>
              <tbody>
                {RPP_REVIEW_SECTIONS.map((sec) => (
                  <React.Fragment key={sec.code}>
                    <tr className="bg-slate-100 font-bold text-slate-950">
                      <td className="border border-slate-400 py-1 px-1.5 text-center">{sec.code}</td>
                      <td className="border border-slate-400 py-1 px-2" colSpan={5}>
                        {sec.title}
                      </td>
                    </tr>
                    {sec.indicatorIds.map((indId) => {
                      const ind = RPP_REVIEW_INDICATORS.find((i) => i.id === indId)!;
                      const sc = rec.scores[ind.id];
                      return (
                        <tr key={ind.id}>
                          <td className="border border-slate-400 py-1 px-1.5 text-center font-semibold tabular-nums">
                            {ind.id}
                          </td>
                          <td className="border border-slate-400 py-1 px-2 leading-snug text-slate-800">
                            {ind.text}
                          </td>
                          <td className="border border-slate-400 py-1 px-1 text-center font-bold text-xs">
                            {sc === 0 ? '✓' : ''}
                          </td>
                          <td className="border border-slate-400 py-1 px-1 text-center font-bold text-xs">
                            {sc === 1 ? '✓' : ''}
                          </td>
                          <td className="border border-slate-400 py-1 px-1 text-center font-bold text-xs">
                            {sc === 2 ? '✓' : ''}
                          </td>
                          <td className="border border-slate-400 py-1 px-2 text-slate-700 leading-snug whitespace-pre-wrap">
                            {rec.notes[ind.id] || ''}
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
                <tr className="bg-slate-50 font-bold text-slate-950">
                  <td colSpan={2} className="border border-slate-400 py-1.5 px-2 text-right">
                    Total Skor Perolehan (Maksimal {RPP_REVIEW_MAX_SCORE})
                  </td>
                  <td colSpan={3} className="border border-slate-400 py-1.5 px-1 text-center text-xs tabular-nums">
                    {rec.totalScore}
                  </td>
                  <td className="border border-slate-400 py-1.5 px-2 tabular-nums">
                    Nilai Akhir: {rec.finalScore} ({rec.category})
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* D. Rekapitulasi Nilai & Predikat */}
          <div className="mb-4 print-avoid-break">
            <h3 className="text-[11px] font-bold text-slate-950 bg-slate-100 px-2.5 py-1 border border-slate-300 mb-1.5">
              D. Rekapitulasi Nilai &amp; Predikat
            </h3>
            <div className="border border-slate-400 rounded p-3 bg-slate-50/40 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-7 space-y-1 text-[10.5px]">
                <div className="font-mono font-bold text-slate-900">
                  Nilai Akhir = ({rec.totalScore} / {RPP_REVIEW_MAX_SCORE}) × 100 = <span className="text-sm">{rec.finalScore}</span>
                </div>
                <div className="font-semibold text-slate-900">
                  Predikat: <span className="font-extrabold">{rec.category}</span> — {rec.categoryDescription}
                </div>
                <div className="text-[9.5px] text-slate-600 pt-1">
                  • 91–100: Amat Baik (Sangat Layak digunakan tanpa revisi)<br />
                  • 81–90: Baik (Layak digunakan dengan catatan kecil)<br />
                  • 71–80: Cukup (Perlu perbaikan pada beberapa komponen inti/keselarasan)<br />
                  • ≤ 70: Kurang (Perlu pendampingan/coaching dan revisi menyeluruh)
                </div>
              </div>
              <div className="sm:col-span-5 space-y-1">
                <div className="text-[9.5px] font-bold text-slate-700 uppercase">Capaian per Bagian (I–VI)</div>
                {secBreakdown.map((s) => (
                  <div key={s.code} className="flex items-center gap-2 text-[9px]">
                    <span className="w-6 font-bold text-slate-700">{s.code}</span>
                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          s.pct >= 91 ? 'bg-emerald-600' : s.pct >= 71 ? 'bg-blue-600' : 'bg-rose-600'
                        }`}
                        style={{ width: `${s.pct}%` }}
                      />
                    </div>
                    <span className="w-14 text-right font-semibold tabular-nums text-slate-800">
                      {s.total}/{s.max} ({s.pct}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* E. Catatan Umum & Kesepakatan Tindak Lanjut */}
          <div className="mb-5 print-avoid-break">
            <h3 className="text-[11px] font-bold text-slate-950 bg-slate-100 px-2.5 py-1 border border-slate-300 mb-1.5">
              E. Catatan Umum &amp; Kesepakatan Tindak Lanjut Supervisor
            </h3>
            <div className="border border-slate-400 rounded p-3 space-y-2.5 text-[10.5px]">
              <div>
                <div className="font-bold text-slate-900">1. Hal yang sudah baik / kekuatan dokumen:</div>
                <p className="text-slate-700 whitespace-pre-wrap mt-0.5 pl-3">{rec.strengthsNote || '-'}</p>
              </div>
              <div>
                <div className="font-bold text-slate-900">2. Hal yang perlu ditingkatkan / direvisi:</div>
                <p className="text-slate-700 whitespace-pre-wrap mt-0.5 pl-3">{rec.improvementsNote || '-'}</p>
              </div>
              <div>
                <div className="font-bold text-slate-900">3. Rekomendasi tindak lanjut (Coaching / Mentoring / IHT / KKG-MGMP):</div>
                <p className="text-slate-700 whitespace-pre-wrap mt-0.5 pl-3">{rec.followUpRecommendation || '-'}</p>
              </div>
            </div>
          </div>

          {/* Signatures */}
          <div className="print-avoid-break pt-3">
            <div className="grid grid-cols-2 gap-8 text-center text-[10.5px]">
              <div className="flex flex-col justify-between h-32">
                <div>
                  <div>Mengetahui,</div>
                  <div className="font-semibold">{rec.reviewerRole}</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950">{rec.reviewerName || '....................................................'}</div>
                  <div className="font-mono text-[10px] text-slate-600">NIP. {rec.reviewerNip || '-'}</div>
                </div>
              </div>
              <div className="flex flex-col justify-between h-32">
                <div>
                  <div>{settings.schoolCity || 'Pangkajene Sidenreng'}, {rec.tanggalTelaah}</div>
                  <div className="font-semibold">Guru yang Disupervisi,</div>
                </div>
                <div>
                  <div className="font-bold underline text-slate-950">{rec.namaGuru}</div>
                  <div className="font-mono text-[10px] text-slate-600">NIP. {rec.nipGuru || '-'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FORM VIEW (21-Indicator Interactive Instrument)
  // =========================================================================
  if (viewMode === 'form') {
    return (
      <div className="space-y-5 max-w-6xl mx-auto pb-24">
        {/* Top bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
              title="Kembali ke daftar telaah"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Instrumen Telaah Modul Ajar / RPP Kurikulum Merdeka
              </h2>
              <p className="text-xs text-slate-500">
                Terintegrasi Pembelajaran Mendalam (Deep Learning) &amp; Keselarasan Konstruktif
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('draft')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Draft</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('selesai')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Selesai &amp; Pratinjau</span>
            </button>
          </div>
        </div>

        {/* Section A: Identitas Dokumen & Guru */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              A. Identitas Dokumen &amp; Guru
            </h3>
            {teachers.length > 0 && (
              <div className="flex items-center gap-2">
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                <select
                  value={draft.teacherId || ''}
                  onChange={(e) => handleSelectTeacher(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium cursor-pointer"
                >
                  <option value="">Isi cepat dari Data Guru...</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nama} — {t.satuanPendidikan}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="lg:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan *</label>
              <input
                type="text"
                value={draft.satuanPendidikan}
                maxLength={200}
                onChange={(e) => setDraft({ ...draft, satuanPendidikan: e.target.value })}
                placeholder="Contoh: UPT SMPN 1 Pangkajene"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hari / Tanggal Telaah *</label>
              <input
                type="date"
                value={draft.tanggalTelaah}
                onChange={(e) => setDraft({ ...draft, tanggalTelaah: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Guru *</label>
              <input
                type="text"
                value={draft.namaGuru}
                maxLength={150}
                onChange={(e) => setDraft({ ...draft, namaGuru: e.target.value })}
                placeholder="Nama lengkap & gelar"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">NIP Guru</label>
              <input
                type="text"
                value={draft.nipGuru}
                maxLength={50}
                onChange={(e) => setDraft({ ...draft, nipGuru: e.target.value })}
                placeholder="19XXXXXXXX XXXXXX X XXX"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Mata Pelajaran / Fase / Kelas *</label>
              <input
                type="text"
                value={draft.mapelFaseKelas}
                maxLength={150}
                onChange={(e) => setDraft({ ...draft, mapelFaseKelas: e.target.value })}
                placeholder="Contoh: Matematika / Fase D / VIII"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="lg:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Topik / Materi Pokok *</label>
              <input
                type="text"
                value={draft.topikMateri}
                maxLength={300}
                onChange={(e) => setDraft({ ...draft, topikMateri: e.target.value })}
                placeholder="Contoh: Sistem Persamaan Linear Dua Variabel"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Alokasi Waktu</label>
              <input
                type="text"
                value={draft.alokasiWaktu}
                maxLength={100}
                onChange={(e) => setDraft({ ...draft, alokasiWaktu: e.target.value })}
                placeholder="Contoh: 2 × 40 Menit"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pejabat Penelaah (Mengetahui)</label>
              <select
                value={draft.reviewerRole}
                onChange={(e) => handleReviewerRoleChange(e.target.value as 'Kepala Sekolah' | 'Pengawas Sekolah')}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="Pengawas Sekolah">Pengawas Sekolah</option>
                <option value="Kepala Sekolah">Kepala Sekolah</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Nama Penelaah</label>
              <input
                type="text"
                value={draft.reviewerName}
                maxLength={150}
                onChange={(e) => setDraft({ ...draft, reviewerName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">NIP Penelaah</label>
              <input
                type="text"
                value={draft.reviewerNip}
                maxLength={50}
                onChange={(e) => setDraft({ ...draft, reviewerNip: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Section B: Petunjuk */}
        <div className="bg-blue-50/70 rounded-xl border border-blue-200 p-4 text-xs text-blue-950 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-blue-600" />
            <span>B. Petunjuk Pengisian &amp; Kriteria Skor</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1">
            <div className="bg-white/90 rounded-lg border border-rose-200/80 p-2.5">
              <div className="font-bold text-rose-800">Skor 0 — Tidak Ada</div>
              <p className="text-[11px] text-slate-600 mt-0.5">Komponen tidak tercantum dalam dokumen Modul Ajar / RPP.</p>
            </div>
            <div className="bg-white/90 rounded-lg border border-amber-200/80 p-2.5">
              <div className="font-bold text-amber-800">Skor 1 — Kurang Sesuai</div>
              <p className="text-[11px] text-slate-600 mt-0.5">Tercantum namun belum sesuai prinsip Kurikulum Merdeka / Pembelajaran Mendalam atau belum selaras.</p>
            </div>
            <div className="bg-white/90 rounded-lg border border-emerald-200/80 p-2.5">
              <div className="font-bold text-emerald-800">Skor 2 — Sesuai / Lengkap</div>
              <p className="text-[11px] text-slate-600 mt-0.5">Tercantum lengkap, jelas, mendalam, dan selaras dari awal hingga akhir.</p>
            </div>
          </div>
        </div>

        {/* Section C: 21 Indikator Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              C. Aspek yang Ditelaah (21 Indikator)
            </h3>
            <span className="text-xs font-semibold text-slate-600 tabular-nums">
              Terisi: <strong className="text-blue-700">{liveCalc.answeredCount}</strong> / {RPP_REVIEW_INDICATORS.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[760px]">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="py-2.5 px-3 w-12 text-center font-semibold">No</th>
                  <th className="py-2.5 px-3 font-semibold">Komponen &amp; Indikator Telaah</th>
                  <th className="py-2.5 px-2 w-16 text-center font-semibold">0</th>
                  <th className="py-2.5 px-2 w-16 text-center font-semibold">1</th>
                  <th className="py-2.5 px-2 w-16 text-center font-semibold">2</th>
                  <th className="py-2.5 px-3 w-72 font-semibold">Catatan / Saran Perbaikan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {RPP_REVIEW_SECTIONS.map((sec) => {
                  const secStat = liveSections.find((s) => s.code === sec.code)!;
                  return (
                    <React.Fragment key={sec.code}>
                      <tr className="bg-slate-100/90">
                        <td className="py-2 px-3 text-center font-extrabold text-slate-900">{sec.code}</td>
                        <td colSpan={4} className="py-2 px-3 font-bold text-slate-900">
                          {sec.title}
                        </td>
                        <td className="py-2 px-3 text-right text-[11px] font-semibold text-slate-600 tabular-nums">
                          Bagian {sec.code}: {secStat.total}/{secStat.max} ({secStat.pct}%)
                        </td>
                      </tr>
                      {sec.indicatorIds.map((indId) => {
                        const ind = RPP_REVIEW_INDICATORS.find((i) => i.id === indId)!;
                        const currentScore = draft.scores[ind.id];
                        return (
                          <tr key={ind.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-3 text-center font-bold text-slate-500 tabular-nums align-top">
                              {ind.id}
                            </td>
                            <td className="py-3 px-3 text-slate-800 leading-relaxed align-top">
                              {ind.text}
                            </td>
                            {([0, 1, 2] as RppReviewScore[]).map((val) => {
                              const isSelected = currentScore === val;
                              const activeStyle =
                                val === 2
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : val === 1
                                  ? 'bg-amber-500 border-amber-500 text-white'
                                  : 'bg-rose-600 border-rose-600 text-white';
                              return (
                                <td key={val} className="py-3 px-2 text-center align-top">
                                  <button
                                    type="button"
                                    onClick={() => handleSetScore(ind.id, val)}
                                    aria-label={`Indikator ${ind.id} skor ${val}`}
                                    aria-pressed={isSelected}
                                    className={`w-9 h-9 mx-auto rounded-lg border-2 flex items-center justify-center font-bold transition-colors cursor-pointer ${
                                      isSelected
                                        ? activeStyle
                                        : 'bg-white border-slate-300 text-slate-300 hover:border-slate-500 hover:text-slate-600'
                                    }`}
                                  >
                                    {isSelected ? <Check className="w-4 h-4 stroke-[3]" /> : val}
                                  </button>
                                </td>
                              );
                            })}
                            <td className="py-2.5 px-3 align-top">
                              <textarea
                                rows={2}
                                value={draft.notes[ind.id] || ''}
                                onChange={(e) => handleSetNote(ind.id, e.target.value)}
                                placeholder="Catatan / saran spesifik..."
                                className="w-full px-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section D: Live Rekapitulasi Nilai & Predikat */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 border-b border-slate-100 pb-2">
            D. Rekapitulasi Nilai &amp; Predikat
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2">
              <div className="text-[11px] font-semibold text-slate-500 uppercase">Perhitungan Otomatis</div>
              <div className="font-mono text-xs text-slate-700">
                Nilai Akhir = ({liveCalc.totalScore} / {RPP_REVIEW_MAX_SCORE}) × 100
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-extrabold text-slate-900 tabular-nums">{liveCalc.finalScore}</span>
                <span className={`px-2.5 py-1 rounded text-xs font-bold ${getCategoryBadgeClasses(liveCalc.category)}`}>
                  {liveCalc.category}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-700">{liveCalc.categoryDescription}</p>
            </div>
            <div className="lg:col-span-7 space-y-2">
              <div className="text-[11px] font-bold text-slate-600 uppercase">Capaian per Bagian (I–VI)</div>
              {liveSections.map((s) => (
                <div key={s.code} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <div className="col-span-5 truncate text-slate-700 font-medium" title={s.title}>
                    <strong className="text-slate-900 mr-1">{s.code}.</strong>
                    {s.title}
                  </div>
                  <div className="col-span-5 h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-200 ${
                        s.pct >= 91 ? 'bg-emerald-600' : s.pct >= 71 ? 'bg-blue-600' : 'bg-rose-600'
                      }`}
                      style={{ width: `${s.pct}%` }}
                    />
                  </div>
                  <div className="col-span-2 text-right font-bold text-slate-800 tabular-nums">
                    {s.total}/{s.max}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section E: Catatan Umum & Kesepakatan Tindak Lanjut Supervisor */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              E. Catatan Umum &amp; Kesepakatan Tindak Lanjut Supervisor
            </h3>
            <button
              type="button"
              onClick={handleAutoSummarizeNotes}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer self-start sm:self-auto"
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Rangkum Otomatis dari Skor</span>
            </button>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                1. Hal yang sudah baik / kekuatan dokumen:
              </label>
              <textarea
                rows={3}
                maxLength={3000}
                value={draft.strengthsNote}
                onChange={(e) => setDraft({ ...draft, strengthsNote: e.target.value })}
                placeholder="Tuliskan komponen yang sudah kuat, lengkap, dan layak dipertahankan..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                2. Hal yang perlu ditingkatkan / direvisi:
              </label>
              <textarea
                rows={3}
                maxLength={3000}
                value={draft.improvementsNote}
                onChange={(e) => setDraft({ ...draft, improvementsNote: e.target.value })}
                placeholder="Tuliskan bagian yang belum ada atau perlu penyelarasan..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                3. Rekomendasi tindak lanjut (Coaching / Mentoring / IHT / KKG-MGMP):
              </label>
              <textarea
                rows={3}
                maxLength={3000}
                value={draft.followUpRecommendation}
                onChange={(e) => setDraft({ ...draft, followUpRecommendation: e.target.value })}
                placeholder="Contoh: Mentoring 15 menit, berbagi praktik baik di MGMP, atau revisi terarah..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Sticky bottom live summary bar */}
        <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3 shadow-lg lg:pl-68">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span className="text-slate-600">
                Terisi: <strong className="text-slate-900">{liveCalc.answeredCount}/21</strong>
              </span>
              <span className="text-slate-600">
                Total Skor: <strong className="text-slate-900">{liveCalc.totalScore}/42</strong>
              </span>
              <span className="text-slate-600">
                Nilai Akhir: <strong className="text-blue-700 text-sm">{liveCalc.finalScore}</strong>
              </span>
              <span className={`px-2 py-0.5 rounded font-bold text-[11px] ${getCategoryBadgeClasses(liveCalc.category)}`}>
                {liveCalc.category}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => handleSave('draft')}
                className="px-3 py-1.5 font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Simpan Draft
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={() => handleSave('selesai')}
                className="px-4 py-1.5 font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
              >
                Simpan Selesai
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // LIST VIEW (Arsip Telaah Modul Ajar / RPP)
  // =========================================================================
  return (
    <div className="space-y-5">
      {/* Header & KPI */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-blue-600 shrink-0" />
              <span>Telaah Modul Ajar / RPP Kurikulum Merdeka</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              21 indikator terintegrasi Pembelajaran Mendalam (Deep Learning) &amp; Keselarasan Konstruktif (Skor 0–2, Maks. 42)
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Telaah Modul Ajar Baru</span>
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60">
            <div className="text-[11px] font-medium text-slate-500">Total Dokumen Ditelaah</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">{stats.total}</div>
          </div>
          <div className="p-3.5 rounded-lg border border-blue-200/80 bg-blue-50/40">
            <div className="text-[11px] font-medium text-blue-800">Rata-rata Nilai Telaah</div>
            <div className="text-2xl font-extrabold text-blue-900 tabular-nums mt-0.5">{stats.avg}</div>
          </div>
          <div className="p-3.5 rounded-lg border border-emerald-200/80 bg-emerald-50/40">
            <div className="text-[11px] font-medium text-emerald-800">Sangat Layak (91–100)</div>
            <div className="text-2xl font-extrabold text-emerald-900 tabular-nums mt-0.5">{stats.excellent}</div>
          </div>
          <div className="p-3.5 rounded-lg border border-amber-200/80 bg-amber-50/40">
            <div className="text-[11px] font-medium text-amber-800">Perlu Revisi (≤ 80)</div>
            <div className="text-2xl font-extrabold text-amber-900 tabular-nums mt-0.5">{stats.needsRevision}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
          <div className="relative sm:col-span-5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari guru, topik materi, mapel, atau sekolah..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Semua Sekolah</option>
              {availableSchools.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Semua Predikat</option>
              <option value="Amat Baik">Amat Baik</option>
              <option value="Baik">Baik</option>
              <option value="Cukup">Cukup</option>
              <option value="Kurang">Kurang</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'selesai' | 'draft')}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="selesai">Selesai</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <AlertCircle className="w-9 h-9 text-slate-300 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">Belum ada dokumen telaah ditemukan</h3>
            <p className="text-xs text-slate-500">
              Klik tombol <strong>Telaah Modul Ajar Baru</strong> untuk mulai menilai dokumen RPP / Modul Ajar guru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Guru &amp; Satuan Pendidikan</th>
                  <th className="py-3 px-4 font-semibold">Mapel / Topik Modul Ajar</th>
                  <th className="py-3 px-4 font-semibold">Tanggal</th>
                  <th className="py-3 px-4 font-semibold text-center">Skor (/42)</th>
                  <th className="py-3 px-4 font-semibold text-center">Nilai Akhir</th>
                  <th className="py-3 px-4 font-semibold">Predikat</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => {
                  const answered = RPP_REVIEW_INDICATORS.filter(
                    (i) => rec.scores[i.id] === 0 || rec.scores[i.id] === 1 || rec.scores[i.id] === 2
                  ).length;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{rec.namaGuru}</div>
                        <div className="text-[11px] text-slate-500 font-mono">NIP: {rec.nipGuru || '-'}</div>
                        <div className="text-[11px] text-blue-700 font-medium mt-0.5">{rec.satuanPendidikan}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-[260px]">
                        <div className="font-semibold text-slate-800">{rec.mapelFaseKelas}</div>
                        <div className="text-[11px] text-slate-500 truncate" title={rec.topikMateri}>
                          {rec.topikMateri}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-600 tabular-nums">
                        {rec.tanggalTelaah}
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        <div className="font-bold text-slate-800">{rec.totalScore} / 42</div>
                        <div className="text-[10px] text-slate-400">{answered}/21 butir</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="text-sm font-extrabold text-blue-700 tabular-nums">{rec.finalScore}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${getCategoryBadgeClasses(rec.category)}`}>
                          {rec.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-semibold ${
                            rec.status === 'selesai'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {rec.status === 'selesai' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Selesai</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3" />
                              <span>Draft</span>
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenPrint(rec)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                            title="Pratinjau & Cetak PDF"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(rec)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-md cursor-pointer"
                            title="Ubah Telaah"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportRppReviewToWord(rec, settings)}
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-md cursor-pointer"
                            title="Unduh Word (.doc)"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                            title="Hapus Dokumen"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
