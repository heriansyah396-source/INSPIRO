/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Printer,
  FileDown,
  ArrowLeft,
  Save,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  MessageSquare,
  Activity,
  Compass,
  ShieldAlert,
  TrendingUp,
  Layers,
  Target,
  Eye
} from 'lucide-react';
import {
  AppSettings,
  EMPAT_WAJAH_DEFINITIONS,
  EMPAT_WAJAH_ETHICAL_NOTE,
  EMPAT_WAJAH_OBS_ITEMS,
  EMPAT_WAJAH_ROOT_CAUSE_FACTORS,
  EmpatWajahGuruRecord,
  EmpatWajahId,
  EmpatWajahMonitoringEntry,
  EmpatWajahRootCauseKey,
  SupervisionRecord,
  Teacher,
  calculateEmpatWajahAnalysis
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import { exportEmpatWajahGuruToWord } from '../utils/storage';
import { printDocumentElement } from '../utils/documentExport';

interface EmpatWajahGuruViewProps {
  records: EmpatWajahGuruRecord[];
  teachers: Teacher[];
  supervisions: SupervisionRecord[];
  settings: AppSettings;
  onSaveRecord: (record: EmpatWajahGuruRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  onNavigateToCoaching?: () => void;
  onNavigateToMasda?: () => void;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type ViewMode = 'list' | 'form' | 'print';
type FormStep = 1 | 2 | 3 | 4 | 5 | 6;

const METAPHOR_STYLES: Record<
  EmpatWajahId,
  { badge: string; softBg: string; border: string; dot: string; text: string }
> = {
  lokomotif: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    softBg: 'bg-emerald-50/80',
    border: 'border-emerald-200',
    dot: '#059669',
    text: 'text-emerald-700'
  },
  robot: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    softBg: 'bg-blue-50/80',
    border: 'border-blue-200',
    dot: '#2563eb',
    text: 'text-blue-700'
  },
  penjaga_gawang: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    softBg: 'bg-amber-50/80',
    border: 'border-amber-200',
    dot: '#d97706',
    text: 'text-amber-800'
  },
  kartu_mati: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    softBg: 'bg-rose-50/80',
    border: 'border-rose-200',
    dot: '#be123c',
    text: 'text-rose-700'
  }
};

const FORM_STEPS: Array<{ step: FormStep; label: string; short: string }> = [
  { step: 1, label: 'Observasi', short: '1. Observasi' },
  { step: 2, label: 'Refleksi', short: '2. Refleksi' },
  { step: 3, label: 'Analisis', short: '3. Analisis' },
  { step: 4, label: 'Akar Masalah', short: '4. Akar Masalah' },
  { step: 5, label: 'Pendampingan', short: '5. Pendampingan' },
  { step: 6, label: 'Monitoring', short: '6. Monitoring' }
];

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function formatDateId(iso: string): string {
  if (!iso) return '-';
  try {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return iso;
  }
}

function buildEmptyRecord(settings: AppSettings): EmpatWajahGuruRecord {
  const now = new Date().toISOString();
  return {
    id: `ewg-${Date.now()}`,
    teacherName: '',
    teacherNip: '',
    schoolName: settings.schoolName || '',
    subjectAndGrade: '',
    date: todayIso(),
    academicYear: '2026/2027',
    obsScores: {
      'OBS-1': 3,
      'OBS-2': 3,
      'OBS-3': 2,
      'OBS-4': 2,
      'OBS-5': 3,
      'OBS-6': 2,
      'OBS-7': 3,
      'OBS-8': 3
    },
    obsEvidenceNotes: {},
    obsSummaryEvidence: '',
    refStrength: '',
    refChallenge: '',
    refHabitHardToChange: '',
    refSupportNeeded: '',
    refSmallExperiment: '',
    refReadinessInisiatif: 3,
    refReadinessReflektif: 2,
    suggestedTendency: 'robot',
    verifiedTendency: 'robot',
    inisiatifIndex: 3.0,
    reflektifIndex: 2.2,
    verificationStatus: 'indikasi_sementara',
    dialogNote: '',
    teacherAgreement: 'belum_dialog',
    rootCauseScores: {
      kompetensi: 3,
      motivasi: 3,
      kondisiKerja: 3,
      dukungan: 3
    },
    rootCauseNotes: {
      kompetensi: '',
      motivasi: '',
      kondisiKerja: '',
      dukungan: ''
    },
    mentoringStrategy: EMPAT_WAJAH_DEFINITIONS.robot.mentoringStrategy,
    actionPlan: '',
    supportParties: 'Pengawas Pembina & Kepala Sekolah',
    timeline: '',
    successEvidence: '',
    monitoringLogs: [],
    supervisorName: settings.supervisorName || '',
    supervisorNip: settings.supervisorNip || '',
    supervisorRole: settings.supervisorRole || 'Pengawas Sekolah',
    status: 'draft',
    createdAt: now,
    updatedAt: now
  };
}

