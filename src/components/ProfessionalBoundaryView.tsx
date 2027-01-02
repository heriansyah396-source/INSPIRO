/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  Anchor,
  Plus,
  Search,
  Edit2,
  Trash2,
  Printer,
  FileDown,
  ArrowLeft,
  Save,
  Copy,
  Check,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Info,
  MessageSquareQuote
} from 'lucide-react';
import {
  AppSettings,
  BOUNDARY_BIAS_SIGNALS,
  BOUNDARY_PRINCIPLE_NOTE,
  BOUNDARY_QUADRANT_META,
  BOUNDARY_RECOVERY_PROTOCOLS,
  BOUNDARY_REFLECTION_ITEMS,
  BoundaryQuadrantId,
  BoundaryRelationTarget,
  Principal,
  ProfessionalBoundaryRecord,
  calculateBoundaryMetrics
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import { exportProfessionalBoundaryToWord } from '../utils/storage';
import { printDocumentElement } from '../utils/documentExport';

interface ProfessionalBoundaryViewProps {
  records: ProfessionalBoundaryRecord[];
  principals: Principal[];
  settings: AppSettings;
  onSaveRecord: (record: ProfessionalBoundaryRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  onNavigateToMasda?: () => void;
  onNavigateToMoralFeedback?: () => void;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type ViewMode = 'list' | 'protocols' | 'form' | 'print';

const QUADRANT_STYLES: Record<
  BoundaryQuadrantId,
  { badge: string; softBg: string; border: string; text: string; dot: string }
> = {
  hangat_berbatas: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    softBg: 'bg-emerald-50/80',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    dot: '#059669'
  },
  terlalu_akrab: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    softBg: 'bg-amber-50/80',
    border: 'border-amber-200',
    text: 'text-amber-800',
    dot: '#d97706'
  },
  kaku_berjarak: {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    softBg: 'bg-blue-50/80',
    border: 'border-blue-200',
    text: 'text-blue-700',
    dot: '#2563eb'
  },
  acuh_terputus: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    softBg: 'bg-rose-50/80',
    border: 'border-rose-200',
    text: 'text-rose-700',
    dot: '#be123c'
  }
};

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

function buildEmptyRecord(settings: AppSettings): ProfessionalBoundaryRecord {
  const now = new Date().toISOString();
  return {
    id: `pb-${Date.now()}`,
    date: todayIso(),
    schoolName: settings.schoolName || '',
    targetRole: 'Kepala Sekolah Binaan',
    targetName: '',
    visitFrequencyNote: '',
    scores: {
      'W-1': 3,
      'W-2': 3,
      'W-3': 3,
      'W-4': 3,
      'W-5': 3,
      'W-6': 3,
      'B-1': 3,
      'B-2': 3,
      'B-3': 3,
      'B-4': 3,
      'B-5': 3,
      'B-6': 3
    },
    warmthIndex: 3.0,
    boundaryIndex: 3.0,
    quadrant: 'hangat_berbatas',
    biasSignals: {
      softenedScore: false,
      chatDominated: false,
      delayedRtlNoAction: false
    },
    biasScore: 0,
    biasLevel: 'rendah',
    personalReflection: '',
    boundaryAdjustmentPlan: '',
    nextVisitCommitment: '',
    supervisorName: settings.supervisorName || '',
    supervisorNip: settings.supervisorNip || '',
    status: 'draft',
    createdAt: now,
    updatedAt: now
  };
}

