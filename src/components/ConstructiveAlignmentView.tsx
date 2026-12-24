/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  GitCompareArrows,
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
  FileText,
  ClipboardList,
  MessageSquareText,
  ShieldCheck,
  BarChart3,
  Grid,
  ListChecks,
  UserCheck,
  AlertTriangle
} from 'lucide-react';
import {
  AppSettings,
  CA_DOC_MAX_SCORE,
  CA_OBS_MAX_SCORE,
  CA_VALIDATION_MAX_SCORE,
  CONSTRUCTIVE_ALIGNMENT_TITLE,
  ConstructiveAlignmentRecord,
  DEEP_LEARNING_OBS_ITEMS,
  DOC_ALIGNMENT_CHECKLIST_LABELS,
  DOCUMENT_ALIGNMENT_ITEMS,
  DeepLearningObsScore,
  DocAlignmentScore,
  EXPERT_VALIDATION_ITEMS,
  ExpertValidationConclusion,
  ExpertValidationScore,
  PRINCIPAL_INTERVIEW_ITEMS,
  TEACHER_INTERVIEW_ITEMS,
  TRIANGULATION_BLUEPRINT,
  Teacher,
  calculateConstructiveAlignmentMetrics
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import { exportConstructiveAlignmentToWord } from '../utils/storage';
import { printDocumentElement } from '../utils/documentExport';

interface ConstructiveAlignmentViewProps {
  records: ConstructiveAlignmentRecord[];
  teachers: Teacher[];
  settings: AppSettings;
  onSaveRecord: (record: ConstructiveAlignmentRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type ViewMode = 'list' | 'form' | 'print';
type FormTab = 'kisi' | 'dokumen' | 'observasi' | 'wawancara' | 'validasi' | 'triangulasi';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildEmptyRecord(settings: AppSettings): ConstructiveAlignmentRecord {
  const now = new Date().toISOString();
  return {
    id: `ca-${Date.now()}`,
    teacherId: undefined,
    satuanPendidikan: settings.schoolName || '',
    kodeInforman: '',
    namaGuru: '',
    faseKelasMapel: '',
    tanggalAnalisis: getTodayIso(),
    kelengkapanBerkas: {
      cp: false,
      atp: false,
      modulAjar: false,
      bahanAjar: false,
      asesmen: false
    },
    docScores: {},
    docNotes: {},
    docTotalScore: 0,
    docPercentage: 0,

    obsSekolahKelasFase: '',
    obsKodeGuruMapel: '',
    obsTopikMateri: '',
    obsHariTanggalJam: '',
    obsScores: {},
    obsNotes: {},
    obsTotalScore: 0,
    obsPercentage: 0,

    teacherInterviewAnswers: {},
    principalInterviewAnswers: {},
    interviewSummaryNote: '',

    validationScores: {},
    validationNotes: '',
    validationConclusion: 'Layak digunakan dengan revisi sesuai saran',
    validationCityDate: `${settings.schoolCity || 'Pangkajene'}, ${getTodayIso()}`,
    validatorName: '',
    validatorNipNidn: '',

    triangulationSynthesis: '',
    status: 'draft',
    createdAt: now,
    updatedAt: now
  };
}

function getAlignmentBadge(pct: number): { label: string; cls: string } {
  if (pct >= 85) {
    return { label: 'Sangat Selaras', cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200' };
  }
  if (pct >= 67) {
    return { label: 'Selaras Sebagian', cls: 'bg-blue-50 text-blue-800 border border-blue-200' };
  }
  return { label: 'Perlu Penguatan', cls: 'bg-rose-50 text-rose-800 border border-rose-200' };
}

const TriangulationChart: React.FC<{
  focusMetrics: ReturnType<typeof calculateConstructiveAlignmentMetrics>['focusMetrics'];
  compact?: boolean;
}> = ({ focusMetrics, compact = false }) => {
  const w = 540;
  const h = compact ? 165 : 195;
  const padL = 40;
  const padR = 20;
  const padT = 24;
  const padB = 42;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const groupW = plotW / focusMetrics.length;
  const barW = 34;

  const getY = (val: number) => padT + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-auto block"
      role="img"
      aria-label="Grafik triangulasi keselarasan dokumen dan observasi pembelajaran mendalam"
    >
      {[0, 25, 50, 75, 100].map((tick) => {
        const y = getY(tick);
        return (
          <g key={tick}>
            <line x1={padL} y1={y} x2={w - padR} y2={y} stroke="#e2e8f0" strokeWidth="0.9" />
            <text x={padL - 6} y={y + 3} fontSize="9" fill="#64748b" textAnchor="end">
              {tick}%
            </text>
          </g>
        );
      })}
      <line x1={padL} y1={getY(75)} x2={w - padR} y2={getY(75)} stroke="#059669" strokeWidth="0.9" strokeDasharray="4,3" opacity="0.55" />
      <line x1={padL} y1={padT + plotH} x2={w - padR} y2={padT + plotH} stroke="#94a3b8" strokeWidth="1" />

      {focusMetrics.map((fm, idx) => {
        const cx = padL + groupW * idx + groupW / 2;
        const hasDoc = fm.docPct !== null;
        const hasObs = fm.obsPct !== null;
        const docX = hasDoc && hasObs ? cx - barW - 4 : cx - barW / 2;
        const obsX = hasDoc && hasObs ? cx + 4 : cx - barW / 2;
        const docY = hasDoc ? getY(fm.docPct!) : padT + plotH;
        const docH = hasDoc ? padT + plotH - docY : 0;
        const obsY = hasObs ? getY(fm.obsPct!) : padT + plotH;
        const obsH = hasObs ? padT + plotH - obsY : 0;

        return (
          <g key={fm.no}>
            {hasDoc && (
              <>
                <rect x={docX} y={docY} width={barW} height={Math.max(2, docH)} rx="3" fill="#2563eb" />
                <text x={docX + barW / 2} y={docY - 5} fontSize="9" fontWeight="700" fill="#1e3a8a" textAnchor="middle">
                  {fm.docPct}%
                </text>
              </>
            )}
            {hasObs && (
              <>
                <rect x={obsX} y={obsY} width={barW} height={Math.max(2, obsH)} rx="3" fill="#059669" />
                <text x={obsX + barW / 2} y={obsY - 5} fontSize="9" fontWeight="700" fill="#065f46" textAnchor="middle">
                  {fm.obsPct}%
                </text>
              </>
            )}
            <text x={cx} y={padT + plotH + 14} fontSize="9.2" fontWeight="700" fill="#0f172a" textAnchor="middle">
              Fokus {fm.no}
            </text>
            <text x={cx} y={padT + plotH + 26} fontSize="7.8" fill="#64748b" textAnchor="middle">
              Wawancara: {fm.interviewFilled}/{fm.interviewTotal} terisi
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const ConstructiveAlignmentView: React.FC<ConstructiveAlignmentViewProps> = ({
  records,
  teachers,
  settings,
  onSaveRecord,
  onDeleteRecord,
  showToast
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeTab, setActiveTab] = useState<FormTab>('dokumen');
  const [searchTerm, setSearchTerm] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'selesai' | 'draft'>('all');

  const [draft, setDraft] = useState<ConstructiveAlignmentRecord>(() => buildEmptyRecord(settings));
  const [activePrintId, setActivePrintId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const availableSchools = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => r.satuanPendidikan && set.add(r.satuanPendidikan));
    teachers.forEach((t) => t.satuanPendidikan && set.add(t.satuanPendidikan));
    return Array.from(set).sort();
  }, [records, teachers]);

  const filteredRecords = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return [...records]
      .sort((a, b) => (b.tanggalAnalisis || '').localeCompare(a.tanggalAnalisis || ''))
      .filter((r) => {
        const matchSearch =
          !q ||
          r.namaGuru.toLowerCase().includes(q) ||
          r.satuanPendidikan.toLowerCase().includes(q) ||
          r.faseKelasMapel.toLowerCase().includes(q) ||
          (r.kodeInforman || '').toLowerCase().includes(q) ||
          (r.obsTopikMateri || '').toLowerCase().includes(q);
        const matchSchool = schoolFilter === 'all' || r.satuanPendidikan === schoolFilter;
        const matchStatus = statusFilter === 'all' || r.status === statusFilter;
        return matchSearch && matchSchool && matchStatus;
      });
  }, [records, searchTerm, schoolFilter, statusFilter]);

  const listStats = useMemo(() => {
    const total = records.length;
    const avgDoc =
      total > 0
        ? Math.round((records.reduce((a, r) => a + (r.docPercentage || 0), 0) / total) * 10) / 10
        : 0;
    const avgObs =
      total > 0
        ? Math.round((records.reduce((a, r) => a + (r.obsPercentage || 0), 0) / total) * 10) / 10
        : 0;
    const avgGap = Math.round((avgDoc - avgObs) * 10) / 10;
    return { total, avgDoc, avgObs, avgGap };
  }, [records]);

  const liveMetrics = useMemo(
    () => calculateConstructiveAlignmentMetrics(draft),
    [draft]
  );

  const activePrintRecord = useMemo(
    () => records.find((r) => r.id === activePrintId) || null,
    [records, activePrintId]
  );

  const handleStartNew = () => {
    setDraft(buildEmptyRecord(settings));
    setActiveTab('dokumen');
    setViewMode('form');
  };

  const handleEdit = (rec: ConstructiveAlignmentRecord) => {
    setDraft({
      ...rec,
      kelengkapanBerkas: { ...rec.kelengkapanBerkas },
      docScores: { ...rec.docScores },
      docNotes: { ...rec.docNotes },
      obsScores: { ...rec.obsScores },
      obsNotes: { ...rec.obsNotes },
      teacherInterviewAnswers: { ...rec.teacherInterviewAnswers },
      principalInterviewAnswers: { ...rec.principalInterviewAnswers },
      validationScores: { ...rec.validationScores }
    });
    setActiveTab('dokumen');
    setViewMode('form');
  };

  const handleOpenPrint = (rec: ConstructiveAlignmentRecord) => {
    setActivePrintId(rec.id);
    setViewMode('print');
  };

  const handleSelectTeacher = (teacherId: string) => {
    const t = teachers.find((item) => item.id === teacherId);
    if (!t) {
      setDraft((prev) => ({ ...prev, teacherId: undefined }));
      return;
    }
    setDraft((prev) => ({
      ...prev,
      teacherId: t.id,
      satuanPendidikan: t.satuanPendidikan || prev.satuanPendidikan,
      namaGuru: t.nama,
      faseKelasMapel: [t.kelas, t.mapel].filter(Boolean).join(' / '),
      obsSekolahKelasFase: [t.satuanPendidikan, t.kelas].filter(Boolean).join(' / '),
      obsKodeGuruMapel: `${prev.kodeInforman || t.nama} / ${t.mapel || ''}`
    }));
  };

  const handleAutoBuildSynthesis = () => {
    const strongDoc = DOCUMENT_ALIGNMENT_ITEMS.filter((i) => draft.docScores[i.code] === 3).map((i) => i.code);
    const weakDoc = DOCUMENT_ALIGNMENT_ITEMS.filter((i) => draft.docScores[i.code] === 1 || draft.docScores[i.code] === 2).map((i) => `${i.code} (${i.title})`);
    const strongObs = DEEP_LEARNING_OBS_ITEMS.filter((i) => draft.obsScores[i.code] === 2).map((i) => i.code);
    const weakObs = DEEP_LEARNING_OBS_ITEMS.filter((i) => draft.obsScores[i.code] === 0 || draft.obsScores[i.code] === 1).map((i) => `${i.code} (${i.dimension})`);

    const gapText =
      Math.abs(liveMetrics.gapDocVsObs) <= 10
        ? 'konsisten antara perencanaan dokumen dan praktik pembelajaran di kelas'
        : liveMetrics.gapDocVsObs > 10
        ? `terdapat kesenjangan perencanaan–praktik (+${liveMetrics.gapDocVsObs} poin lebih tinggi di dokumen daripada pelaksanaan kelas)`
        : `praktik kelas lebih menonjol dibanding dokumentasi tertulis (${liveMetrics.gapDocVsObs} poin)`;

    const synthesis =
      `Hasil triangulasi menunjukkan keselarasan dokumen ${liveMetrics.docPercentage}% (${liveMetrics.docTotal}/${CA_DOC_MAX_SCORE}) dan observasi pembelajaran mendalam ${liveMetrics.obsPercentage}% (${liveMetrics.obsTotal}/${CA_OBS_MAX_SCORE}), sehingga ${gapText}. ` +
      `Bukti wawancara terkumpul dari ${liveMetrics.teacherInterviewAnswered}/5 butir guru dan ${liveMetrics.principalInterviewAnswered}/3 butir kepala sekolah. ` +
      (strongDoc.length || strongObs.length
        ? `Titik kuat terkonfirmasi pada ${[...strongDoc, ...strongObs].join(', ')}. `
        : '') +
      (weakDoc.length || weakObs.length
        ? `Prioritas penguatan & tindak lanjut mencakup: ${[...weakDoc.slice(0, 3), ...weakObs.slice(0, 3)].join(', ')}.`
        : 'Seluruh aspek telah menunjukkan keselarasan konstruktif yang sangat kuat.');

    setDraft((prev) => ({ ...prev, triangulationSynthesis: synthesis }));
    showToast('Sintesis Disusun', 'Ringkasan triangulasi otomatis dibuat dari skor dokumen, observasi, dan wawancara.', 'success');
  };

  const handleSave = async (targetStatus: 'draft' | 'selesai') => {
    const cleanSchool = draft.satuanPendidikan.trim().slice(0, 200);
    const cleanGuru = draft.namaGuru.trim().slice(0, 150);
    const cleanMapel = draft.faseKelasMapel.trim().slice(0, 180);

    if (!cleanSchool || !cleanGuru || !cleanMapel) {
      showToast(
        'Identitas Belum Lengkap',
        'Mohon lengkapi Satuan Pendidikan, Nama Guru, dan Fase/Kelas/Mapel di tab Dokumen (L2).',
        'warning'
      );
      setActiveTab('dokumen');
      return;
    }

    setIsSaving(true);
    try {
      const normalizedDoc: Record<string, DocAlignmentScore> = {};
      DOCUMENT_ALIGNMENT_ITEMS.forEach((i) => {
        const v = draft.docScores[i.code];
        if (v === 1 || v === 2 || v === 3) normalizedDoc[i.code] = v;
      });
      const normalizedObs: Record<string, DeepLearningObsScore> = {};
      DEEP_LEARNING_OBS_ITEMS.forEach((i) => {
        const v = draft.obsScores[i.code];
        if (v === 0 || v === 1 || v === 2) normalizedObs[i.code] = v;
      });
      const normalizedVal: Record<number, ExpertValidationScore> = {};
      EXPERT_VALIDATION_ITEMS.forEach((i) => {
        const v = draft.validationScores[i.id];
        if (v === 1 || v === 2 || v === 3 || v === 4) normalizedVal[i.id] = v;
      });

      const finalRecord: ConstructiveAlignmentRecord = {
        ...draft,
        satuanPendidikan: cleanSchool,
        kodeInforman: draft.kodeInforman.trim().slice(0, 120),
        namaGuru: cleanGuru,
        faseKelasMapel: cleanMapel,
        tanggalAnalisis: (draft.tanggalAnalisis || getTodayIso()).slice(0, 40),
        docScores: normalizedDoc,
        docTotalScore: liveMetrics.docTotal,
        docPercentage: liveMetrics.docPercentage,
        obsScores: normalizedObs,
        obsTotalScore: liveMetrics.obsTotal,
        obsPercentage: liveMetrics.obsPercentage,
        validationScores: normalizedVal,
        triangulationSynthesis: draft.triangulationSynthesis.slice(0, 5000),
        status: targetStatus,
        updatedAt: new Date().toISOString()
      };

      await onSaveRecord(finalRecord);
      showToast(
        targetStatus === 'selesai' ? 'Berkas Triangulasi Tersimpan' : 'Draft Tersimpan',
        `Dokumen Constructive Alignment ${cleanGuru} berhasil disimpan & disinkronkan.`,
        'success'
      );
      setActivePrintId(finalRecord.id);
      setViewMode(targetStatus === 'selesai' ? 'print' : 'list');
    } finally {
      setIsSaving(false);
    }
  };

  // =========================================================================
  // PRINT VIEW (A4 Resmi — Lengkap 5 Lampiran)
  // =========================================================================
  if (viewMode === 'print' && activePrintRecord) {
    const rec = activePrintRecord;
    const metrics = calculateConstructiveAlignmentMetrics(rec);
    const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
    const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

    return (
      <div className="space-y-5 max-w-5xl mx-auto pb-16">
        <div className="no-print bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Triangulasi</span>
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
              onClick={() => exportConstructiveAlignmentToWord(rec, settings)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh Word (.doc)</span>
            </button>
            <button
              type="button"
              onClick={() =>
                printDocumentElement(
                  'printable-constructive-alignment-doc',
                  `TRIANGULASI_CP_TP_ATP_${rec.namaGuru || 'GURU'}`
                )
              }
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Semua 5 Lampiran / PDF</span>
            </button>
          </div>
        </div>

        <div
          id="printable-constructive-alignment-doc"
          className="print-page bg-white p-6 sm:p-10 border border-slate-300 rounded-lg shadow-xs text-slate-900 text-[10.5px] leading-snug space-y-6"
        >
          {/* Kop Resmi */}
          <div className="border-b-4 border-double border-slate-900 pb-3">
            <table className="w-full border-collapse">
              <tbody>
                <tr>
                  <td className="w-16 align-middle p-0">
                    <img src={logoLeft} alt="Logo Daerah" className="w-14 h-14 object-contain mx-auto" />
                  </td>
                  <td className="align-middle text-center px-2">
                    <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-800">
                      {settings.governmentAgency || `PEMERINTAH KABUPATEN ${(settings.schoolCity || 'SIDENRENG RAPPANG').toUpperCase()}`}
                    </div>
                    <div className="text-xs font-black uppercase tracking-wider text-slate-950">
                      DINAS PENDIDIKAN DAN KEBUDAYAAN
                    </div>
                    <div className="text-xs font-extrabold uppercase text-slate-900 mt-0.5">
                      {(rec.satuanPendidikan || settings.schoolName || '').toUpperCase()}
                    </div>
                  </td>
                  <td className="w-16 align-middle p-0">
                    <img src={logoRight} alt="Logo Tut Wuri" className="w-14 h-14 object-contain mx-auto" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-center">
            <h2 className="text-sm font-extrabold uppercase tracking-wide underline text-slate-950">
              LAMPIRAN INSTRUMEN PENELITIAN &amp; TRIANGULASI DATA (LENGKAP)
            </h2>
            <p className="text-[10.5px] italic text-slate-700 mt-1 max-w-3xl mx-auto">
              {CONSTRUCTIVE_ALIGNMENT_TITLE}
            </p>
          </div>

          {/* LAMPIRAN 1 */}
          <div className="print-avoid-break">
            <h3 className="text-[11px] font-bold uppercase bg-slate-100 border border-slate-400 px-2.5 py-1 mb-1.5">
              LAMPIRAN 1: KISI-KISI INDUK TRIANGULASI INSTRUMEN PENELITIAN
            </h3>
            <table className="w-full border-collapse border border-slate-400 text-[9.5px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="border border-slate-400 p-1.5 w-8 text-center">No</th>
                  <th className="border border-slate-400 p-1.5 w-44 text-left">Rumusan Masalah / Fokus Kajian</th>
                  <th className="border border-slate-400 p-1.5 w-36 text-left">Aspek yang Diukur</th>
                  <th className="border border-slate-400 p-1.5 text-left">Indikator Operasional</th>
                  <th className="border border-slate-400 p-1.5 w-44 text-left">Kode Instrumen &amp; Teknik</th>
                </tr>
              </thead>
              <tbody>
                {TRIANGULATION_BLUEPRINT.map((f) => (
                  <tr key={f.no}>
                    <td className="border border-slate-400 p-1.5 text-center font-bold align-top">{f.no}</td>
                    <td className="border border-slate-400 p-1.5 font-semibold align-top">{f.focusTitle}</td>
                    <td className="border border-slate-400 p-1.5 align-top">{f.aspect}</td>
                    <td className="border border-slate-400 p-1.5 align-top">
                      <ol className="list-decimal list-inside space-y-0.5">
                        {f.operationalIndicators.map((ind, idx) => (
                          <li key={idx}>{ind}</li>
                        ))}
                      </ol>
                    </td>
                    <td className="border border-slate-400 p-1.5 align-top text-[9px]">{f.codeSummary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* LAMPIRAN 2 */}
          <div className="print-page-break">
            <h3 className="text-[11px] font-bold uppercase bg-slate-100 border border-slate-400 px-2.5 py-1 mb-1.5">
              LAMPIRAN 2: INSTRUMEN ANALISIS DOKUMEN (CONSTRUCTIVE ALIGNMENT MATRIX)
            </h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] mb-2">
              <div>• Satuan Pendidikan: <strong>{rec.satuanPendidikan}</strong></div>
              <div>• Kode Informan / Guru: <strong>{rec.kodeInforman || '-'}</strong> ({rec.namaGuru})</div>
              <div>• Fase / Kelas / Mapel: <strong>{rec.faseKelasMapel}</strong></div>
              <div>• Tanggal Analisis: <strong>{rec.tanggalAnalisis}</strong></div>
              <div className="col-span-2 pt-0.5">
                • Kelengkapan Berkas:{' '}
                {(Object.keys(DOC_ALIGNMENT_CHECKLIST_LABELS) as Array<keyof typeof DOC_ALIGNMENT_CHECKLIST_LABELS>).map((k) => (
                  <span key={k} className="mr-3">
                    [{rec.kelengkapanBerkas[k] ? '✓' : ' '}] {DOC_ALIGNMENT_CHECKLIST_LABELS[k]}
                  </span>
                ))}
              </div>
            </div>
            <p className="text-[9px] text-slate-700 mb-1.5">
              <strong>Rubrik:</strong> 3 = Sangat Selaras (Fully Aligned) · 2 = Selaras Sebagian (Partially Aligned) · 1 = Tidak Selaras (Misaligned)
            </p>
            <table className="w-full border-collapse border border-slate-400 text-[9.3px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="border border-slate-400 p-1.5 w-11 text-center">Kode</th>
                  <th className="border border-slate-400 p-1.5 text-left">Aspek &amp; Indikator Penilaian</th>
                  <th className="border border-slate-400 p-1.5 w-52 text-left">Deskripsi Kriteria Skor 1–3</th>
                  <th className="border border-slate-400 p-1.5 w-14 text-center">Skor</th>
                  <th className="border border-slate-400 p-1.5 w-48 text-left">Bukti Dokumen &amp; Catatan</th>
                </tr>
              </thead>
              <tbody>
                {DOCUMENT_ALIGNMENT_ITEMS.map((item) => (
                  <tr key={item.code}>
                    <td className="border border-slate-400 p-1.5 text-center font-bold align-top">{item.code}</td>
                    <td className="border border-slate-400 p-1.5 align-top">
                      <span className="font-semibold">{item.title}:</span> {item.indicator}
                    </td>
                    <td className="border border-slate-400 p-1.5 align-top text-[8.5px] leading-tight space-y-0.5">
                      <div><strong>3:</strong> {item.criteria3}</div>
                      <div><strong>2:</strong> {item.criteria2}</div>
                      <div><strong>1:</strong> {item.criteria1}</div>
                    </td>
                    <td className="border border-slate-400 p-1.5 text-center font-extrabold text-xs align-middle tabular-nums">
                      {rec.docScores[item.code] ?? '-'}
                    </td>
                    <td className="border border-slate-400 p-1.5 align-top text-[9px] whitespace-pre-wrap">
                      {rec.docNotes[item.code] || ''}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-100 font-bold">
                  <td colSpan={3} className="border border-slate-400 p-1.5 text-right">
                    TOTAL SKOR PEROLEHAN (Maksimal = {CA_DOC_MAX_SCORE})
                  </td>
                  <td className="border border-slate-400 p-1.5 text-center tabular-nums">
                    {metrics.docTotal} / {CA_DOC_MAX_SCORE}
                  </td>
                  <td className="border border-slate-400 p-1.5 tabular-nums">
                    Persentase: {metrics.docPercentage}%
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* LAMPIRAN 3 */}
          <div className="print-page-break space-y-3">
            <div>
              <h3 className="text-[11px] font-bold uppercase bg-slate-100 border border-slate-400 px-2.5 py-1 mb-1.5">
                LAMPIRAN 3: LEMBAR OBSERVASI PEMBELAJARAN MENDALAM (DEEP LEARNING)
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[10px] mb-2">
                <div>• Sekolah / Kelas / Fase: <strong>{rec.obsSekolahKelasFase || rec.satuanPendidikan}</strong></div>
                <div>• Kode Guru / Mapel: <strong>{rec.obsKodeGuruMapel || rec.kodeInforman || '-'}</strong></div>
                <div>• Topik / Materi Esensial: <strong>{rec.obsTopikMateri || '-'}</strong></div>
                <div>• Hari, Tanggal &amp; Jam Ke-: <strong>{rec.obsHariTanggalJam || '-'}</strong></div>
              </div>
              <p className="text-[9px] text-slate-700 mb-1.5">
                <strong>Rubrik:</strong> 2 = Ya / Terlaksana Konsisten · 1 = Sebagian / Transisi · 0 = Tidak Teramati
              </p>
              <table className="w-full border-collapse border border-slate-400 text-[9.5px]">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="border border-slate-400 p-1.5 w-11 text-center">Kode</th>
                    <th className="border border-slate-400 p-1.5 w-40 text-left">Dimensi Pembelajaran Mendalam</th>
                    <th className="border border-slate-400 p-1.5 text-left">Indikator yang Diamati di Kelas</th>
                    <th className="border border-slate-400 p-1.5 w-14 text-center">Skor</th>
                    <th className="border border-slate-400 p-1.5 w-52 text-left">Catatan Fakta Lapangan</th>
                  </tr>
                </thead>
                <tbody>
                  {DEEP_LEARNING_OBS_ITEMS.map((item) => (
                    <tr key={item.code}>
                      <td className="border border-slate-400 p-1.5 text-center font-bold align-top">{item.code}</td>
                      <td className="border border-slate-400 p-1.5 font-semibold align-top">{item.dimension}</td>
                      <td className="border border-slate-400 p-1.5 align-top">{item.indicator}</td>
                      <td className="border border-slate-400 p-1.5 text-center font-extrabold text-xs align-middle tabular-nums">
                        {rec.obsScores[item.code] ?? '-'}
                      </td>
                      <td className="border border-slate-400 p-1.5 align-top text-[9px] whitespace-pre-wrap">
                        {rec.obsNotes[item.code] || ''}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-100 font-bold">
                    <td colSpan={3} className="border border-slate-400 p-1.5 text-right">
                      TOTAL SKOR OBSERVASI (Maksimal = {CA_OBS_MAX_SCORE})
                    </td>
                    <td className="border border-slate-400 p-1.5 text-center tabular-nums">
                      {metrics.obsTotal} / {CA_OBS_MAX_SCORE}
                    </td>
                    <td className="border border-slate-400 p-1.5 tabular-nums">
                      Persentase: {metrics.obsPercentage}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Grafik & Sintesis Triangulasi */}
            <div className="border border-slate-400 rounded p-3 bg-slate-50/40 print-avoid-break">
              <div className="text-[10.5px] font-bold uppercase text-slate-900 mb-1">
                Visualisasi Triangulasi: Perencanaan Dokumen vs Praktik Observasi
              </div>
              <div className="max-w-lg mx-auto">
                <TriangulationChart focusMetrics={metrics.focusMetrics} compact={true} />
              </div>
              <div className="flex items-center justify-center gap-4 text-[9px] font-semibold text-slate-700 mb-2">
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-blue-600" /> Dokumen (L2)</span>
                <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Observasi Kelas (L3)</span>
              </div>
              <div className="border-t border-slate-300 pt-2 text-[10px]">
                <strong>Sintesis Triangulasi Data:</strong>{' '}
                <span className="whitespace-pre-wrap">{rec.triangulationSynthesis || '-'}</span>
              </div>
            </div>
          </div>

          {/* LAMPIRAN 4 */}
          <div className="print-page-break space-y-3">
            <h3 className="text-[11px] font-bold uppercase bg-slate-100 border border-slate-400 px-2.5 py-1">
              LAMPIRAN 4: PEDOMAN WAWANCARA MENDALAM (SEMI-STRUCTURED INTERVIEW)
            </h3>
            <div className="space-y-2">
              <div className="font-bold text-[10.5px] text-slate-900">A. Pedoman Wawancara Guru Kelas (Informan Utama)</div>
              {TEACHER_INTERVIEW_ITEMS.map((q, idx) => (
                <div key={q.code} className="border border-slate-300 rounded p-2 print-avoid-break">
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. [{q.code}] {q.topic}{q.note ? <span className="italic font-normal text-slate-600"> ({q.note})</span> : ''}:
                  </div>
                  <div className="italic text-slate-700 text-[9.5px] mt-0.5">&ldquo;{q.question}&rdquo;</div>
                  <div className="mt-1 pt-1 border-t border-slate-200 text-slate-800 whitespace-pre-wrap text-[9.5px]">
                    {rec.teacherInterviewAnswers[q.code] || '-'}
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 pt-2">
              <div className="font-bold text-[10.5px] text-slate-900">B. Pedoman Wawancara Kepala Sekolah (Triangulasi Sumber)</div>
              {PRINCIPAL_INTERVIEW_ITEMS.map((q, idx) => (
                <div key={q.code} className="border border-slate-300 rounded p-2 print-avoid-break">
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. [{q.code}] {q.topic}:
                  </div>
                  <div className="italic text-slate-700 text-[9.5px] mt-0.5">&ldquo;{q.question}&rdquo;</div>
                  <div className="mt-1 pt-1 border-t border-slate-200 text-slate-800 whitespace-pre-wrap text-[9.5px]">
                    {rec.principalInterviewAnswers[q.code] || '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* LAMPIRAN 5 */}
          <div className="print-page-break print-avoid-break space-y-3">
            <h3 className="text-[11px] font-bold uppercase bg-slate-100 border border-slate-400 px-2.5 py-1">
              LAMPIRAN 5: LEMBAR VALIDASI AHLI (EXPERT JUDGMENT)
            </h3>
            <p className="text-[9.5px] text-slate-700">
              Petunjuk Pengisian: Berilah tanda centang (<strong>✓</strong>) dengan kriteria: 1 = Tidak Layak · 2 = Kurang Layak · 3 = Layak dengan Revisi · 4 = Sangat Layak.
            </p>
            <table className="w-full border-collapse border border-slate-400 text-[9.5px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="border border-slate-400 p-1.5 w-8 text-center">No</th>
                  <th className="border border-slate-400 p-1.5 w-44 text-left">Aspek yang Divalidasi</th>
                  <th className="border border-slate-400 p-1.5 text-left">Indikator Kelayakan Instrumen</th>
                  {[1, 2, 3, 4].map((v) => (
                    <th key={v} className="border border-slate-400 p-1.5 w-8 text-center">{v}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EXPERT_VALIDATION_ITEMS.map((item) => {
                  const sc = rec.validationScores[item.id];
                  return (
                    <tr key={item.id}>
                      <td className="border border-slate-400 p-1.5 text-center font-bold">{item.id}</td>
                      <td className="border border-slate-400 p-1.5 font-semibold">{item.aspect}</td>
                      <td className="border border-slate-400 p-1.5">{item.indicator}</td>
                      {[1, 2, 3, 4].map((v) => (
                        <td key={v} className="border border-slate-400 p-1.5 text-center font-bold text-xs">
                          {sc === v ? '✓' : ''}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <div className="border border-slate-300 rounded p-2.5 text-[10px]">
              <div className="font-bold">Catatan &amp; Saran Perbaikan Validator:</div>
              <p className="whitespace-pre-wrap mt-0.5 text-slate-700">{rec.validationNotes || '-'}</p>
            </div>
            <div className="text-[10px] space-y-0.5">
              <div className="font-bold">Kesimpulan Kelayakan:</div>
              {(['Layak digunakan tanpa revisi', 'Layak digunakan dengan revisi sesuai saran', 'Tidak layak digunakan'] as ExpertValidationConclusion[]).map((opt) => (
                <div key={opt}>
                  [{rec.validationConclusion === opt ? '✓' : ' '}] {opt}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-8 pt-6 text-center text-[10.5px]">
              <div />
              <div className="flex flex-col justify-between h-28">
                <div>
                  <div>{rec.validationCityDate || '........................, 2026'}</div>
                  <div className="font-semibold">Validator Ahli,</div>
                </div>
                <div>
                  <div className="font-bold underline">{rec.validatorName || '(............................................................)'}</div>
                  <div className="font-mono text-[10px]">NIP/NIDN. {rec.validatorNipNidn || '-'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // FORM VIEW (6-Tab Complete 5-Lamp Instrument)
  // =========================================================================
  if (viewMode === 'form') {
    const tabs: Array<{ id: FormTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }> = [
      { id: 'kisi', label: 'Kisi-Kisi (L1)', icon: Grid },
      { id: 'dokumen', label: 'Dokumen (L2)', icon: FileText, badge: `${liveMetrics.docPercentage}%` },
      { id: 'observasi', label: 'Observasi (L3)', icon: ClipboardList, badge: `${liveMetrics.obsPercentage}%` },
      { id: 'wawancara', label: 'Wawancara (L4)', icon: MessageSquareText, badge: `${liveMetrics.teacherInterviewAnswered + liveMetrics.principalInterviewAnswered}/8` },
      { id: 'validasi', label: 'Validasi Ahli (L5)', icon: ShieldCheck, badge: `${liveMetrics.valAnswered}/4` },
      { id: 'triangulasi', label: 'Triangulasi', icon: BarChart3 }
    ];

    return (
      <div className="space-y-4 max-w-6xl mx-auto pb-24">
        {/* Top Action Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Triangulasi Data &amp; Constructive Alignment (CP–TP–ATP–Materi Esensial)
              </h2>
              <p className="text-xs text-slate-500">
                5 Lampiran lengkap: Kisi-kisi, Matriks Dokumen (D.1–D.8), Observasi PM (O.1–O.6), Wawancara, &amp; Validasi Ahli
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('draft')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan Draft</span>
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSave('selesai')}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Selesai &amp; Cetak</span>
            </button>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="bg-white p-1.5 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB 1: LAMPIRAN 1 — KISI-KISI INDUK */}
        {activeTab === 'kisi' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="p-4 sm:p-5 bg-slate-50 border-b border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                Lampiran 1: Kisi-Kisi Induk Triangulasi Instrumen Penelitian
              </h3>
              <p className="text-xs text-slate-600 mt-1 italic">{CONSTRUCTIVE_ALIGNMENT_TITLE}</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[760px]">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="py-2.5 px-3 w-10 text-center">No</th>
                    <th className="py-2.5 px-3 w-52">Rumusan Masalah / Fokus Kajian</th>
                    <th className="py-2.5 px-3 w-44">Aspek yang Diukur</th>
                    <th className="py-2.5 px-3">Indikator Operasional</th>
                    <th className="py-2.5 px-3 w-60">Kode Instrumen &amp; Status Triangulasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TRIANGULATION_BLUEPRINT.map((f) => {
                    const fm = liveMetrics.focusMetrics.find((m) => m.no === f.no)!;
                    return (
                      <tr key={f.no} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 text-center font-bold text-slate-600 align-top">{f.no}</td>
                        <td className="py-3 px-3 font-bold text-slate-900 align-top">{f.focusTitle}</td>
                        <td className="py-3 px-3 text-slate-700 align-top">{f.aspect}</td>
                        <td className="py-3 px-3 text-slate-700 align-top">
                          <ol className="list-decimal list-inside space-y-0.5">
                            {f.operationalIndicators.map((ind, idx) => (
                              <li key={idx}>{ind}</li>
                            ))}
                          </ol>
                        </td>
                        <td className="py-3 px-3 align-top space-y-1.5">
                          <div className="text-[11px] text-slate-600">{f.codeSummary}</div>
                          <div className="flex flex-wrap gap-1.5 text-[10px] font-bold tabular-nums">
                            {fm.docPct !== null && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                                Dok: {fm.docPct}%
                              </span>
                            )}
                            {fm.obsPct !== null && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                Obs: {fm.obsPct}%
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                              Waw: {fm.interviewFilled}/{fm.interviewTotal}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: LAMPIRAN 2 — ANALISIS DOKUMEN (D.1–D.8) */}
        {activeTab === 'dokumen' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Lampiran 2A: Identitas Dokumen &amp; Kelengkapan Berkas
                </h3>
                {teachers.length > 0 && (
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                    <select
                      value={draft.teacherId || ''}
                      onChange={(e) => handleSelectTeacher(e.target.value)}
                      className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white cursor-pointer"
                    >
                      <option value="">Isi cepat dari Data Guru...</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.nama} — {t.satuanPendidikan}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
              <div className="p-5 space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan *</label>
                    <input
                      type="text"
                      maxLength={200}
                      value={draft.satuanPendidikan}
                      onChange={(e) => setDraft({ ...draft, satuanPendidikan: e.target.value })}
                      placeholder="Contoh: UPT SDN 1 Pangkajene"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Tanggal Analisis Dokumen *</label>
                    <input
                      type="date"
                      value={draft.tanggalAnalisis}
                      onChange={(e) => setDraft({ ...draft, tanggalAnalisis: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Nama Guru Kelas *</label>
                    <input
                      type="text"
                      maxLength={150}
                      value={draft.namaGuru}
                      onChange={(e) => setDraft({ ...draft, namaGuru: e.target.value })}
                      placeholder="Nama lengkap guru"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Kode Informan / Guru Kelas</label>
                    <input
                      type="text"
                      maxLength={120}
                      value={draft.kodeInforman}
                      onChange={(e) => setDraft({ ...draft, kodeInforman: e.target.value })}
                      placeholder="Contoh: G-01 / Guru Kelas V"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Fase / Kelas / Mata Pelajaran *</label>
                    <input
                      type="text"
                      maxLength={180}
                      value={draft.faseKelasMapel}
                      onChange={(e) => setDraft({ ...draft, faseKelasMapel: e.target.value })}
                      placeholder="Contoh: Fase C / Kelas V / IPAS"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="font-semibold text-slate-700 mb-1.5">Kelengkapan Berkas:</div>
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(DOC_ALIGNMENT_CHECKLIST_LABELS) as Array<keyof typeof DOC_ALIGNMENT_CHECKLIST_LABELS>).map((key) => {
                      const checked = draft.kelengkapanBerkas[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              kelengkapanBerkas: { ...prev.kelengkapanBerkas, [key]: !checked }
                            }))
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium transition-colors cursor-pointer ${
                            checked
                              ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border ${
                              checked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[3]" />}
                          </span>
                          <span>{DOC_ALIGNMENT_CHECKLIST_LABELS[key]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Rubric */}
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-xs grid grid-cols-1 md:grid-cols-3 gap-2">
              <div className="bg-white rounded-lg border border-emerald-200/80 p-2.5">
                <div className="font-bold text-emerald-800">Skor 3 — Sangat Selaras (Fully Aligned)</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Akurat, operasional, kontekstual, &amp; konsisten mendukung pemahaman mendalam.</p>
              </div>
              <div className="bg-white rounded-lg border border-amber-200/80 p-2.5">
                <div className="font-bold text-amber-800">Skor 2 — Selaras Sebagian (Partially Aligned)</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Merujuk CP namun masih umum, padat materi, atau belum adaptif kondisi siswa.</p>
              </div>
              <div className="bg-white rounded-lg border border-rose-200/80 p-2.5">
                <div className="font-bold text-rose-800">Skor 1 — Tidak Selaras (Misaligned)</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Menyimpang dari CP, salinan mentah tanpa adaptasi, atau terputus antarbagian.</p>
              </div>
            </div>

            {/* Matrix D.1–D.8 */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Lampiran 2C: Lembar Penilaian Keselarasan Dokumen (D.1 – D.8)
                </h3>
                <span className="text-xs font-bold text-blue-700 tabular-nums">
                  {liveMetrics.docTotal} / {CA_DOC_MAX_SCORE} ({liveMetrics.docPercentage}%)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[780px]">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-2.5 px-3 w-14 text-center">Kode</th>
                      <th className="py-2.5 px-3">Aspek &amp; Indikator Penilaian</th>
                      <th className="py-2.5 px-3 w-56">Deskripsi Kriteria Skor 1–3</th>
                      <th className="py-2.5 px-2 w-36 text-center">Skor (1–3)</th>
                      <th className="py-2.5 px-3 w-64">Bukti Dokumen &amp; Catatan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {DOCUMENT_ALIGNMENT_ITEMS.map((item) => {
                      const current = draft.docScores[item.code];
                      return (
                        <tr key={item.code} className="hover:bg-slate-50/60">
                          <td className="py-3 px-3 text-center font-extrabold text-blue-800 align-top">{item.code}</td>
                          <td className="py-3 px-3 align-top">
                            <div className="font-bold text-slate-900">{item.title}</div>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{item.indicator}</p>
                          </td>
                          <td className="py-3 px-3 align-top text-[10.5px] text-slate-600 space-y-0.5">
                            <div><strong className="text-emerald-700">3:</strong> {item.criteria3}</div>
                            <div><strong className="text-amber-700">2:</strong> {item.criteria2}</div>
                            <div><strong className="text-rose-700">1:</strong> {item.criteria1}</div>
                          </td>
                          <td className="py-3 px-2 align-top">
                            <div className="flex items-center justify-center gap-1.5">
                              {([1, 2, 3] as DocAlignmentScore[]).map((v) => {
                                const active = current === v;
                                const activeCls =
                                  v === 3
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : v === 2
                                    ? 'bg-amber-500 border-amber-500 text-white'
                                    : 'bg-rose-600 border-rose-600 text-white';
                                return (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() =>
                                      setDraft((prev) => ({
                                        ...prev,
                                        docScores: { ...prev.docScores, [item.code]: v }
                                      }))
                                    }
                                    className={`w-9 h-9 rounded-lg border-2 font-bold cursor-pointer transition-colors ${
                                      active ? activeCls : 'bg-white border-slate-300 text-slate-500 hover:border-slate-500'
                                    }`}
                                  >
                                    {v}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 align-top">
                            <textarea
                              rows={3}
                              value={draft.docNotes[item.code] || ''}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  docNotes: { ...prev.docNotes, [item.code]: e.target.value.slice(0, 600) }
                                }))
                              }
                              placeholder="Bukti halaman / catatan peneliti..."
                              className="w-full px-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LAMPIRAN 3 — OBSERVASI PEMBELAJARAN MENDALAM (O.1–O.6) */}
        {activeTab === 'observasi' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Sekolah / Kelas / Fase</label>
                <input
                  type="text"
                  value={draft.obsSekolahKelasFase}
                  onChange={(e) => setDraft({ ...draft, obsSekolahKelasFase: e.target.value })}
                  placeholder={draft.satuanPendidikan || 'Contoh: UPT SDN 1 Pangkajene / Kelas V / Fase C'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Kode Guru / Mata Pelajaran</label>
                <input
                  type="text"
                  value={draft.obsKodeGuruMapel}
                  onChange={(e) => setDraft({ ...draft, obsKodeGuruMapel: e.target.value })}
                  placeholder={draft.kodeInforman || 'Contoh: G-01 / IPAS'}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Topik / Materi Esensial</label>
                <input
                  type="text"
                  value={draft.obsTopikMateri}
                  onChange={(e) => setDraft({ ...draft, obsTopikMateri: e.target.value })}
                  placeholder="Contoh: Harmoni dalam Ekosistem Sawah"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Hari, Tanggal &amp; Jam Ke-</label>
                <input
                  type="text"
                  value={draft.obsHariTanggalJam}
                  onChange={(e) => setDraft({ ...draft, obsHariTanggalJam: e.target.value })}
                  placeholder="Contoh: Rabu, 18 November 2026 · Jam ke-2–3"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 text-xs grid grid-cols-1 md:grid-cols-3 gap-2">
              <div className="bg-white rounded-lg border border-emerald-200/80 p-2.5">
                <div className="font-bold text-emerald-800">Skor 2 — Ya / Terlaksana Konsisten</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Jelas, terstruktur, melibatkan siswa aktif membangun makna.</p>
              </div>
              <div className="bg-white rounded-lg border border-amber-200/80 p-2.5">
                <div className="font-bold text-amber-800">Skor 1 — Sebagian / Transisi</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Muncul sesekali namun masih didominasi ceramah/tugas rutin.</p>
              </div>
              <div className="bg-white rounded-lg border border-rose-200/80 p-2.5">
                <div className="font-bold text-rose-800">Skor 0 — Tidak Teramati</div>
                <p className="text-[11px] text-slate-600 mt-0.5">Aktivitas tidak muncul sama sekali selama pembelajaran.</p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Lampiran 3C: Lembar Pengamatan Proses Pembelajaran (O.1 – O.6)
                </h3>
                <span className="text-xs font-bold text-emerald-700 tabular-nums">
                  {liveMetrics.obsTotal} / {CA_OBS_MAX_SCORE} ({liveMetrics.obsPercentage}%)
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[740px]">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-2.5 px-3 w-14 text-center">Kode</th>
                      <th className="py-2.5 px-3 w-48">Dimensi Pembelajaran Mendalam</th>
                      <th className="py-2.5 px-3">Indikator yang Diamati di Kelas</th>
                      <th className="py-2.5 px-2 w-36 text-center">Skor (0–2)</th>
                      <th className="py-2.5 px-3 w-64">Catatan Fakta Lapangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {DEEP_LEARNING_OBS_ITEMS.map((item) => {
                      const current = draft.obsScores[item.code];
                      return (
                        <tr key={item.code} className="hover:bg-slate-50/60">
                          <td className="py-3 px-3 text-center font-extrabold text-emerald-800 align-top">{item.code}</td>
                          <td className="py-3 px-3 font-bold text-slate-900 align-top">{item.dimension}</td>
                          <td className="py-3 px-3 text-slate-700 leading-relaxed align-top">{item.indicator}</td>
                          <td className="py-3 px-2 align-top">
                            <div className="flex items-center justify-center gap-1.5">
                              {([0, 1, 2] as DeepLearningObsScore[]).map((v) => {
                                const active = current === v;
                                const activeCls =
                                  v === 2
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : v === 1
                                    ? 'bg-amber-500 border-amber-500 text-white'
                                    : 'bg-rose-600 border-rose-600 text-white';
                                return (
                                  <button
                                    key={v}
                                    type="button"
                                    onClick={() =>
                                      setDraft((prev) => ({
                                        ...prev,
                                        obsScores: { ...prev.obsScores, [item.code]: v }
                                      }))
                                    }
                                    className={`w-9 h-9 rounded-lg border-2 font-bold cursor-pointer transition-colors ${
                                      active ? activeCls : 'bg-white border-slate-300 text-slate-500 hover:border-slate-500'
                                    }`}
                                  >
                                    {v}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 align-top">
                            <textarea
                              rows={2}
                              value={draft.obsNotes[item.code] || ''}
                              onChange={(e) =>
                                setDraft((prev) => ({
                                  ...prev,
                                  obsNotes: { ...prev.obsNotes, [item.code]: e.target.value.slice(0, 600) }
                                }))
                              }
                              placeholder="Field notes objektif saat observasi..."
                              className="w-full px-2.5 py-1.5 text-[11px] rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: LAMPIRAN 4 — WAWANCARA MENDALAM */}
        {activeTab === 'wawancara' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
                Lampiran 4A: Pedoman Wawancara Guru Kelas (Informan Utama)
              </h3>
              {TEACHER_INTERVIEW_ITEMS.map((q, idx) => (
                <div key={q.code} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/40 space-y-2 text-xs">
                  <div className="font-bold text-slate-900">
                    {idx + 1}. <span className="text-blue-700">[{q.code}]</span> {q.topic}
                    {q.note && <span className="font-normal italic text-slate-500 ml-1">({q.note})</span>}
                  </div>
                  <p className="italic text-slate-600">&ldquo;{q.question}&rdquo;</p>
                  <textarea
                    rows={3}
                    value={draft.teacherInterviewAnswers[q.code] || ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        teacherInterviewAnswers: {
                          ...prev.teacherInterviewAnswers,
                          [q.code]: e.target.value.slice(0, 1500)
                        }
                      }))
                    }
                    placeholder="Catat inti jawaban / transkrip wawancara guru..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">
                Lampiran 4B: Pedoman Wawancara Kepala Sekolah (Triangulasi Sumber)
              </h3>
              {PRINCIPAL_INTERVIEW_ITEMS.map((q, idx) => (
                <div key={q.code} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/40 space-y-2 text-xs">
                  <div className="font-bold text-slate-900">
                    {idx + 1}. <span className="text-indigo-700">[{q.code}]</span> {q.topic}
                  </div>
                  <p className="italic text-slate-600">&ldquo;{q.question}&rdquo;</p>
                  <textarea
                    rows={3}
                    value={draft.principalInterviewAnswers[q.code] || ''}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        principalInterviewAnswers: {
                          ...prev.principalInterviewAnswers,
                          [q.code]: e.target.value.slice(0, 1500)
                        }
                      }))
                    }
                    placeholder="Catat inti jawaban kepala sekolah..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: LAMPIRAN 5 — VALIDASI AHLI */}
        {activeTab === 'validasi' && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Lampiran 5: Lembar Validasi Ahli (Expert Judgment)
              </h3>
              <span className="text-xs font-bold text-slate-700 tabular-nums">
                Skor: {liveMetrics.valTotal} / {CA_VALIDATION_MAX_SCORE} ({liveMetrics.valPercentage}%)
              </span>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Kriteria kelayakan: <strong>1</strong> = Tidak Layak · <strong>2</strong> = Kurang Layak · <strong>3</strong> = Layak dengan Revisi · <strong>4</strong> = Sangat Layak.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-200 min-w-[680px]">
                  <thead className="bg-slate-900 text-white">
                    <tr>
                      <th className="py-2 px-3 w-10 text-center">No</th>
                      <th className="py-2 px-3 w-48">Aspek yang Divalidasi</th>
                      <th className="py-2 px-3">Indikator Kelayakan Instrumen</th>
                      {[1, 2, 3, 4].map((v) => (
                        <th key={v} className="py-2 px-2 w-12 text-center">{v}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {EXPERT_VALIDATION_ITEMS.map((item) => {
                      const current = draft.validationScores[item.id];
                      return (
                        <tr key={item.id}>
                          <td className="py-3 px-3 text-center font-bold text-slate-500">{item.id}</td>
                          <td className="py-3 px-3 font-bold text-slate-900">{item.aspect}</td>
                          <td className="py-3 px-3 text-slate-700">{item.indicator}</td>
                          {([1, 2, 3, 4] as ExpertValidationScore[]).map((v) => {
                            const active = current === v;
                            return (
                              <td key={v} className="py-3 px-2 text-center">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft((prev) => ({
                                      ...prev,
                                      validationScores: { ...prev.validationScores, [item.id]: v }
                                    }))
                                  }
                                  className={`w-8 h-8 mx-auto rounded-lg border-2 flex items-center justify-center font-bold cursor-pointer ${
                                    active
                                      ? 'bg-blue-600 border-blue-600 text-white'
                                      : 'bg-white border-slate-300 text-slate-400 hover:border-slate-500'
                                  }`}
                                >
                                  {active ? <Check className="w-4 h-4 stroke-[3]" /> : v}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">Catatan &amp; Saran Perbaikan Validator</label>
                <textarea
                  rows={3}
                  value={draft.validationNotes}
                  onChange={(e) => setDraft({ ...draft, validationNotes: e.target.value.slice(0, 2000) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="font-semibold text-slate-800 mb-1.5">Kesimpulan Kelayakan:</div>
                <div className="flex flex-wrap gap-2">
                  {(['Layak digunakan tanpa revisi', 'Layak digunakan dengan revisi sesuai saran', 'Tidak layak digunakan'] as ExpertValidationConclusion[]).map((opt) => {
                    const active = draft.validationConclusion === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setDraft({ ...draft, validationConclusion: opt })}
                        className={`px-3 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                          active
                            ? 'bg-blue-50 border-blue-500 text-blue-900'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {active ? '✓ ' : ''}{opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Tempat &amp; Tanggal Validasi</label>
                  <input
                    type="text"
                    value={draft.validationCityDate}
                    onChange={(e) => setDraft({ ...draft, validationCityDate: e.target.value })}
                    placeholder="Pangkajene, 15 November 2026"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Validator Ahli</label>
                  <input
                    type="text"
                    value={draft.validatorName}
                    onChange={(e) => setDraft({ ...draft, validatorName: e.target.value })}
                    placeholder="Nama lengkap & gelar validator"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NIP / NIDN</label>
                  <input
                    type="text"
                    value={draft.validatorNipNidn}
                    onChange={(e) => setDraft({ ...draft, validatorNipNidn: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: RINGKASAN TRIANGULASI */}
        {activeTab === 'triangulasi' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white p-4 rounded-xl border border-blue-200">
                <div className="text-[11px] font-medium text-blue-800">Analisis Dokumen (L2)</div>
                <div className="text-2xl font-extrabold text-blue-900 tabular-nums mt-0.5">{liveMetrics.docPercentage}%</div>
                <div className="text-[11px] text-slate-500 tabular-nums">{liveMetrics.docTotal}/{CA_DOC_MAX_SCORE} poin</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-200">
                <div className="text-[11px] font-medium text-emerald-800">Observasi Kelas (L3)</div>
                <div className="text-2xl font-extrabold text-emerald-900 tabular-nums mt-0.5">{liveMetrics.obsPercentage}%</div>
                <div className="text-[11px] text-slate-500 tabular-nums">{liveMetrics.obsTotal}/{CA_OBS_MAX_SCORE} poin</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-[11px] font-medium text-slate-600">Selisih Dokumen – Praktik</div>
                <div className={`text-2xl font-extrabold tabular-nums mt-0.5 ${Math.abs(liveMetrics.gapDocVsObs) > 20 ? 'text-rose-700' : 'text-slate-900'}`}>
                  {liveMetrics.gapDocVsObs > 0 ? `+${liveMetrics.gapDocVsObs}` : liveMetrics.gapDocVsObs}%
                </div>
                <div className="text-[11px] text-slate-500">
                  {Math.abs(liveMetrics.gapDocVsObs) <= 10 ? 'Konsisten kuat' : 'Perlu cek lapangan'}
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-[11px] font-medium text-slate-600">Indeks Triangulasi</div>
                <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">{liveMetrics.overallAlignmentIndex}%</div>
                <div className="text-[11px] font-semibold text-blue-700">{liveMetrics.overallCategory}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Grafik Triangulasi: Dokumen (L2) vs Observasi Pembelajaran Mendalam (L3)
                </h3>
                <TriangulationChart focusMetrics={liveMetrics.focusMetrics} />
                <div className="flex items-center justify-center gap-4 text-[11px] font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-blue-600" /> Keselarasan Dokumen</span>
                  <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Praktik Observasi</span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">Status Per Fokus Kajian</h3>
                {liveMetrics.focusMetrics.map((fm) => (
                  <div key={fm.no} className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">Fokus {fm.no}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10.5px] font-bold ${
                          fm.statusLabel === 'Selaras Kuat'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : fm.statusLabel === 'Kesenjangan'
                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {fm.statusLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 leading-snug">{fm.focusTitle}</div>
                    <div className="text-[11px] text-slate-500 tabular-nums pt-0.5">
                      {fm.docPct !== null ? `Dok ${fm.docPct}% · ` : ''}
                      Obs {fm.obsPct ?? 0}% · Wawancara {fm.interviewFilled}/{fm.interviewTotal}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Narasi Sintesis Triangulasi Data
                </h3>
                <button
                  type="button"
                  onClick={handleAutoBuildSynthesis}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg cursor-pointer self-start"
                >
                  <ListChecks className="w-3.5 h-3.5" />
                  <span>Susun Otomatis dari Data</span>
                </button>
              </div>
              <textarea
                rows={4}
                maxLength={5000}
                value={draft.triangulationSynthesis}
                onChange={(e) => setDraft({ ...draft, triangulationSynthesis: e.target.value })}
                placeholder="Tuliskan kesimpulan lintas sumber (Dokumen vs Observasi vs Wawancara Guru & Kepala Sekolah)..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* Sticky Bottom Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3 shadow-lg lg:pl-68">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 tabular-nums">
              <span>Dokumen: <strong className="text-blue-700">{liveMetrics.docPercentage}%</strong> ({liveMetrics.docTotal}/24)</span>
              <span>Observasi: <strong className="text-emerald-700">{liveMetrics.obsPercentage}%</strong> ({liveMetrics.obsTotal}/12)</span>
              <span>Wawancara: <strong>{liveMetrics.teacherInterviewAnswered + liveMetrics.principalInterviewAnswered}/8</strong></span>
              <span>Validasi: <strong>{liveMetrics.valAnswered}/4</strong></span>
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
  // LIST VIEW
  // =========================================================================
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <GitCompareArrows className="w-5 h-5 text-blue-600 shrink-0" />
              <span>Triangulasi Data &amp; Constructive Alignment (CP–TP–ATP–Materi Esensial)</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              5 lampiran lengkap: Kisi-Kisi Triangulasi, Matriks Dokumen (D.1–D.8), Observasi Pembelajaran Mendalam (O.1–O.6), Wawancara, &amp; Validasi Ahli
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Analisis Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60">
            <div className="text-[11px] font-medium text-slate-500">Total Berkas Triangulasi</div>
            <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-0.5">{listStats.total}</div>
          </div>
          <div className="p-3.5 rounded-lg border border-blue-200/80 bg-blue-50/40">
            <div className="text-[11px] font-medium text-blue-800">Rerata Dokumen (L2)</div>
            <div className="text-2xl font-extrabold text-blue-900 tabular-nums mt-0.5">{listStats.avgDoc}%</div>
          </div>
          <div className="p-3.5 rounded-lg border border-emerald-200/80 bg-emerald-50/40">
            <div className="text-[11px] font-medium text-emerald-800">Rerata Observasi (L3)</div>
            <div className="text-2xl font-extrabold text-emerald-900 tabular-nums mt-0.5">{listStats.avgObs}%</div>
          </div>
          <div className="p-3.5 rounded-lg border border-amber-200/80 bg-amber-50/40">
            <div className="text-[11px] font-medium text-amber-800">Rerata Selisih (L2–L3)</div>
            <div className="text-2xl font-extrabold text-amber-900 tabular-nums mt-0.5">
              {listStats.avgGap > 0 ? `+${listStats.avgGap}` : listStats.avgGap}%
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
          <div className="relative sm:col-span-6">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari guru, kode informan, sekolah, topik, atau fase..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="sm:col-span-4">
            <select
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white cursor-pointer"
            >
              <option value="all">Semua Satuan Pendidikan</option>
              {availableSchools.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'selesai' | 'draft')}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-slate-50/50 focus:bg-white cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="selesai">Selesai</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <AlertTriangle className="w-9 h-9 text-slate-300 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">Belum ada berkas triangulasi ditemukan</h3>
            <p className="text-xs text-slate-500">
              Klik <strong>Analisis Baru</strong> untuk mengisi 5 lampiran instrumen Constructive Alignment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Guru / Informan &amp; Sekolah</th>
                  <th className="py-3 px-4 font-semibold">Fase / Kelas / Mapel</th>
                  <th className="py-3 px-4 font-semibold text-center">Dokumen (L2)</th>
                  <th className="py-3 px-4 font-semibold text-center">Observasi (L3)</th>
                  <th className="py-3 px-4 font-semibold text-center">Wawancara</th>
                  <th className="py-3 px-4 font-semibold">Keselarasan</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => {
                  const m = calculateConstructiveAlignmentMetrics(rec);
                  const badge = getAlignmentBadge(m.overallAlignmentIndex);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{rec.namaGuru}</div>
                        <div className="text-[11px] text-slate-500">{rec.kodeInforman || '-'} · {rec.tanggalAnalisis}</div>
                        <div className="text-[11px] text-blue-700 font-medium">{rec.satuanPendidikan}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{rec.faseKelasMapel}</div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[200px]">{rec.obsTopikMateri || '-'}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        <div className="font-bold text-blue-800">{rec.docPercentage}%</div>
                        <div className="text-[10px] text-slate-400">{rec.docTotalScore}/{CA_DOC_MAX_SCORE}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums">
                        <div className="font-bold text-emerald-800">{rec.obsPercentage}%</div>
                        <div className="text-[10px] text-slate-400">{rec.obsTotalScore}/{CA_OBS_MAX_SCORE}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center tabular-nums font-semibold text-slate-700">
                        {m.teacherInterviewAnswered + m.principalInterviewAnswered}/8
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold ${badge.cls}`}>
                          {badge.label}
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
                          {rec.status === 'selesai' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          <span>{rec.status === 'selesai' ? 'Selesai' : 'Draft'}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenPrint(rec)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md cursor-pointer"
                            title="Pratinjau & Cetak 5 Lampiran PDF"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEdit(rec)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-md cursor-pointer"
                            title="Ubah Data"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => exportConstructiveAlignmentToWord(rec, settings)}
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-md cursor-pointer"
                            title="Unduh Word (.doc)"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRecord(rec.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                            title="Hapus Berkas"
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