/** Crisp SVG 2x2 Reflective Quadrant Map */
function QuadrantMapSvg({
  points,
  highlightId
}: {
  points: Array<{
    id: string;
    label: string;
    x: number; // 1-4 reflektif
    y: number; // 1-4 inisiatif
    tendency: EmpatWajahId;
  }>;
  highlightId?: string;
}) {
  const w = 520;
  const h = 340;
  const padL = 56;
  const padR = 24;
  const padT = 28;
  const padB = 46;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (val: number) => padL + ((Math.max(1, Math.min(4, val)) - 1) / 3) * plotW;
  const toY = (val: number) => padT + plotH - ((Math.max(1, Math.min(4, val)) - 1) / 3) * plotH;
  const midX = toX(2.75);
  const midY = toY(2.75);

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-h-[340px] select-none">
      {/* 4 Quadrant Soft Backgrounds */}
      <rect x={padL} y={padT} width={midX - padL} height={midY - padT} fill="#eff6ff" />
      <rect x={midX} y={padT} width={padL + plotW - midX} height={midY - padT} fill="#ecfdf5" />
      <rect x={padL} y={midY} width={midX - padL} height={padT + plotH - midY} fill="#fff1f2" />
      <rect
        x={midX}
        y={midY}
        width={padL + plotW - midX}
        height={padT + plotH - midY}
        fill="#fffbeb"
      />

      {/* Outer Frame & Split Axes */}
      <rect
        x={padL}
        y={padT}
        width={plotW}
        height={plotH}
        fill="none"
        stroke="#cbd5e1"
        strokeWidth="1.2"
      />
      <line x1={midX} y1={padT} x2={midX} y2={padT + plotH} stroke="#64748b" strokeDasharray="4 4" />
      <line x1={padL} y1={midY} x2={padL + plotW} y2={midY} stroke="#64748b" strokeDasharray="4 4" />

      {/* Quadrant Labels */}
      <text x={padL + 10} y={padT + 18} fontSize="11" fontWeight="700" fill="#1d4ed8">
        Guru Robot
      </text>
      <text x={padL + 10} y={padT + 31} fontSize="9.5" fill="#475569">
        Coaching reflektif berbasis bukti
      </text>

      <text x={padL + plotW - 10} y={padT + 18} textAnchor="end" fontSize="11" fontWeight="700" fill="#047857">
        Guru Lokomotif
      </text>
      <text x={padL + plotW - 10} y={padT + 31} textAnchor="end" fontSize="9.5" fill="#475569">
        Mentoring &amp; praktik baik
      </text>

      <text x={padL + 10} y={padT + plotH - 22} fontSize="11" fontWeight="700" fill="#be123c">
        Guru Kartu Mati
      </text>
      <text x={padL + 10} y={padT + plotH - 9} fontSize="9.5" fill="#475569">
        Pendampingan individual &amp; motivasi
      </text>

      <text
        x={padL + plotW - 10}
        y={padT + plotH - 22}
        textAnchor="end"
        fontSize="11"
        fontWeight="700"
        fill="#b45309"
      >
        Guru Penjaga Gawang
      </text>
      <text x={padL + plotW - 10} y={padT + plotH - 9} textAnchor="end" fontSize="9.5" fill="#475569">
        Dialog &amp; uji coba perubahan
      </text>

      {/* Axis Titles */}
      <text
        x={padL + plotW / 2}
        y={h - 10}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#334155"
      >
        Reflektivitas &amp; Keterbukaan Perubahan (1.0 – 4.0)
      </text>
      <text
        x={16}
        y={padT + plotH / 2}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="#334155"
        transform={`rotate(-90 16 ${padT + plotH / 2})`}
      >
        Inisiatif &amp; Keterlibatan (1.0 – 4.0)
      </text>

      {/* Scale Ticks */}
      {[1, 2, 3, 4].map((t) => (
        <React.Fragment key={t}>
          <text x={toX(t)} y={padT + plotH + 16} textAnchor="middle" fontSize="9.5" fill="#64748b">
            {t}
          </text>
          <text x={padL - 10} y={toY(t) + 3} textAnchor="end" fontSize="9.5" fill="#64748b">
            {t}
          </text>
        </React.Fragment>
      ))}

      {/* Plotted Teachers */}
      {points.map((pt) => {
        const cx = toX(pt.x);
        const cy = toY(pt.y);
        const isHi = highlightId && pt.id === highlightId;
        const color = METAPHOR_STYLES[pt.tendency].dot;
        return (
          <g key={pt.id}>
            {isHi && <circle cx={cx} cy={cy} r="13" fill={color} opacity="0.2" />}
            <circle
              cx={cx}
              cy={cy}
              r={isHi ? 7.5 : 6}
              fill={color}
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={cx}
              y={cy - 11}
              textAnchor="middle"
              fontSize={isHi ? '10.5' : '9.5'}
              fontWeight={isHi ? '700' : '600'}
              fill="#0f172a"
            >
              {pt.label.split(',')[0].slice(0, 16)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Crisp SVG Transformation Progress Line Chart */
function TransformationChartSvg({ logs }: { logs: EmpatWajahMonitoringEntry[] }) {
  if (logs.length === 0) return null;
  const w = 520;
  const h = 210;
  const padL = 44;
  const padR = 24;
  const padT = 22;
  const padB = 38;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (i: number) =>
    logs.length === 1 ? padL + plotW / 2 : padL + (i / (logs.length - 1)) * plotW;
  const toY = (val: number) => padT + plotH - ((Math.max(1, Math.min(4, val)) - 1) / 3) * plotH;

  const yPoints = logs.map((l, i) => `${toX(i)},${toY(l.inisiatifScore)}`).join(' ');
  const xPoints = logs.map((l, i) => `${toX(i)},${toY(l.reflektifScore)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto max-h-[210px]">
      {[1, 2, 3, 4].map((t) => (
        <g key={t}>
          <line
            x1={padL}
            y1={toY(t)}
            x2={padL + plotW}
            y2={toY(t)}
            stroke="#e2e8f0"
            strokeDasharray={t === 1 ? undefined : '3 3'}
          />
          <text x={padL - 8} y={toY(t) + 3} textAnchor="end" fontSize="9.5" fill="#64748b">
            {t.toFixed(0)}
          </text>
        </g>
      ))}
      {logs.length > 1 && (
        <>
          <polyline fill="none" stroke="#059669" strokeWidth="2.5" points={yPoints} />
          <polyline fill="none" stroke="#2563eb" strokeWidth="2.5" points={xPoints} />
        </>
      )}
      {logs.map((l, i) => (
        <g key={l.id}>
          <circle cx={toX(i)} cy={toY(l.inisiatifScore)} r="4.5" fill="#059669" stroke="#fff" strokeWidth="1.5" />
          <circle cx={toX(i)} cy={toY(l.reflektifScore)} r="4.5" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
          <text x={toX(i)} y={padT + plotH + 16} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#334155">
            {l.cycleLabel}
          </text>
        </g>
      ))}
      <g transform={`translate(${padL}, ${h - 8})`}>
        <rect x="0" y="-7" width="10" height="4" fill="#059669" rx="1" />
        <text x="14" y="-2" fontSize="9.5" fill="#334155">
          Inisiatif &amp; Keterlibatan
        </text>
        <rect x="148" y="-7" width="10" height="4" fill="#2563eb" rx="1" />
        <text x="162" y="-2" fontSize="9.5" fill="#334155">
          Reflektivitas &amp; Keterbukaan
        </text>
      </g>
    </svg>
  );
}

export const EmpatWajahGuruView: React.FC<EmpatWajahGuruViewProps> = ({
  records,
  teachers,
  supervisions,
  settings,
  onSaveRecord,
  onDeleteRecord,
  onNavigateToCoaching,
  onNavigateToMasda,
  showToast
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeRecord, setActiveRecord] = useState<EmpatWajahGuruRecord | null>(null);
  const [currentStep, setCurrentStep] = useState<FormStep>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('semua');
  const [tendencyFilter, setTendencyFilter] = useState('semua');
  const [isSaving, setIsSaving] = useState(false);

  // New Monitoring Entry state
  const [newMonCycle, setNewMonCycle] = useState('Siklus Baru');
  const [newMonDate, setNewMonDate] = useState(todayIso());
  const [newMonInisiatif, setNewMonInisiatif] = useState(3.0);
  const [newMonReflektif, setNewMonReflektif] = useState(3.0);
  const [newMonEvidence, setNewMonEvidence] = useState('');
  const [newMonReflection, setNewMonReflection] = useState('');

  const schoolOptions = useMemo(() => {
    const s = new Set<string>();
    records.forEach((r) => r.schoolName && s.add(r.schoolName));
    return Array.from(s);
  }, [records]);

  const stats = useMemo(() => {
    const total = records.length;
    const verified = records.filter((r) => r.verificationStatus === 'terverifikasi_dialog').length;
    const improved = records.filter((r) => {
      if (!r.monitoringLogs || r.monitoringLogs.length < 2) return false;
      const first = r.monitoringLogs[0];
      const last = r.monitoringLogs[r.monitoringLogs.length - 1];
      return last.inisiatifScore + last.reflektifScore > first.inisiatifScore + first.reflektifScore;
    }).length;
    const counts: Record<EmpatWajahId, number> = {
      lokomotif: 0,
      robot: 0,
      penjaga_gawang: 0,
      kartu_mati: 0
    };
    records.forEach((r) => {
      counts[r.verifiedTendency] = (counts[r.verifiedTendency] || 0) + 1;
    });
    return { total, verified, improved, counts };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (schoolFilter !== 'semua' && r.schoolName !== schoolFilter) return false;
      if (tendencyFilter !== 'semua' && r.verifiedTendency !== tendencyFilter) return false;
      if (!q) return true;
      return (
        r.teacherName.toLowerCase().includes(q) ||
        r.schoolName.toLowerCase().includes(q) ||
        r.subjectAndGrade.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, schoolFilter, tendencyFilter]);

  const syncCalculatedFields = (rec: EmpatWajahGuruRecord): EmpatWajahGuruRecord => {
    const calc = calculateEmpatWajahAnalysis(rec);
    const shouldFollowSuggested = rec.teacherAgreement !== 'perlu_penyesuaian';
    return {
      ...rec,
      inisiatifIndex: calc.inisiatifIndex,
      reflektifIndex: calc.reflektifIndex,
      suggestedTendency: calc.suggestedTendency,
      verifiedTendency: shouldFollowSuggested ? calc.suggestedTendency : rec.verifiedTendency
    };
  };

  const handleCreateNew = () => {
    const fresh = syncCalculatedFields(buildEmptyRecord(settings));
    setActiveRecord(fresh);
    setCurrentStep(1);
    setViewMode('form');
  };

  const handleOpenEdit = (rec: EmpatWajahGuruRecord, step: FormStep = 1) => {
    setActiveRecord({ ...rec });
    setCurrentStep(step);
    setViewMode('form');
  };

  const handleOpenPrint = (rec: EmpatWajahGuruRecord) => {
    setActiveRecord({ ...rec });
    setViewMode('print');
  };

  const handlePullSupervision = (supId: string) => {
    if (!activeRecord || !supId) return;
    const sup = supervisions.find((s) => s.id === supId);
    if (!sup) return;
    const scaled = Math.max(1, Math.min(4, Math.round((sup.finalScore / 25) * 10) / 10));
    const rounded = Math.max(1, Math.min(4, Math.round(scaled)));
    const next = syncCalculatedFields({
      ...activeRecord,
      linkedSupervisionId: sup.id,
      teacherId: sup.teacherId,
      teacherName: sup.identity.namaGuru || activeRecord.teacherName,
      teacherNip: sup.identity.nipGuru || activeRecord.teacherNip,
      schoolName: sup.identity.satuanPendidikan || activeRecord.schoolName,
      subjectAndGrade: `${sup.identity.mapel} / ${sup.identity.kelasSemester}`,
      obsSummaryEvidence: `Ditarik dari Supervisi Akademik (${sup.identity.hariTanggal}) dengan skor akhir ${sup.finalScore}/100 (${sup.category}).`,
      obsScores: {
        ...activeRecord.obsScores,
        'OBS-3': rounded,
        'OBS-4': rounded,
        'OBS-7': Math.max(1, Math.min(4, rounded))
      },
      refChallenge: sup.refleksi?.kendalaSiswa || activeRecord.refChallenge,
      refSmallExperiment: sup.refleksi?.rencanaPeningkatan || activeRecord.refSmallExperiment,
      actionPlan:
        sup.rtl && sup.rtl.length > 0 ? sup.rtl[0].rencanaKegiatan : activeRecord.actionPlan
    });
    setActiveRecord(next);
    showToast(
      'Data Supervisi Ditarik',
      `Informasi awal ${sup.identity.namaGuru} berhasil diisikan.`,
      'info'
    );
  };

  const handleAddMonitoringEntry = () => {
    if (!activeRecord) return;
    if (!newMonEvidence.trim()) {
      showToast('Bukti Perubahan Wajib Diisi', 'Catat bukti praktik nyata yang teramati.', 'warning');
      return;
    }
    const tend: EmpatWajahId =
      newMonInisiatif >= 2.75 && newMonReflektif >= 2.75
        ? 'lokomotif'
        : newMonInisiatif >= 2.75
        ? 'robot'
        : newMonReflektif >= 2.75
        ? 'penjaga_gawang'
        : 'kartu_mati';

    const entry: EmpatWajahMonitoringEntry = {
      id: `mon-${Date.now()}`,
      cycleLabel: newMonCycle.trim() || `Siklus ${activeRecord.monitoringLogs.length + 1}`,
      date: newMonDate,
      inisiatifScore: Number(newMonInisiatif),
      reflektifScore: Number(newMonReflektif),
      tendency: tend,
      evidenceNote: newMonEvidence.trim(),
      reflectionNote: newMonReflection.trim()
    };

    setActiveRecord({
      ...activeRecord,
      monitoringLogs: [...activeRecord.monitoringLogs, entry],
      inisiatifIndex: entry.inisiatifScore,
      reflektifIndex: entry.reflektifScore,
      verifiedTendency:
        activeRecord.teacherAgreement === 'perlu_penyesuaian' ? activeRecord.verifiedTendency : tend
    });
    setNewMonCycle(`Siklus ${activeRecord.monitoringLogs.length + 2}`);
    setNewMonEvidence('');
    setNewMonReflection('');
    showToast('Log Monitoring Ditambahkan', 'Perkembangan transformasi guru telah dicatat.', 'success');
  };

  const handleSave = async (targetStatus?: 'draft' | 'aktif' | 'terverifikasi') => {
    if (!activeRecord) return;
    if (!activeRecord.teacherName.trim()) {
      showToast('Nama Guru Wajib Diisi', 'Lengkapi identitas guru pada tahap 1 terlebih dahulu.', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      const calc = calculateEmpatWajahAnalysis(activeRecord);
      const finalStatus =
        targetStatus ||
        (activeRecord.verificationStatus === 'terverifikasi_dialog' ? 'terverifikasi' : 'aktif');
      const payload: EmpatWajahGuruRecord = {
        ...activeRecord,
        inisiatifIndex: calc.inisiatifIndex,
        reflektifIndex: calc.reflektifIndex,
        suggestedTendency: calc.suggestedTendency,
        status: finalStatus,
        updatedAt: new Date().toISOString()
      };
      await onSaveRecord(payload);
      setActiveRecord(payload);
      showToast(
        'Pemetaan Tersimpan',
        `Data Empat Wajah Guru (${payload.teacherName}) berhasil disimpan ke perangkat dan Cloud.`,
        'success'
      );
      setViewMode('list');
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== VIEW: LIST & QUADRANT MAP ====================
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Hero Header */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
              <Compass className="w-3.5 h-3.5" />
              Sistem Terpadu A + B (Reflektif Berbasis Bukti)
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Empat Wajah Guru</h2>
            <p className="text-sm text-slate-600">
              Pemetaan kecenderungan profesional dan strategi pendampingan guru melalui alur{' '}
              <strong>Observasi → Refleksi → Analisis → Diagnosis Kebutuhan → Pendampingan → Monitoring</strong>.
            </p>
          </div>
          <button
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Pemetaan Baru
          </button>
        </div>

        {/* Ethical Disclaimer */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <p>{EMPAT_WAJAH_ETHICAL_NOTE}</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Total Pemetaan</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-0.5">Guru terpetakan</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Terverifikasi Dialog</p>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">{stats.verified}</p>
            <p className="text-xs text-slate-500 mt-0.5">Sudah dikonfirmasi guru</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Transformasi Positif</p>
            <p className="text-2xl font-bold text-blue-700 tabular-nums mt-1">{stats.improved}</p>
            <p className="text-xs text-slate-500 mt-0.5">Tren skor meningkat</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Indikasi Sementara</p>
            <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">
              {stats.total - stats.verified}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Menunggu dialog verifikasi</p>
          </div>
        </div>

        {/* Visual Map + 4 Metaphor Reference Table */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Peta Sebaran Reflektif (Bukan Label Permanen)
              </h3>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {filteredRecords.length} titik
              </span>
            </div>
            <QuadrantMapSvg
              points={filteredRecords.map((r) => ({
                id: r.id,
                label: r.teacherName,
                x: r.reflektifIndex,
                y: r.inisiatifIndex,
                tendency: r.verifiedTendency
              }))}
            />
          </div>

          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">
              Kerangka Empat Metafora &amp; Strategi Pendampingan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(EMPAT_WAJAH_DEFINITIONS) as EmpatWajahId[]).map((id) => {
                const m = EMPAT_WAJAH_DEFINITIONS[id];
                const st = METAPHOR_STYLES[id];
                return (
                  <div
                    key={id}
                    className={`rounded-xl border ${st.border} ${st.softBg} p-3.5 space-y-1.5`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-xs font-bold ${st.text}`}>{m.label}</span>
                      <span className="text-xs font-bold text-slate-700 tabular-nums">
                        {stats.counts[id]}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      <strong>Fokus:</strong> {m.focusIdentification}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      <strong>Strategi:</strong> {m.mentoringStrategy}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama guru, sekolah, atau mapel..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <select
            value={schoolFilter}
            onChange={(e) => setSchoolFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
          >
            <option value="semua">Semua Sekolah</option>
            {schoolOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={tendencyFilter}
            onChange={(e) => setTendencyFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
          >
            <option value="semua">Semua Metafora</option>
            {(Object.keys(EMPAT_WAJAH_DEFINITIONS) as EmpatWajahId[]).map((id) => (
              <option key={id} value={id}>
                {EMPAT_WAJAH_DEFINITIONS[id].label}
              </option>
            ))}
          </select>
        </div>

        {/* Records List */}
        <div className="space-y-3">
          {filteredRecords.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-700">Belum ada pemetaan yang cocok</p>
              <button
                onClick={handleCreateNew}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Buat Pemetaan Baru
              </button>
            </div>
          ) : (
            filteredRecords.map((rec) => {
              const meta = EMPAT_WAJAH_DEFINITIONS[rec.verifiedTendency];
              const st = METAPHOR_STYLES[rec.verifiedTendency];
              return (
                <div
                  key={rec.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${st.badge}`}>
                        {meta.label}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                          rec.verificationStatus === 'terverifikasi_dialog'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {rec.verificationStatus === 'terverifikasi_dialog'
                          ? 'Terverifikasi Dialog'
                          : 'Indikasi Sementara'}
                      </span>
                      <span className="text-xs text-slate-500">{formatDateId(rec.date)}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{rec.teacherName}</h3>
                    <p className="text-xs text-slate-600">
                      {rec.schoolName} &middot; {rec.subjectAndGrade || '-'}
                    </p>
                    <p className="text-xs text-slate-700">
                      <strong>Strategi:</strong> {rec.mentoringStrategy || meta.mentoringStrategy}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 pt-1 tabular-nums">
                      <span>Inisiatif (Y): {rec.inisiatifIndex.toFixed(2)}</span>
                      <span>Reflektif (X): {rec.reflektifIndex.toFixed(2)}</span>
                      <span>Log Monitoring: {rec.monitoringLogs?.length || 0} siklus</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenEdit(rec, 6)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      Monitoring
                    </button>
                    <button
                      onClick={() => handleOpenEdit(rec, 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Buka 6 Tahap
                    </button>
                    <button
                      onClick={() => handleOpenPrint(rec)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                      title="Cetak A4"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => exportEmpatWajahGuruToWord(rec, settings)}
                      className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                      title="Unduh Word"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteRecord(rec.id)}
                      className="p-2 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  // ==================== VIEW: PRINT A4 ====================
  if (viewMode === 'print' && activeRecord) {
    const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
    const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
    const meta = EMPAT_WAJAH_DEFINITIONS[activeRecord.verifiedTendency];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-4 print:hidden">
          <button
            onClick={() => setViewMode('list')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportEmpatWajahGuruToWord(activeRecord, settings)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Unduh Word
            </button>
            <button
              onClick={() =>
                printDocumentElement(
                  'printable-empat-wajah-doc',
                  `Empat Wajah Guru - ${activeRecord.teacherName}`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / PDF
            </button>
          </div>
        </div>

        <div
          id="printable-empat-wajah-doc"
          className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 max-w-4xl mx-auto text-slate-900"
        >
          <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-4 mb-5">
            <img src={logoLeft} alt="Logo" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1 px-4">
              <p className="text-xs font-bold uppercase">
                {settings.governmentAgency || 'DINAS PENDIDIKAN DAN KEBUDAYAAN'}
              </p>
              <h1 className="text-lg font-extrabold uppercase">PENGAWAS SEKOLAH PEMBINA</h1>
              <p className="text-xs text-slate-600">{settings.schoolAddress || settings.schoolCity}</p>
            </div>
            <img src={logoRight} alt="Logo" className="w-16 h-16 object-contain" />
          </div>

          <div className="text-center mb-4">
            <h2 className="text-base font-bold uppercase underline underline-offset-4">
              Empat Wajah Guru
            </h2>
            <p className="text-xs text-slate-600">
              Pemetaan Kecenderungan Profesional dan Strategi Pendampingan Guru
            </p>
          </div>

          <div className="border border-amber-400 bg-amber-50 p-2.5 text-[11px] mb-5">
            <strong>Catatan Etis:</strong> {EMPAT_WAJAH_ETHICAL_NOTE}
          </div>

          <table className="w-full text-xs border-collapse mb-5">
            <tbody>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2 w-48">Nama Guru / NIP</td>
                <td className="border border-slate-700 p-2">
                  {activeRecord.teacherName} ({activeRecord.teacherNip || '-'})
                </td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Satuan Pendidikan</td>
                <td className="border border-slate-700 p-2">{activeRecord.schoolName}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Mapel / Kelas</td>
                <td className="border border-slate-700 p-2">{activeRecord.subjectAndGrade || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Metafora Reflektif</td>
                <td className="border border-slate-700 p-2">
                  <strong>{meta.label}</strong> (
                  {activeRecord.verificationStatus === 'terverifikasi_dialog'
                    ? 'Diverifikasi melalui Dialog'
                    : 'Indikasi Sementara'}
                  ) &middot; Inisiatif: {activeRecord.inisiatifIndex.toFixed(2)} | Reflektif:{' '}
                  {activeRecord.reflektifIndex.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
            1. Observasi Perilaku Profesional
          </h3>
          <table className="w-full text-[11px] border-collapse mb-4">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-700 p-1.5 w-16">Kode</th>
                <th className="border border-slate-700 p-1.5">Indikator</th>
                <th className="border border-slate-700 p-1.5 w-16 text-center">Skor</th>
                <th className="border border-slate-700 p-1.5 w-48">Bukti</th>
              </tr>
            </thead>
            <tbody>
              {EMPAT_WAJAH_OBS_ITEMS.map((item) => (
                <tr key={item.code}>
                  <td className="border border-slate-700 p-1.5 text-center">{item.code}</td>
                  <td className="border border-slate-700 p-1.5">{item.statement}</td>
                  <td className="border border-slate-700 p-1.5 text-center font-bold">
                    {activeRecord.obsScores[item.code] || 0}/4
                  </td>
                  <td className="border border-slate-700 p-1.5">
                    {activeRecord.obsEvidenceNotes[item.code] || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mb-5 print-avoid-break">
            <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
              2. Peta Posisi Reflektif &amp; Dialog Verifikasi
            </h3>
            <QuadrantMapSvg
              highlightId={activeRecord.id}
              points={[
                {
                  id: activeRecord.id,
                  label: activeRecord.teacherName,
                  x: activeRecord.reflektifIndex,
                  y: activeRecord.inisiatifIndex,
                  tendency: activeRecord.verifiedTendency
                }
              ]}
            />
            <p className="text-xs mt-2">
              <strong>Catatan Dialog:</strong> {activeRecord.dialogNote || '-'}
            </p>
          </div>

          <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
            3. Diagnosis Akar Masalah &amp; Rekomendasi Pendampingan
          </h3>
          <table className="w-full text-[11px] border-collapse mb-5">
            <tbody>
              {EMPAT_WAJAH_ROOT_CAUSE_FACTORS.map((f) => (
                <tr key={f.key}>
                  <td className="border border-slate-700 bg-slate-50 font-bold p-1.5 w-36">{f.label}</td>
                  <td className="border border-slate-700 p-1.5 w-16 text-center">
                    {activeRecord.rootCauseScores[f.key] || 0}/4
                  </td>
                  <td className="border border-slate-700 p-1.5">
                    {activeRecord.rootCauseNotes[f.key] || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs mb-5">
            <strong>Strategi Pendampingan:</strong> {activeRecord.mentoringStrategy || meta.mentoringStrategy}
            <br />
            <strong>Rencana Aksi:</strong> {activeRecord.actionPlan || '-'}
            <br />
            <strong>Pihak Pendukung:</strong> {activeRecord.supportParties || '-'} |{' '}
            <strong>Linimasa:</strong> {activeRecord.timeline || '-'}
            <br />
            <strong>Bukti Keberhasilan:</strong> {activeRecord.successEvidence || '-'}
          </p>

          <div className="flex justify-end pt-4 print-avoid-break">
            <div className="text-center text-xs w-64">
              <p>
                {settings.schoolCity || 'Pangkajene'}, {formatDateId(activeRecord.date)}
              </p>
              <p className="font-bold mt-1">{activeRecord.supervisorRole || 'Pengawas Sekolah'},</p>
              <div className="h-16" />
              <p className="font-bold underline">{activeRecord.supervisorName || settings.supervisorName}</p>
              <p>NIP. {activeRecord.supervisorNip || settings.supervisorNip}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW: 6-STEP INTEGRATED FORM ====================
  if (!activeRecord) return null;

  const calc = calculateEmpatWajahAnalysis(activeRecord);
  const suggestedMeta = EMPAT_WAJAH_DEFINITIONS[calc.suggestedTendency];
  const activeMeta = EMPAT_WAJAH_DEFINITIONS[activeRecord.verifiedTendency];
  const activeStyle = METAPHOR_STYLES[activeRecord.verifiedTendency];

  return (
    <div className="space-y-5">
      {/* Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setViewMode('list')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setViewMode('print')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak A4
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Draf
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Simpan Pemetaan
          </button>
        </div>
      </div>

      {/* 6-Step Flow Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {FORM_STEPS.map((fs) => {
          const isActive = currentStep === fs.step;
          return (
            <button
              key={fs.step}
              onClick={() => setCurrentStep(fs.step)}
              className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {fs.short}
            </button>
          );
        })}
      </div>

      {/* STEP 1: IDENTITAS & OBSERVASI */}
      {currentStep === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-600" />
                1. Observasi Perilaku Profesional (Berbasis Bukti)
              </h3>
              <p className="text-xs text-slate-500">
                Identifikasi praktik nyata dengan skala 1 (Belum Tampak) sampai 4 (Konsisten &amp; Berdampak).
              </p>
            </div>
            {supervisions.length > 0 && (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <select
                  defaultValue=""
                  onChange={(e) => {
                    handlePullSupervision(e.target.value);
                    e.target.value = '';
                  }}
                  className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer"
                >
                  <option value="">Tarik Data dari Supervisi...</option>
                  {supervisions.slice(0, 20).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.identity.namaGuru} — {s.identity.mapel} ({s.finalScore})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Guru *</label>
              <input
                type="text"
                list="ewg-teachers-list"
                value={activeRecord.teacherName}
                onChange={(e) => {
                  const val = e.target.value;
                  const t = teachers.find((x) => x.nama === val);
                  setActiveRecord({
                    ...activeRecord,
                    teacherName: val,
                    teacherId: t?.id || activeRecord.teacherId,
                    teacherNip: t?.nip || activeRecord.teacherNip,
                    schoolName: t?.satuanPendidikan || activeRecord.schoolName,
                    subjectAndGrade: t ? `${t.mapel} / ${t.kelas}` : activeRecord.subjectAndGrade
                  });
                }}
                placeholder="Pilih atau ketik nama guru"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
              <datalist id="ewg-teachers-list">
                {teachers.map((t) => (
                  <option key={t.id} value={t.nama} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">NIP Guru</label>
              <input
                type="text"
                value={activeRecord.teacherNip}
                onChange={(e) => setActiveRecord({ ...activeRecord, teacherNip: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan Pendidikan</label>
              <input
                type="text"
                value={activeRecord.schoolName}
                onChange={(e) => setActiveRecord({ ...activeRecord, schoolName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mapel / Kelas</label>
              <input
                type="text"
                value={activeRecord.subjectAndGrade}
                onChange={(e) => setActiveRecord({ ...activeRecord, subjectAndGrade: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div className="space-y-3">
            {EMPAT_WAJAH_OBS_ITEMS.map((item) => {
              const sc = activeRecord.obsScores[item.code] || 0;
              return (
                <div
                  key={item.code}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center gap-4"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.code}
                      </span>
                      <span className="text-xs font-semibold text-emerald-700">{item.dimension}</span>
                      <span className="text-[11px] text-slate-400">
                        ({item.axis === 'y_inisiatif' ? 'Sumbu Inisiatif' : 'Sumbu Reflektif'})
                      </span>
                    </div>
                    <p className="text-sm text-slate-800">{item.statement}</p>
                    <input
                      type="text"
                      value={activeRecord.obsEvidenceNotes[item.code] || ''}
                      onChange={(e) =>
                        setActiveRecord({
                          ...activeRecord,
                          obsEvidenceNotes: {
                            ...activeRecord.obsEvidenceNotes,
                            [item.code]: e.target.value
                          }
                        })
                      }
                      placeholder="Catatan bukti nyata lapangan (opsional)..."
                      className="w-full mt-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {[1, 2, 3, 4].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() =>
                          setActiveRecord(
                            syncCalculatedFields({
                              ...activeRecord,
                              obsScores: { ...activeRecord.obsScores, [item.code]: v }
                            })
                          )
                        }
                        className={`w-10 h-10 rounded-lg font-bold text-sm border transition-colors cursor-pointer tabular-nums ${
                          sc === v
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ringkasan Bukti Observasi Kelas
            </label>
            <textarea
              rows={3}
              value={activeRecord.obsSummaryEvidence}
              onChange={(e) => setActiveRecord({ ...activeRecord, obsSummaryEvidence: e.target.value })}
              placeholder="Tuliskan fakta yang dilihat/didengar selama observasi tanpa memberi label pribadi..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>
      )}

      {/* STEP 2: REFLEKSI MANDIRI GURU */}
      {currentStep === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              2. Refleksi Mandiri Guru
            </h3>
            <p className="text-xs text-slate-500">
              Suara guru disejajarkan dengan observasi (bobot refleksi mandiri 35% dalam indikasi awal).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-bold text-slate-800">
                Penilaian Diri — Inisiatif &amp; Keterlibatan (1–4)
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((v) => (
                  <button
                    key={v}
                    onClick={() =>
                      setActiveRecord(
                        syncCalculatedFields({ ...activeRecord, refReadinessInisiatif: v })
                      )
                    }
                    className={`flex-1 py-2 rounded-lg text-sm font-bold border cursor-pointer tabular-nums ${
                      activeRecord.refReadinessInisiatif === v
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 p-4 space-y-2">
              <p className="text-xs font-bold text-slate-800">
                Penilaian Diri — Reflektivitas &amp; Keterbukaan (1–4)
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((v) => (
                  <button
                    key={v}
                    onClick={() =>
                      setActiveRecord(
                        syncCalculatedFields({ ...activeRecord, refReadinessReflektif: v })
                      )
                    }
                    className={`flex-1 py-2 rounded-lg text-sm font-bold border cursor-pointer tabular-nums ${
                      activeRecord.refReadinessReflektif === v
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kekuatan praktik yang sudah berjalan baik
              </label>
              <textarea
                rows={3}
                value={activeRecord.refStrength}
                onChange={(e) => setActiveRecord({ ...activeRecord, refStrength: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tantangan nyata yang dihadapi di kelas
              </label>
              <textarea
                rows={3}
                value={activeRecord.refChallenge}
                onChange={(e) => setActiveRecord({ ...activeRecord, refChallenge: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kebiasaan/rutinitas yang dirasa sulit diubah
              </label>
              <textarea
                rows={3}
                value={activeRecord.refHabitHardToChange}
                onChange={(e) =>
                  setActiveRecord({ ...activeRecord, refHabitHardToChange: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dukungan yang paling dibutuhkan saat ini
              </label>
              <textarea
                rows={3}
                value={activeRecord.refSupportNeeded}
                onChange={(e) => setActiveRecord({ ...activeRecord, refSupportNeeded: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Satu perubahan kecil yang bersedia dicoba guru
            </label>
            <input
              type="text"
              value={activeRecord.refSmallExperiment}
              onChange={(e) => setActiveRecord({ ...activeRecord, refSmallExperiment: e.target.value })}
              placeholder="Contoh: Menggunakan waktu tunggu 5 detik setelah mengajukan pertanyaan pemantik"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
            />
          </div>
        </div>
      )}

      {/* STEP 3: ANALISIS KECENDERUNGAN + VERIFIKASI DIALOG */}
      {currentStep === 3 && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-600" />
                3. Analisis Kecenderungan (Indikasi Sementara)
              </h3>
              <p className="text-xs text-slate-500">
                Posisi dihitung dari Observasi (65%) + Refleksi Mandiri (35%). Wajib diverifikasi lewat dialog.
              </p>
            </div>
            <QuadrantMapSvg
              highlightId={activeRecord.id}
              points={[
                {
                  id: activeRecord.id,
                  label: activeRecord.teacherName || 'Guru',
                  x: calc.reflektifIndex,
                  y: calc.inisiatifIndex,
                  tendency: activeRecord.verifiedTendency
                }
              ]}
            />
            <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-slate-500">Inisiatif &amp; Keterlibatan (Y)</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">
                  {calc.inisiatifIndex.toFixed(2)} / 4.00
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                <p className="text-slate-500">Reflektivitas &amp; Keterbukaan (X)</p>
                <p className="text-xl font-bold text-slate-900 mt-0.5">
                  {calc.reflektifIndex.toFixed(2)} / 4.00
                </p>
              </div>
            </div>
            <div className="space-y-1.5 pt-1">
              <p className="text-xs font-semibold text-slate-700">Kesesuaian Pola Reflektif:</p>
              {(Object.keys(EMPAT_WAJAH_DEFINITIONS) as EmpatWajahId[]).map((id) => (
                <div key={id} className="flex items-center gap-2 text-xs">
                  <span className="w-36 font-medium text-slate-700">
                    {EMPAT_WAJAH_DEFINITIONS[id].label}
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${calc.patternMatchPct[id]}%`,
                        backgroundColor: METAPHOR_STYLES[id].dot
                      }}
                    />
                  </div>
                  <span className="w-10 text-right tabular-nums text-slate-600 font-semibold">
                    {calc.patternMatchPct[id]}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className={`rounded-xl border ${activeStyle.border} ${activeStyle.softBg} p-4 space-y-1`}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Indikasi Awal Berbasis Instrumen
              </p>
              <p className={`text-lg font-bold ${activeStyle.text}`}>{suggestedMeta.label}</p>
              <p className="text-xs text-slate-700">{suggestedMeta.reflectiveDescription}</p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-800">
                Status Verifikasi Dialog Profesional
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['indikasi_sementara', 'terverifikasi_dialog'] as const).map((stVal) => (
                  <button
                    key={stVal}
                    onClick={() => setActiveRecord({ ...activeRecord, verificationStatus: stVal })}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border cursor-pointer ${
                      activeRecord.verificationStatus === stVal
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {stVal === 'terverifikasi_dialog'
                      ? 'Terverifikasi Dialog'
                      : 'Masih Indikasi Sementara'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggapan / Kesepakatan Guru
              </label>
              <select
                value={activeRecord.teacherAgreement}
                onChange={(e) =>
                  setActiveRecord({
                    ...activeRecord,
                    teacherAgreement: e.target.value as EmpatWajahGuruRecord['teacherAgreement']
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
              >
                <option value="belum_dialog">Belum dilakukan dialog verifikasi</option>
                <option value="sepakat">Sepakat dengan fokus pendampingan ini</option>
                <option value="perlu_penyesuaian">Perlu penyesuaian berdasarkan konteks lapangan</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Penetapan Fokus Pendampingan Akhir (bisa disesuaikan setelah dialog)
              </label>
              <select
                value={activeRecord.verifiedTendency}
                onChange={(e) => {
                  const nextId = e.target.value as EmpatWajahId;
                  setActiveRecord({
                    ...activeRecord,
                    verifiedTendency: nextId,
                    mentoringStrategy: EMPAT_WAJAH_DEFINITIONS[nextId].mentoringStrategy
                  });
                }}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
              >
                {(Object.keys(EMPAT_WAJAH_DEFINITIONS) as EmpatWajahId[]).map((id) => (
                  <option key={id} value={id}>
                    {EMPAT_WAJAH_DEFINITIONS[id].label} — {EMPAT_WAJAH_DEFINITIONS[id].mentoringStrategy}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan Hasil Dialog Verifikasi Bersama Guru
              </label>
              <textarea
                rows={4}
                value={activeRecord.dialogNote}
                onChange={(e) => setActiveRecord({ ...activeRecord, dialogNote: e.target.value })}
                placeholder="Catat pandangan guru, klarifikasi konteks kelas, dan kesepakatan bersama..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: DIAGNOSIS AKAR MASALAH */}
      {currentStep === 4 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-600" />
                4. Diagnosis Akar Masalah (4 Faktor Sistemik)
              </h3>
              <p className="text-xs text-slate-500">
                Skala 1 = Hambatan Besar (perlu dukungan prioritas), 4 = Sangat Mendukung.
              </p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800">
              Prioritas dukungan: {calc.lowestFactor.label}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {EMPAT_WAJAH_ROOT_CAUSE_FACTORS.map((f) => {
              const val = activeRecord.rootCauseScores[f.key] || 3;
              return (
                <div key={f.key} className="rounded-xl border border-slate-200 p-4 space-y-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{f.label}</p>
                    <p className="text-xs text-slate-500">{f.helper}</p>
                  </div>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          setActiveRecord({
                            ...activeRecord,
                            rootCauseScores: { ...activeRecord.rootCauseScores, [f.key]: n }
                          })
                        }
                        className={`flex-1 py-2 rounded-lg text-xs font-bold border cursor-pointer tabular-nums ${
                          val === n
                            ? n <= 2
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={activeRecord.rootCauseNotes[f.key] || ''}
                    onChange={(e) =>
                      setActiveRecord({
                        ...activeRecord,
                        rootCauseNotes: { ...activeRecord.rootCauseNotes, [f.key]: e.target.value }
                      })
                    }
                    placeholder={`Fakta atau catatan terkait faktor ${f.label.toLowerCase()}...`}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 5: REKOMENDASI PENDAMPINGAN */}
      {currentStep === 5 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-600" />
                5. Rekomendasi Strategi Pendampingan
              </h3>
              <p className="text-xs text-slate-500">
                Disesuaikan dengan fokus <strong>{activeMeta.label}</strong> &amp; akar masalah{' '}
                <strong>{calc.lowestFactor.label}</strong>.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {onNavigateToCoaching && (
                <button
                  onClick={onNavigateToCoaching}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  Buka Coaching TIRTA
                </button>
              )}
              {onNavigateToMasda && (
                <button
                  onClick={onNavigateToMasda}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  Susun Naskah MASDA
                </button>
              )}
            </div>
          </div>

          <div className={`rounded-xl border ${activeStyle.border} ${activeStyle.softBg} p-4 space-y-2`}>
            <p className={`text-xs font-bold ${activeStyle.text}`}>
              Saran Strategi Utama untuk {activeMeta.label}: {activeMeta.mentoringStrategy}
            </p>
            <ul className="text-xs text-slate-700 list-disc pl-4 space-y-1">
              {activeMeta.recommendedActions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                setActiveRecord({
                  ...activeRecord,
                  mentoringStrategy: activeMeta.mentoringStrategy,
                  actionPlan: activeMeta.recommendedActions.join(' ')
                })
              }
              className="mt-1 text-xs font-bold px-3 py-1 rounded-md bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Gunakan Saran ke Rencana Aksi
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Strategi Pendampingan Utama
              </label>
              <input
                type="text"
                value={activeRecord.mentoringStrategy}
                onChange={(e) => setActiveRecord({ ...activeRecord, mentoringStrategy: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rencana Aktivitas Pendampingan Konkret
              </label>
              <textarea
                rows={4}
                value={activeRecord.actionPlan}
                onChange={(e) => setActiveRecord({ ...activeRecord, actionPlan: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pihak Pendukung
              </label>
              <input
                type="text"
                value={activeRecord.supportParties}
                onChange={(e) => setActiveRecord({ ...activeRecord, supportParties: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Linimasa</label>
              <input
                type="text"
                value={activeRecord.timeline}
                onChange={(e) => setActiveRecord({ ...activeRecord, timeline: e.target.value })}
                placeholder="Contoh: Januari – Maret 2027"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bukti Keberhasilan Perubahan yang Diharapkan
              </label>
              <input
                type="text"
                value={activeRecord.successEvidence}
                onChange={(e) => setActiveRecord({ ...activeRecord, successEvidence: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: MONITORING TRANSFORMASI */}
      {currentStep === 6 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              6. Monitoring Transformasi (Berbasis Bukti)
            </h3>
            <p className="text-xs text-slate-500">
              Pantau pergeseran praktik belajar guru dari waktu ke waktu secara objektif.
            </p>
          </div>

          {activeRecord.monitoringLogs.length > 0 && (
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50/40">
              <TransformationChartSvg logs={activeRecord.monitoringLogs} />
            </div>
          )}

          {/* Add new cycle entry */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-3">
            <p className="text-xs font-bold text-emerald-900">Catat Perkembangan Siklus Baru</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Label Siklus
                </label>
                <input
                  type="text"
                  value={newMonCycle}
                  onChange={(e) => setNewMonCycle(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tanggal</label>
                <input
                  type="date"
                  value={newMonDate}
                  onChange={(e) => setNewMonDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Skor Inisiatif (1–4)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="4"
                  value={newMonInisiatif}
                  onChange={(e) => setNewMonInisiatif(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Skor Reflektif (1–4)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="4"
                  value={newMonReflektif}
                  onChange={(e) => setNewMonReflektif(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs tabular-nums"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input
                type="text"
                value={newMonEvidence}
                onChange={(e) => setNewMonEvidence(e.target.value)}
                placeholder="Bukti perubahan praktik pembelajaran yang teramati *"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
              <input
                type="text"
                value={newMonReflection}
                onChange={(e) => setNewMonReflection(e.target.value)}
                placeholder="Catatan refleksi guru/pengawas"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
              />
            </div>
            <button
              type="button"
              onClick={handleAddMonitoringEntry}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Tambahkan Log Siklus
            </button>
          </div>

          {/* Existing Logs */}
          <div className="space-y-2.5">
            {activeRecord.monitoringLogs.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">
                Belum ada catatan monitoring siklus. Tambahkan log pertama untuk melihat grafik transformasi.
              </p>
            ) : (
              activeRecord.monitoringLogs.map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{log.cycleLabel}</span>
                      <span className="text-xs text-slate-500">{formatDateId(log.date)}</span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${METAPHOR_STYLES[log.tendency].badge}`}
                      >
                        {EMPAT_WAJAH_DEFINITIONS[log.tendency].label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{log.evidenceNote}</p>
                    {log.reflectionNote && (
                      <p className="text-xs text-slate-500 italic">Refleksi: {log.reflectionNote}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-bold tabular-nums shrink-0">
                    <span className="text-emerald-700">Y: {log.inisiatifScore.toFixed(2)}</span>
                    <span className="text-blue-700">X: {log.reflektifScore.toFixed(2)}</span>
                    <button
                      onClick={() =>
                        setActiveRecord({
                          ...activeRecord,
                          monitoringLogs: activeRecord.monitoringLogs.filter((m) => m.id !== log.id)
                        })
                      }
                      className="text-rose-500 hover:text-rose-700 cursor-pointer"
                      title="Hapus log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Bottom Step Controls */}
      <div className="flex items-center justify-between bg-white rounded-2xl border border-slate-200 p-4">
        <button
          onClick={() => setCurrentStep((s) => (s > 1 ? ((s - 1) as FormStep) : s))}
          disabled={currentStep === 1}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
          Tahap Sebelumnya
        </button>
        <span className="text-xs font-semibold text-slate-500 tabular-nums">
          Tahap {currentStep} / 6
        </span>
        {currentStep < 6 ? (
          <button
            onClick={() => setCurrentStep((s) => (s < 6 ? ((s + 1) as FormStep) : s))}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
          >
            Tahap Berikutnya
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            disabled={isSaving}
            onClick={() => handleSave()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Simpan &amp; Selesai
          </button>
        )}
      </div>
    </div>
  );
};