/** Crisp SVG 2x2 Warmth vs Professional Boundaries Quadrant Matrix */
function BoundaryMatrixSvg({
  points,
  highlightId
}: {
  points: Array<{
    id: string;
    label: string;
    x: number; // warmth 1-4
    y: number; // boundary 1-4
    quadrant: BoundaryQuadrantId;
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

      <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#cbd5e1" strokeWidth="1.2" />
      <line x1={midX} y1={padT} x2={midX} y2={padT + plotH} stroke="#64748b" strokeDasharray="4 4" />
      <line x1={padL} y1={midY} x2={padL + plotW} y2={midY} stroke="#64748b" strokeDasharray="4 4" />

      {/* Labels */}
      <text x={padL + 10} y={padT + 18} fontSize="11" fontWeight="700" fill="#1d4ed8">
        Kaku &amp; Berjarak
      </text>
      <text x={padL + 10} y={padT + 31} fontSize="9.5" fill="#475569">
        Risiko ketakutan / kepatuhan semu
      </text>

      <text x={padL + plotW - 10} y={padT + 18} textAnchor="end" fontSize="11" fontWeight="700" fill="#047857">
        Hangat &amp; Berbatas (Ideal)
      </text>
      <text x={padL + plotW - 10} y={padT + 31} textAnchor="end" fontSize="9.5" fill="#475569">
        Dekat, aman, tegas pada standar
      </text>

      <text x={padL + 10} y={padT + plotH - 22} fontSize="11" fontWeight="700" fill="#be123c">
        Acuh / Terputus
      </text>
      <text x={padL + 10} y={padT + plotH - 9} fontSize="9.5" fill="#475569">
        Kehilangan pengaruh &amp; kepercayaan
      </text>

      <text x={padL + plotW - 10} y={padT + plotH - 22} textAnchor="end" fontSize="11" fontWeight="700" fill="#b45309">
        Terlalu Akrab Tanpa Batas
      </text>
      <text x={padL + plotW - 10} y={padT + plotH - 9} textAnchor="end" fontSize="9.5" fill="#475569">
        Bias keakraban &amp; rasa sungkan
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
        Kehangatan &amp; Kedekatan Relasi (1.0 – 4.0)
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
        Ketegasan Batas &amp; Standar (1.0 – 4.0)
      </text>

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

      {points.map((pt) => {
        const cx = toX(pt.x);
        const cy = toY(pt.y);
        const isHi = highlightId && pt.id === highlightId;
        const color = QUADRANT_STYLES[pt.quadrant].dot;
        return (
          <g key={pt.id}>
            {isHi && <circle cx={cx} cy={cy} r="13" fill={color} opacity="0.2" />}
            <circle cx={cx} cy={cy} r={isHi ? 7.5 : 6} fill={color} stroke="#ffffff" strokeWidth="2" />
            <text
              x={cx}
              y={cy - 11}
              textAnchor="middle"
              fontSize={isHi ? '10.5' : '9.5'}
              fontWeight={isHi ? '700' : '600'}
              fill="#0f172a"
            >
              {pt.label.replace(/^UPT\s+/i, '').slice(0, 18)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export const ProfessionalBoundaryView: React.FC<ProfessionalBoundaryViewProps> = ({
  records,
  principals,
  settings,
  onSaveRecord,
  onDeleteRecord,
  onNavigateToMasda,
  onNavigateToMoralFeedback,
  showToast
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeRecord, setActiveRecord] = useState<ProfessionalBoundaryRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [quadrantFilter, setQuadrantFilter] = useState('semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const stats = useMemo(() => {
    const total = records.length;
    const ideal = records.filter((r) => r.quadrant === 'hangat_berbatas').length;
    const alertCount = records.filter((r) => r.biasLevel === 'waspada' || r.biasLevel === 'tinggi').length;
    const avgBalance =
      total > 0
        ? Math.round(
            (records.reduce((acc, r) => acc + (r.warmthIndex + r.boundaryIndex) / 2, 0) / total) * 100
          ) / 100
        : 0;
    return { total, ideal, alertCount, avgBalance };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (quadrantFilter !== 'semua' && r.quadrant !== quadrantFilter) return false;
      if (!q) return true;
      return (
        r.schoolName.toLowerCase().includes(q) ||
        r.targetName.toLowerCase().includes(q) ||
        r.personalReflection.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, quadrantFilter]);

  const syncMetrics = (rec: ProfessionalBoundaryRecord): ProfessionalBoundaryRecord => {
    const m = calculateBoundaryMetrics(rec);
    return {
      ...rec,
      warmthIndex: m.warmthIndex,
      boundaryIndex: m.boundaryIndex,
      quadrant: m.quadrant,
      biasScore: m.biasScore,
      biasLevel: m.biasLevel
    };
  };

  const handleCreateNew = () => {
    setActiveRecord(syncMetrics(buildEmptyRecord(settings)));
    setViewMode('form');
  };

  const handleOpenEdit = (rec: ProfessionalBoundaryRecord) => {
    setActiveRecord({ ...rec });
    setViewMode('form');
  };

  const handleOpenPrint = (rec: ProfessionalBoundaryRecord) => {
    setActiveRecord({ ...rec });
    setViewMode('print');
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
      showToast('Kalimat Disalin', 'Skrip pemulihan batas siap digunakan secara elegan.', 'success');
    } catch {
      showToast('Gagal Menyalin', 'Silakan salin teks secara manual.', 'warning');
    }
  };

  const handleSave = async (status: 'draft' | 'selesai') => {
    if (!activeRecord) return;
    if (!activeRecord.targetName.trim()) {
      showToast('Sasaran Wajib Diisi', 'Isi nama mitra relasi (kepsek/guru/Kombel).', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      const m = calculateBoundaryMetrics(activeRecord);
      const payload: ProfessionalBoundaryRecord = {
        ...activeRecord,
        warmthIndex: m.warmthIndex,
        boundaryIndex: m.boundaryIndex,
        quadrant: m.quadrant,
        biasScore: m.biasScore,
        biasLevel: m.biasLevel,
        status,
        updatedAt: new Date().toISOString()
      };
      await onSaveRecord(payload);
      setActiveRecord(payload);
      showToast(
        'Refleksi Tersimpan',
        `Kompas Batas Profesional (${payload.schoolName}) berhasil disimpan ke Cloud.`,
        'success'
      );
      setViewMode('list');
    } finally {
      setIsSaving(false);
    }
  };

  // ==================== VIEW: PROTOCOLS ====================
  if (viewMode === 'protocols') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setViewMode('list')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Peta &amp; Daftar
          </button>
          {onNavigateToMasda && (
            <button
              onClick={onNavigateToMasda}
              className="text-xs font-semibold px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
            >
              Buka Artikulasi MASDA
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-1.5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <MessageSquareQuote className="w-5 h-5 text-emerald-600" />
            Protokol Pemulihan Batas yang Elegan
          </h2>
          <p className="text-sm text-slate-600">
            Contoh kalimat profesional untuk menjaga wibawa, disiplin agenda, dan kejujuran temuan
            tanpa merusak hubungan baik dengan sekolah binaan.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {BOUNDARY_RECOVERY_PROTOCOLS.map((prot) => (
            <div key={prot.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    {prot.contextLabel}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1.5">{prot.situation}</h3>
                </div>
                <button
                  onClick={() => handleCopyText(prot.id, prot.script)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  {copiedId === prot.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  Salin Kalimat
                </button>
              </div>
              <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed italic">
                {prot.script}
              </p>
              <p className="text-xs text-slate-500">
                <strong>Pola:</strong> {prot.masdaHint}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==================== VIEW: LIST & MATRIX ====================
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Hero */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
              <Anchor className="w-3.5 h-3.5" />
              Cermin Pengendalian Diri Pengawas
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">Kompas Batas Profesional</h2>
            <p className="text-sm text-slate-600">
              Menjaga keseimbangan antara kehangatan relasi dan ketegasan standar agar supervisi
              tetap bermartabat, objektif, dan dihormati.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setViewMode('protocols')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Protokol Kalimat
            </button>
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Refleksi Baru
            </button>
          </div>
        </div>

        {/* Landasan Refleksi */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-900">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <p>{BOUNDARY_PRINCIPLE_NOTE}</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Total Refleksi</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-0.5">Catatan pengawasan diri</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Zona Ideal</p>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">{stats.ideal}</p>
            <p className="text-xs text-slate-500 mt-0.5">Hangat &amp; berbatas profesional</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Peringatan Bias Keakraban</p>
            <p className="text-2xl font-bold text-amber-700 tabular-nums mt-1">{stats.alertCount}</p>
            <p className="text-xs text-slate-500 mt-0.5">Perlu penajaman batas</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Skor Keseimbangan</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">
              {stats.avgBalance.toFixed(2)}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Rata-rata dari skala 4.00</p>
          </div>
        </div>

        {/* Matrix & Companion Cards */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Matriks 4 Kuadran Relasi Pengawas
              </h3>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                {filteredRecords.length} catatan
              </span>
            </div>
            <BoundaryMatrixSvg
              points={filteredRecords.map((r) => ({
                id: r.id,
                label: r.schoolName,
                x: r.warmthIndex,
                y: r.boundaryIndex,
                quadrant: r.quadrant
              }))}
            />
          </div>

          <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Ringkasan 4 Zona Relasi</h3>
            <div className="space-y-2.5">
              {(Object.keys(BOUNDARY_QUADRANT_META) as BoundaryQuadrantId[]).map((qId) => {
                const m = BOUNDARY_QUADRANT_META[qId];
                const st = QUADRANT_STYLES[qId];
                return (
                  <div key={qId} className={`rounded-xl border ${st.border} ${st.softBg} p-3`}>
                    <p className={`text-xs font-bold ${st.text}`}>{m.label}</p>
                    <p className="text-[11px] text-slate-700 mt-0.5">{m.riskNote}</p>
                  </div>
                );
              })}
            </div>
            {onNavigateToMoralFeedback && (
              <button
                onClick={onNavigateToMoralFeedback}
                className="w-full text-xs font-semibold py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
              >
                Padukan dengan Refleksi 360° &amp; Pesan Moral →
              </button>
            )}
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
              placeholder="Cari sekolah, mitra relasi, atau catatan refleksi..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <select
            value={quadrantFilter}
            onChange={(e) => setQuadrantFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
          >
            <option value="semua">Semua Kuadran</option>
            {(Object.keys(BOUNDARY_QUADRANT_META) as BoundaryQuadrantId[]).map((qId) => (
              <option key={qId} value={qId}>
                {BOUNDARY_QUADRANT_META[qId].label}
              </option>
            ))}
          </select>
        </div>

        {/* Records */}
        <div className="space-y-3">
          {filteredRecords.map((rec) => {
            const qMeta = BOUNDARY_QUADRANT_META[rec.quadrant];
            const st = QUADRANT_STYLES[rec.quadrant];
            return (
              <div
                key={rec.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${st.badge}`}>
                      {qMeta.label}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                        rec.biasLevel === 'tinggi'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : rec.biasLevel === 'waspada'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {rec.biasLevel !== 'rendah' && <AlertTriangle className="w-3 h-3" />}
                      Bias Keakraban: {rec.biasLevel.toUpperCase()} ({rec.biasScore}/3)
                    </span>
                    <span className="text-xs text-slate-500">{formatDateId(rec.date)}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{rec.schoolName}</h3>
                  <p className="text-xs text-slate-600">
                    {rec.targetName} ({rec.targetRole})
                    {rec.visitFrequencyNote ? ` · ${rec.visitFrequencyNote}` : ''}
                  </p>
                  <p className="text-sm text-slate-700 line-clamp-2">{rec.personalReflection || '-'}</p>
                  <div className="flex flex-wrap gap-4 text-[11px] text-slate-500 tabular-nums pt-0.5">
                    <span>Kehangatan (X): {rec.warmthIndex.toFixed(2)}</span>
                    <span>Ketegasan Batas (Y): {rec.boundaryIndex.toFixed(2)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(rec)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleOpenPrint(rec)}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                    title="Cetak A4"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => exportProfessionalBoundaryToWord(rec, settings)}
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
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW: PRINT A4 ====================
  if (viewMode === 'print' && activeRecord) {
    const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
    const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
    const qMeta = BOUNDARY_QUADRANT_META[activeRecord.quadrant];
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
              onClick={() => exportProfessionalBoundaryToWord(activeRecord, settings)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Unduh Word
            </button>
            <button
              onClick={() =>
                printDocumentElement(
                  'printable-boundary-doc',
                  `Kompas Batas Profesional - ${activeRecord.schoolName}`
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
          id="printable-boundary-doc"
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
              Kompas Batas Profesional
            </h2>
            <p className="text-xs text-slate-600">
              Refleksi Keseimbangan Keakraban dan Wibawa Pengawas (Warmth with Boundaries)
            </p>
          </div>

          <div className="border border-amber-400 bg-amber-50 p-2.5 text-[11px] mb-5">
            <strong>Landasan Refleksi:</strong> {BOUNDARY_PRINCIPLE_NOTE}
          </div>

          <table className="w-full text-xs border-collapse mb-5">
            <tbody>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2 w-48">Satuan Pendidikan</td>
                <td className="border border-slate-700 p-2">{activeRecord.schoolName}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Mitra Relasi</td>
                <td className="border border-slate-700 p-2">
                  {activeRecord.targetName} ({activeRecord.targetRole})
                </td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Posisi Kuadran</td>
                <td className="border border-slate-700 p-2">
                  <strong>{qMeta.label}</strong> &middot; Kehangatan: {activeRecord.warmthIndex.toFixed(2)}/4 |
                  Batas: {activeRecord.boundaryIndex.toFixed(2)}/4 | Bias Keakraban:{' '}
                  <strong>{activeRecord.biasLevel.toUpperCase()}</strong> ({activeRecord.biasScore}/3)
                </td>
              </tr>
            </tbody>
          </table>

          <div className="mb-5 print-avoid-break">
            <BoundaryMatrixSvg
              highlightId={activeRecord.id}
              points={[
                {
                  id: activeRecord.id,
                  label: activeRecord.schoolName,
                  x: activeRecord.warmthIndex,
                  y: activeRecord.boundaryIndex,
                  quadrant: activeRecord.quadrant
                }
              ]}
            />
          </div>

          <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
            1. Hasil Ceklis Refleksi Diri Pengawas (12 Indikator: W-1 s.d. W-6 &amp; B-1 s.d. B-6)
          </h3>
          <table className="w-full text-[11px] border-collapse mb-5">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-700 p-1.5 text-center w-12">Kode</th>
                <th className="border border-slate-700 p-1.5 text-left w-36">Dimensi</th>
                <th className="border border-slate-700 p-1.5 text-left">Indikator Refleksi</th>
                <th className="border border-slate-700 p-1.5 text-center w-16">Skor</th>
              </tr>
            </thead>
            <tbody>
              {BOUNDARY_REFLECTION_ITEMS.map((item) => {
                const sc = activeRecord.scores[item.code] || 0;
                return (
                  <tr key={item.code}>
                    <td className="border border-slate-700 p-1.5 text-center font-bold">
                      {item.code}
                    </td>
                    <td className="border border-slate-700 p-1.5">
                      {item.axis === 'x_warmth' ? 'Kehangatan Relasi' : 'Ketegasan Batas'}
                    </td>
                    <td className="border border-slate-700 p-1.5">
                      <strong>{item.label}:</strong> {item.statement}
                    </td>
                    <td className="border border-slate-700 p-1.5 text-center font-bold tabular-nums">
                      {sc > 0 ? `${sc} / 4` : '-'}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-emerald-50 font-bold">
                <td colSpan={3} className="border border-slate-700 p-1.5">
                  Rata-rata Kehangatan &amp; Kedekatan Relasi (W-1 s.d. W-6)
                </td>
                <td className="border border-slate-700 p-1.5 text-center tabular-nums">
                  {activeRecord.warmthIndex.toFixed(2)} / 4
                </td>
              </tr>
              <tr className="bg-blue-50 font-bold">
                <td colSpan={3} className="border border-slate-700 p-1.5">
                  Rata-rata Ketegasan Batas &amp; Standar (B-1 s.d. B-6)
                </td>
                <td className="border border-slate-700 p-1.5 text-center tabular-nums">
                  {activeRecord.boundaryIndex.toFixed(2)} / 4
                </td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
            2. Detektor Sinyal Bias Keakraban (Familiarity Breeds Contempt)
          </h3>
          <table className="w-full text-[11px] border-collapse mb-5 print-avoid-break">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-700 p-1.5 text-left">Pertanyaan Deteksi Dini</th>
                <th className="border border-slate-700 p-1.5 text-center w-32">Jawaban</th>
              </tr>
            </thead>
            <tbody>
              {BOUNDARY_BIAS_SIGNALS.map((sig) => (
                <tr key={sig.key}>
                  <td className="border border-slate-700 p-1.5">
                    <div className="font-semibold">{sig.question}</div>
                    <div className="text-[10px] text-slate-600">{sig.helper}</div>
                  </td>
                  <td
                    className={`border border-slate-700 p-1.5 text-center font-bold ${
                      activeRecord.biasSignals[sig.key] ? 'bg-amber-50 text-amber-800' : ''
                    }`}
                  >
                    {activeRecord.biasSignals[sig.key] ? 'YA (Waspada)' : 'Tidak'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 className="text-xs font-bold uppercase border-b border-slate-900 pb-1 mb-2">
            3. Refleksi &amp; Rencana Penyesuaian Batas
          </h3>
          <p className="text-xs mb-2">
            <strong>Refleksi Pribadi:</strong> {activeRecord.personalReflection || '-'}
          </p>
          <p className="text-xs mb-2">
            <strong>Rencana Penyesuaian:</strong> {activeRecord.boundaryAdjustmentPlan || '-'}
          </p>
          <p className="text-xs mb-8">
            <strong>Komitmen Kunjungan Berikutnya:</strong> {activeRecord.nextVisitCommitment || '-'}
          </p>

          <div className="flex justify-end pt-4 print-avoid-break">
            <div className="text-center text-xs w-64">
              <p>
                {settings.schoolCity || 'Pangkajene'}, {formatDateId(activeRecord.date)}
              </p>
              <p className="font-bold mt-1">Pengawas Sekolah,</p>
              <div className="h-16" />
              <p className="font-bold underline">{activeRecord.supervisorName || settings.supervisorName}</p>
              <p>NIP. {activeRecord.supervisorNip || settings.supervisorNip}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW: FORM ====================
  if (!activeRecord) return null;

  const metrics = calculateBoundaryMetrics(activeRecord);
  const qMeta = BOUNDARY_QUADRANT_META[metrics.quadrant];
  const st = QUADRANT_STYLES[metrics.quadrant];

  return (
    <div className="space-y-5">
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
            type="button"
            onClick={() => handleOpenPrint(syncMetrics(activeRecord))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Pratinjau Cetak
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Draf
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave('selesai')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Simpan Refleksi
          </button>
        </div>
      </div>

      {/* Identity */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Satuan Pendidikan</label>
          <input
            type="text"
            list="pb-schools-list"
            value={activeRecord.schoolName}
            onChange={(e) => setActiveRecord({ ...activeRecord, schoolName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
          <datalist id="pb-schools-list">
            {principals.map((p) => (
              <option key={p.id} value={p.satuanPendidikan} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Peran Mitra Relasi</label>
          <select
            value={activeRecord.targetRole}
            onChange={(e) =>
              setActiveRecord({ ...activeRecord, targetRole: e.target.value as BoundaryRelationTarget })
            }
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white"
          >
            <option value="Kepala Sekolah Binaan">Kepala Sekolah Binaan</option>
            <option value="Guru Binaan">Guru Binaan</option>
            <option value="Komunitas Belajar (Kombel)">Komunitas Belajar (Kombel)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Mitra / Forum *</label>
          <input
            type="text"
            value={activeRecord.targetName}
            onChange={(e) => setActiveRecord({ ...activeRecord, targetName: e.target.value })}
            placeholder="Contoh: Kepala Sekolah / Kombel"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
          <input
            type="date"
            value={activeRecord.date}
            onChange={(e) => setActiveRecord({ ...activeRecord, date: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
        <div className="md:col-span-2 lg:col-span-4">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Catatan Intensitas Kedekatan / Frekuensi Kunjungan
          </label>
          <input
            type="text"
            value={activeRecord.visitFrequencyNote}
            onChange={(e) => setActiveRecord({ ...activeRecord, visitFrequencyNote: e.target.value })}
            placeholder="Contoh: Sangat akrab / rekan lama / kunjungan 2x sebulan"
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 space-y-4">
          {/* 12 Checklist: W-1 s.d. W-6 & B-1 s.d. B-6 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Ceklis Refleksi Diri (Skala 1 = Belum Konsisten, 4 = Sangat Konsisten)
              </h3>
              <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                Terisi{' '}
                {
                  BOUNDARY_REFLECTION_ITEMS.filter((it) => (activeRecord.scores[it.code] || 0) >= 1)
                    .length
                }
                /{BOUNDARY_REFLECTION_ITEMS.length} butir
              </span>
            </div>

            {(
              [
                {
                  axis: 'x_warmth' as const,
                  title: 'Dimensi Kehangatan & Kedekatan Relasi (W-1 s.d. W-6)',
                  titleCls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
                  labelCls: 'text-emerald-700',
                  activeBtnCls: 'bg-emerald-600 text-white border-emerald-600',
                  avg: metrics.warmthIndex
                },
                {
                  axis: 'y_boundary' as const,
                  title: 'Dimensi Ketegasan Batas & Standar (B-1 s.d. B-6)',
                  titleCls: 'text-blue-800 bg-blue-50 border-blue-200',
                  labelCls: 'text-blue-700',
                  activeBtnCls: 'bg-blue-600 text-white border-blue-600',
                  avg: metrics.boundaryIndex
                }
              ]
            ).map((group) => (
              <div key={group.axis} className="space-y-2.5">
                <div
                  className={`flex items-center justify-between px-3 py-1.5 rounded-lg border text-xs font-bold ${group.titleCls}`}
                >
                  <span>{group.title}</span>
                  <span className="tabular-nums">Rata-rata: {group.avg.toFixed(2)}</span>
                </div>
                {BOUNDARY_REFLECTION_ITEMS.filter((item) => item.axis === group.axis).map((item) => {
                  const sc = activeRecord.scores[item.code] || 0;
                  return (
                    <div
                      key={item.code}
                      className="rounded-xl border border-slate-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                            {item.code}
                          </span>
                          <span className={`text-[11px] font-semibold ${group.labelCls}`}>
                            {item.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">{item.statement}</p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        {[1, 2, 3, 4].map((v) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() =>
                              setActiveRecord(
                                syncMetrics({
                                  ...activeRecord,
                                  scores: { ...activeRecord.scores, [item.code]: v }
                                })
                              )
                            }
                            className={`w-9 h-9 rounded-lg font-bold text-xs border cursor-pointer tabular-nums ${
                              sc === v
                                ? group.activeBtnCls
                                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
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
            ))}
          </div>

          {/* 3 Bias Signals */}
          <div className="bg-white rounded-2xl border border-amber-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Detektor Cepat Bias Keakraban (Familiarity Breeds Contempt)
            </h3>
            {BOUNDARY_BIAS_SIGNALS.map((sig) => {
              const checked = activeRecord.biasSignals[sig.key];
              return (
                <button
                  key={sig.key}
                  type="button"
                  onClick={() =>
                    setActiveRecord(
                      syncMetrics({
                        ...activeRecord,
                        biasSignals: { ...activeRecord.biasSignals, [sig.key]: !checked }
                      })
                    )
                  }
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    checked ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">{sig.question}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{sig.helper}</p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-md shrink-0 ${
                      checked ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {checked ? 'YA' : 'Tidak'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Matrix + Reflection */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className={`rounded-xl border ${st.border} ${st.softBg} p-3.5 space-y-1`}>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Posisi Saat Ini
              </p>
              <p className={`text-base font-bold ${st.text}`}>{qMeta.label}</p>
              <p className="text-xs text-slate-700">{qMeta.recommendation}</p>
            </div>
            <BoundaryMatrixSvg
              highlightId={activeRecord.id}
              points={[
                {
                  id: activeRecord.id,
                  label: activeRecord.schoolName || 'Sekolah',
                  x: metrics.warmthIndex,
                  y: metrics.boundaryIndex,
                  quadrant: metrics.quadrant
                }
              ]}
            />
            <div className="grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] text-slate-500">Hangat (X)</p>
                <p className="font-bold text-slate-900">{metrics.warmthIndex.toFixed(2)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] text-slate-500">Batas (Y)</p>
                <p className="font-bold text-slate-900">{metrics.boundaryIndex.toFixed(2)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-2">
                <p className="text-[10px] text-slate-500">Bias</p>
                <p className="font-bold text-amber-700 uppercase">{metrics.biasLevel}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Refleksi Jujur Pengawas
              </label>
              <textarea
                rows={3}
                value={activeRecord.personalReflection}
                onChange={(e) => setActiveRecord({ ...activeRecord, personalReflection: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rencana Penyesuaian Batas Profesional
              </label>
              <textarea
                rows={3}
                value={activeRecord.boundaryAdjustmentPlan}
                onChange={(e) =>
                  setActiveRecord({ ...activeRecord, boundaryAdjustmentPlan: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Komitmen Kunjungan Berikutnya
              </label>
              <input
                type="text"
                value={activeRecord.nextVisitCommitment}
                onChange={(e) => setActiveRecord({ ...activeRecord, nextVisitCommitment: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
