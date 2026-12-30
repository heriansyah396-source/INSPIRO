/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  Megaphone,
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
  Mic,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Volume2,
  ListChecks,
  LayoutList
} from 'lucide-react';
import {
  AppSettings,
  MASDA_CONTEXT_OPTIONS,
  MASDA_ELEMENT_GUIDES,
  MASDA_EVIDENCE_SOURCE_OPTIONS,
  MasdaArticulationRecord,
  MasdaContext,
  MasdaEvidenceSource,
  MasdaReasonStatus,
  MasdaTargetRole,
  OBSERVATION_INDICATORS,
  Principal,
  SupervisionRecord,
  Teacher,
  buildMasdaFullNarrative,
  calculateMasdaCompleteness
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import { exportMasdaArticulationToWord } from '../utils/storage';
import { printDocumentElement } from '../utils/documentExport';

interface MasdaArticulationViewProps {
  records: MasdaArticulationRecord[];
  teachers: Teacher[];
  principals: Principal[];
  supervisions: SupervisionRecord[];
  settings: AppSettings;
  onSaveRecord: (record: MasdaArticulationRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  showToast: (title: string, message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

type ViewMode = 'list' | 'guide' | 'builder' | 'cuecard' | 'print';
type ElementKey = 'masalah' | 'alasan' | 'sumberBukti' | 'dampak' | 'aksi';

const ELEMENT_STYLES: Record<
  ElementKey,
  {
    bg: string;
    softBg: string;
    border: string;
    text: string;
    badgeBg: string;
  }
> = {
  masalah: {
    bg: 'bg-rose-600',
    softBg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-700',
    badgeBg: 'bg-rose-100 text-rose-800'
  },
  alasan: {
    bg: 'bg-amber-600',
    softBg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-800',
    badgeBg: 'bg-amber-100 text-amber-800'
  },
  sumberBukti: {
    bg: 'bg-blue-600',
    softBg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-700',
    badgeBg: 'bg-blue-100 text-blue-800'
  },
  dampak: {
    bg: 'bg-indigo-600',
    softBg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-700',
    badgeBg: 'bg-indigo-100 text-indigo-800'
  },
  aksi: {
    bg: 'bg-emerald-600',
    softBg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-700',
    badgeBg: 'bg-emerald-100 text-emerald-800'
  }
};

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildEmptyRecord(settings: AppSettings): MasdaArticulationRecord {
  const now = new Date().toISOString();
  return {
    id: `masda-${Date.now()}`,
    title: '',
    context: 'Menyampaikan hasil supervisi akademik',
    date: todayIso(),
    schoolName: settings.schoolName || '',
    targetRole: 'Guru',
    targetName: '',
    subjectOrFocus: '',
    masalah: '',
    masalahIntonation: 'Masalah utama ↑ / ... / ... ↓',
    masalahEmphasis: '',
    alasan: '',
    alasanStatus: 'dugaan',
    alasanIntonation: 'Kondisi ini diduga terjadi karena / ... ↓',
    alasanEmphasis: '',
    sumberBukti: '',
    evidenceSources: ['Hasil observasi kelas'],
    sumberBuktiIntonation: 'Berdasarkan hasil observasi / ... / ... ↓',
    sumberBuktiEmphasis: '',
    dampak: '',
    dampakIntonation: 'Jika kondisi ini terus berlangsung / maka ... ↓',
    dampakEmphasis: '',
    aksi: '',
    aksiApa: '',
    aksiSiapa: '',
    aksiKapan: '',
    aksiUkuranKeberhasilan: '',
    aksiTindakLanjut: '',
    aksiIntonation: 'Langkah prioritas yang perlu kita lakukan adalah / ... ↓',
    aksiEmphasis: '',
    supervisorName: settings.supervisorName || '',
    supervisorNip: settings.supervisorNip || '',
    supervisorRole: settings.supervisorRole || 'Pengawas Sekolah',
    status: 'draft',
    createdAt: now,
    updatedAt: now
  };
}

function IntonationDisplay({ text }: { text: string }) {
  if (!text.trim()) return null;
  const parts = text.split('/').map((p) => p.trim()).filter(Boolean);
  return (
    <div className="flex flex-wrap items-center gap-y-2 gap-x-1.5 text-sm sm:text-base leading-relaxed">
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          <span className="inline-flex items-center gap-1 rounded-md bg-white/90 border border-slate-200 px-2.5 py-1 text-slate-900 font-medium">
            {part.split(/(↑|↓)/g).map((token, tIdx) => {
              if (token === '↑') {
                return (
                  <span
                    key={tIdx}
                    className="inline-flex items-center justify-center rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 text-xs font-bold"
                    title="Intonasi naik"
                  >
                    ↑
                  </span>
                );
              }
              if (token === '↓') {
                return (
                  <span
                    key={tIdx}
                    className="inline-flex items-center justify-center rounded bg-slate-200 text-slate-800 px-1.5 py-0.5 text-xs font-bold"
                    title="Intonasi turun (mantap)"
                  >
                    ↓
                  </span>
                );
              }
              return <span key={tIdx}>{token}</span>;
            })}
          </span>
          {i < parts.length - 1 && (
            <span className="text-slate-400 font-bold text-xs px-0.5" title="Jeda sejenak">
              /
            </span>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export const MasdaArticulationView: React.FC<MasdaArticulationViewProps> = ({
  records,
  teachers,
  principals,
  supervisions,
  settings,
  onSaveRecord,
  onDeleteRecord,
  showToast
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeRecord, setActiveRecord] = useState<MasdaArticulationRecord | null>(null);
  const [activeStep, setActiveStep] = useState<ElementKey>('masalah');
  const [searchQuery, setSearchQuery] = useState('');
  const [contextFilter, setContextFilter] = useState<string>('semua');
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Cue Card state
  const [cueIndex, setCueIndex] = useState(0);
  const [showAllCueCards, setShowAllCueCards] = useState(false);
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || viewMode !== 'cuecard') return;
    const handle = window.setInterval(() => {
      setTimerSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(handle);
  }, [timerRunning, viewMode]);

  const stats = useMemo(() => {
    const total = records.length;
    const ready = records.filter((r) => r.status === 'siap').length;
    const confirmed = records.filter((r) => r.alasanStatus === 'terkonfirmasi').length;
    const avgPct =
      total > 0
        ? Math.round(
            records.reduce((acc, r) => acc + calculateMasdaCompleteness(r).percentage, 0) / total
          )
        : 0;
    return { total, ready, confirmed, avgPct };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((r) => {
      if (contextFilter !== 'semua' && r.context !== contextFilter) return false;
      if (statusFilter !== 'semua' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.targetName.toLowerCase().includes(q) ||
        r.schoolName.toLowerCase().includes(q) ||
        r.masalah.toLowerCase().includes(q) ||
        r.subjectOrFocus.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, contextFilter, statusFilter]);

  const handleCreateNew = () => {
    setActiveRecord(buildEmptyRecord(settings));
    setActiveStep('masalah');
    setViewMode('builder');
  };

  const handleOpenEdit = (record: MasdaArticulationRecord) => {
    setActiveRecord({ ...record });
    setActiveStep('masalah');
    setViewMode('builder');
  };

  const handleOpenCueCard = (record: MasdaArticulationRecord) => {
    setActiveRecord({ ...record });
    setCueIndex(0);
    setShowAllCueCards(false);
    setTimerSec(0);
    setTimerRunning(false);
    setViewMode('cuecard');
  };

  const handleOpenPrint = (record: MasdaArticulationRecord) => {
    setActiveRecord({ ...record });
    setViewMode('print');
  };

  const handleCopyNarrative = async (record: MasdaArticulationRecord) => {
    const { plainText } = buildMasdaFullNarrative(record);
    try {
      await navigator.clipboard.writeText(plainText);
      setCopiedId(record.id);
      window.setTimeout(() => setCopiedId(null), 2000);
      showToast('Naskah Disalin', 'Narasi MASDA lengkap siap ditempel atau dibacakan.', 'success');
    } catch {
      showToast('Gagal Menyalin', 'Silakan salin teks secara manual dari pratinjau.', 'warning');
    }
  };

  const handlePullFromSupervision = (supervisionId: string) => {
    if (!activeRecord || !supervisionId) return;
    const sup = supervisions.find((s) => s.id === supervisionId);
    if (!sup) return;

    const scoredIndicators = OBSERVATION_INDICATORS.map((ind) => ({
      ...ind,
      score: sup.scores[ind.id] || 0,
      note: (sup.notes[ind.id] || '').trim()
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => a.score - b.score);

    const lowest = scoredIndicators[0];
    const lowestTwo = scoredIndicators.slice(0, 2);
    const firstRtl = sup.rtl && sup.rtl.length > 0 ? sup.rtl[0] : null;

    const buktiParts: string[] = [
      `Berdasarkan hasil observasi kelas pada ${sup.identity.hariTanggal || todayIso()} (Skor akhir ${sup.finalScore}/100, kategori ${sup.category}).`
    ];
    lowestTwo.forEach((it) => {
      buktiParts.push(
        `Indikator "${it.title}" memperoleh skor ${it.score}/4${it.note ? ` (${it.note})` : ''}.`
      );
    });

    const newMasalah = lowest
      ? `Masalah utama pembelajaran yang kita temukan adalah penguatan aspek "${lowest.title}" belum berjalan optimal.`
      : activeRecord.masalah;

    const newAlasan = sup.refleksi?.kendalaSiswa
      ? `Kondisi ini diduga terjadi karena ${sup.refleksi.kendalaSiswa.trim().charAt(0).toLowerCase() + sup.refleksi.kendalaSiswa.trim().slice(1)}`
      : activeRecord.alasan;

    const newAksi = firstRtl
      ? `Langkah prioritas yang perlu kita lakukan adalah ${firstRtl.rencanaKegiatan}.`
      : sup.refleksi?.rencanaPeningkatan
      ? `Langkah prioritas yang perlu kita lakukan adalah ${sup.refleksi.rencanaPeningkatan}.`
      : activeRecord.aksi;

    setActiveRecord({
      ...activeRecord,
      linkedSupervisionId: sup.id,
      title:
        activeRecord.title ||
        `Umpan Balik Supervisi — ${sup.identity.namaGuru} (${sup.identity.mapel})`,
      context: 'Menyampaikan hasil supervisi akademik',
      schoolName: sup.identity.satuanPendidikan || activeRecord.schoolName,
      targetRole: 'Guru',
      targetId: sup.teacherId,
      targetName: sup.identity.namaGuru || activeRecord.targetName,
      subjectOrFocus: `${sup.identity.mapel} / ${sup.identity.kelasSemester}${sup.identity.materiPokok ? ` — ${sup.identity.materiPokok}` : ''}`,
      masalah: newMasalah,
      alasan: newAlasan,
      alasanStatus: 'dugaan',
      sumberBukti: buktiParts.join(' '),
      evidenceSources: ['Hasil observasi kelas', 'Hasil refleksi guru dan murid'],
      dampak:
        activeRecord.dampak ||
        (lowest
          ? `Jika kondisi ini terus berlangsung, maka ketercapaian pemahaman murid pada aspek "${lowest.title}" berpotensi kurang optimal.`
          : ''),
      aksi: newAksi,
      aksiApa: firstRtl?.rencanaKegiatan || activeRecord.aksiApa,
      aksiSiapa: `${sup.identity.namaGuru} (Guru) didampingi ${settings.supervisorName || 'Pengawas/Kepala Sekolah'}`,
      aksiKapan: firstRtl?.waktuTarget || activeRecord.aksiKapan,
      aksiUkuranKeberhasilan: firstRtl?.kriteriaKeberhasilan || activeRecord.aksiUkuranKeberhasilan
    });
    showToast(
      'Data Supervisi Ditarik',
      `Fakta dari supervisi ${sup.identity.namaGuru} berhasil dimasukkan ke draf MASDA.`,
      'info'
    );
  };

  const handleToggleEvidenceSource = (src: MasdaEvidenceSource) => {
    if (!activeRecord) return;
    const exists = activeRecord.evidenceSources.includes(src);
    const next = exists
      ? activeRecord.evidenceSources.filter((s) => s !== src)
      : [...activeRecord.evidenceSources, src];
    setActiveRecord({ ...activeRecord, evidenceSources: next });
  };

  const handleComposeAksiFromFourFields = () => {
    if (!activeRecord) return;
    const parts: string[] = [];
    if (activeRecord.aksiApa.trim()) {
      parts.push(`Langkah prioritas yang perlu kita lakukan adalah ${activeRecord.aksiApa.trim().replace(/\.$/, '')}.`);
    }
    if (activeRecord.aksiSiapa.trim()) {
      parts.push(`Pelaksanaannya melibatkan ${activeRecord.aksiSiapa.trim().replace(/\.$/, '')}.`);
    }
    if (activeRecord.aksiKapan.trim()) {
      parts.push(`Waktu pelaksanaan: ${activeRecord.aksiKapan.trim().replace(/\.$/, '')}.`);
    }
    if (activeRecord.aksiUkuranKeberhasilan.trim()) {
      parts.push(`Keberhasilan diukur dari ${activeRecord.aksiUkuranKeberhasilan.trim().replace(/\.$/, '')}.`);
    }
    if (parts.length === 0) {
      showToast('Belum Ada Rincian', 'Isi dulu minimal kolom "Apa yang dilakukan".', 'warning');
      return;
    }
    setActiveRecord({ ...activeRecord, aksi: parts.join(' ') });
    showToast('Kalimat Aksi Disusun', 'Teks utama bagian Aksi diperbarui dari 4 rincian wajib.', 'success');
  };

  const handleSave = async (targetStatus: 'draft' | 'siap') => {
    if (!activeRecord) return;
    if (!activeRecord.title.trim()) {
      showToast('Judul Wajib Diisi', 'Tuliskan judul singkat naskah MASDA terlebih dahulu.', 'warning');
      return;
    }
    if (!activeRecord.targetName.trim()) {
      showToast('Sasaran Wajib Diisi', 'Isi nama guru, kepala sekolah, atau nama forum pembinaan.', 'warning');
      return;
    }

    setIsSaving(true);
    try {
      const payload: MasdaArticulationRecord = {
        ...activeRecord,
        status: targetStatus,
        updatedAt: new Date().toISOString()
      };
      await onSaveRecord(payload);
      setActiveRecord(payload);
      showToast(
        targetStatus === 'siap' ? 'Naskah Siap Disampaikan' : 'Draf Tersimpan',
        `"${payload.title}" berhasil disimpan ke perangkat dan Cloud.`,
        'success'
      );
      setViewMode('list');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrintNow = () => {
    const ok = printDocumentElement(
      'printable-masda-doc',
      activeRecord ? `Artikulasi MASDA - ${activeRecord.title}` : 'Artikulasi MASDA'
    );
    if (!ok) {
      showToast('Siap Dicetak', 'Membuka dialog cetak dokumen.', 'info');
    }
  };

  // ==================== VIEW: LIST ====================
  if (viewMode === 'list') {
    return (
      <div className="space-y-6">
        {/* Top Hero Strip */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                <Megaphone className="w-3.5 h-3.5" />
                Rumus Master Artikulasi
              </span>
              <span className="text-xs font-medium text-slate-500">
                Masalah &middot; Alasan &middot; Sumber Bukti &middot; Dampak &middot; Aksi
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">
              Susun pembicaraan pengawas yang tajam, berbasis bukti, dan solutif
            </h2>
            <p className="text-sm text-slate-600">
              Gunakan MASDA agar umpan balik tidak berputar-putar, tidak melompat-lompat, dan selalu
              disertai fakta serta panduan intonasi saat berbicara di depan guru, kepala sekolah, atau
              forum pembinaan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => setViewMode('guide')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Panduan Rumus
            </button>
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Buat Naskah MASDA
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Total Naskah</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-0.5">Arsip artikulasi tersimpan</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Siap Disampaikan</p>
            <p className="text-2xl font-bold text-emerald-700 tabular-nums mt-1">{stats.ready}</p>
            <p className="text-xs text-slate-500 mt-0.5">Lengkap &amp; siap dipaparkan</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Alasan Terkonfirmasi</p>
            <p className="text-2xl font-bold text-blue-700 tabular-nums mt-1">{stats.confirmed}</p>
            <p className="text-xs text-slate-500 mt-0.5">Sudah diverifikasi lapangan</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-500">Rata-rata Kelengkapan</p>
            <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.avgPct}%</p>
            <p className="text-xs text-slate-500 mt-0.5">5 unsur + 4 rincian aksi</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, guru/kepsek, sekolah, atau inti masalah..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>
          <select
            value={contextFilter}
            onChange={(e) => setContextFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="semua">Semua Konteks</option>
            {MASDA_CONTEXT_OPTIONS.map((ctx) => (
              <option key={ctx} value={ctx}>
                {ctx}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
          >
            <option value="semua">Semua Status</option>
            <option value="siap">Siap Disampaikan</option>
            <option value="draft">Draf</option>
          </select>
        </div>

        {/* Records List */}
        {filteredRecords.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
            <Megaphone className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Belum ada naskah MASDA yang cocok</p>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Mulai buat naskah pertama Anda atau tarik otomatis fakta dari hasil supervisi akademik
              yang sudah tercatat di INSPIRO.
            </p>
            <button
              onClick={handleCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Buat Naskah Baru
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredRecords.map((rec) => {
              const comp = calculateMasdaCompleteness(rec);
              return (
                <div
                  key={rec.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                          rec.status === 'siap'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {rec.status === 'siap' ? 'Siap Disampaikan' : 'Draf'}
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                          rec.alasanStatus === 'terkonfirmasi'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        Alasan: {rec.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'}
                      </span>
                      <span className="text-xs text-slate-500">{formatDateId(rec.date)}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 truncate">{rec.title}</h3>
                    <p className="text-xs text-slate-600">
                      <span className="font-semibold text-slate-800">{rec.targetName}</span> ({rec.targetRole})
                      &middot; {rec.schoolName} &middot; {rec.context}
                    </p>
                    <p className="text-sm text-slate-600 line-clamp-2">{rec.masalah}</p>

                    <div className="flex items-center gap-3 pt-1">
                      <div className="flex items-center gap-1">
                        {(['masalah', 'alasan', 'sumberBukti', 'dampak', 'aksi'] as ElementKey[]).map(
                          (k, i) => {
                            const letter = ['M', 'A', 'S', 'D', 'A'][i];
                            const filled =
                              k === 'aksi'
                                ? Boolean(rec.aksi.trim() || rec.aksiApa.trim())
                                : Boolean(rec[k].trim());
                            return (
                              <span
                                key={k}
                                className={`w-6 h-6 rounded text-[11px] font-bold flex items-center justify-center ${
                                  filled
                                    ? `${ELEMENT_STYLES[k].bg} text-white`
                                    : 'bg-slate-100 text-slate-400 border border-slate-200'
                                }`}
                              >
                                {letter}
                              </span>
                            );
                          }
                        )}
                      </div>
                      <span className="text-xs font-semibold text-slate-500 tabular-nums">
                        Kelengkapan {comp.percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleOpenCueCard(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      Cue Card
                    </button>
                    <button
                      onClick={() => handleOpenEdit(rec)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleCopyNarrative(rec)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      title="Salin Narasi Lengkap"
                    >
                      {copiedId === rec.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => handleOpenPrint(rec)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      title="Cetak A4"
                    >
                      <Printer className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => exportMasdaArticulationToWord(rec, settings)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                      title="Unduh Word (.doc)"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteRecord(rec.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==================== VIEW: GUIDE ====================
  if (viewMode === 'guide') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setViewMode('list')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Daftar Naskah
          </button>
          <button
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Terapkan ke Naskah Baru
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Panduan Resmi
            </p>
            <h2 className="text-xl font-bold text-slate-900 mt-1">
              MASDA: Rumus Master Artikulasi Pengawas Sekolah
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-3xl">
              MASDA adalah rumus praktis untuk menyusun pembicaraan agar pengawas sekolah tidak
              berputar-putar, tidak melompat-lompat, dan tidak memberikan rekomendasi tanpa dasar.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
            {MASDA_CONTEXT_OPTIONS.map((ctx) => (
              <div
                key={ctx}
                className="flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-700"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{ctx}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
            {MASDA_ELEMENT_GUIDES.map((g) => {
              const st = ELEMENT_STYLES[g.key];
              return (
                <div
                  key={g.key}
                  className={`rounded-xl border ${st.border} ${st.softBg} p-3.5 text-center`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg ${st.bg} text-white font-bold text-lg flex items-center justify-center mx-auto`}
                  >
                    {g.letter}
                  </div>
                  <p className="font-bold text-slate-900 text-sm mt-2">{g.label}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5">{g.shortQuestion}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {MASDA_ELEMENT_GUIDES.map((g, idx) => {
            const st = ELEMENT_STYLES[g.key];
            return (
              <div key={g.key} className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl ${st.bg} text-white font-bold text-lg flex items-center justify-center shrink-0`}
                  >
                    {g.letter}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">
                      {idx + 1}. {g.letter} — {g.label.toUpperCase()}
                    </h3>
                    <p className="text-sm text-slate-600">{g.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Pertanyaan Kunci
                    </p>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {g.keyQuestions.map((q) => (
                        <li key={q}>{q}</li>
                      ))}
                    </ul>
                    <p className="text-xs font-semibold text-slate-800 pt-2">
                      Pola kalimat:{' '}
                      <span className="font-normal text-slate-600 italic">{g.sentenceStarter}</span>
                    </p>
                    {g.confirmedStarter && (
                      <p className="text-xs font-semibold text-slate-800">
                        Jika sudah terkonfirmasi:{' '}
                        <span className="font-normal text-slate-600 italic">
                          {g.confirmedStarter}
                        </span>
                      </p>
                    )}
                  </div>

                  <div className={`rounded-xl border ${st.border} ${st.softBg} p-4 space-y-2.5`}>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Contoh &amp; Panduan Intonasi
                    </p>
                    <p className="text-sm text-slate-800 italic">“{g.example}”</p>
                    <div className="pt-1">
                      <IntonationDisplay text={g.defaultIntonation} />
                    </div>
                    <p className="text-xs text-slate-700">
                      <strong>Penekanan:</strong> {g.emphasisTip}
                    </p>
                    <p className="text-xs font-semibold text-slate-900 bg-white/80 border border-slate-200 rounded-lg px-3 py-1.5">
                      Prinsip: {g.principle}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW: CUE CARD (SPEAKER MODE) ====================
  if (viewMode === 'cuecard' && activeRecord) {
    const narrative = buildMasdaFullNarrative(activeRecord);
    const cueItems = [
      {
        guide: MASDA_ELEMENT_GUIDES[0],
        text: narrative.mText,
        intonation: activeRecord.masalahIntonation || MASDA_ELEMENT_GUIDES[0].defaultIntonation,
        emphasis: activeRecord.masalahEmphasis || MASDA_ELEMENT_GUIDES[0].emphasisTip,
        badge: 'Fokus Tunggal'
      },
      {
        guide: MASDA_ELEMENT_GUIDES[1],
        text: narrative.aReasonText,
        intonation: activeRecord.alasanIntonation || MASDA_ELEMENT_GUIDES[1].defaultIntonation,
        emphasis: activeRecord.alasanEmphasis || MASDA_ELEMENT_GUIDES[1].emphasisTip,
        badge: activeRecord.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'
      },
      {
        guide: MASDA_ELEMENT_GUIDES[2],
        text: narrative.sText,
        intonation: activeRecord.sumberBuktiIntonation || MASDA_ELEMENT_GUIDES[2].defaultIntonation,
        emphasis: activeRecord.sumberBuktiEmphasis || 'Perlambat tempo saat menyebut angka',
        badge:
          activeRecord.evidenceSources.length > 0
            ? activeRecord.evidenceSources.join(' · ')
            : 'Bukti Lapangan'
      },
      {
        guide: MASDA_ELEMENT_GUIDES[3],
        text: narrative.dText,
        intonation: activeRecord.dampakIntonation || MASDA_ELEMENT_GUIDES[3].defaultIntonation,
        emphasis: activeRecord.dampakEmphasis || MASDA_ELEMENT_GUIDES[3].emphasisTip,
        badge: 'Serius, Tidak Menakut-nakuti'
      },
      {
        guide: MASDA_ELEMENT_GUIDES[4],
        text: narrative.aActionText,
        intonation: activeRecord.aksiIntonation || MASDA_ELEMENT_GUIDES[4].defaultIntonation,
        emphasis: activeRecord.aksiEmphasis || MASDA_ELEMENT_GUIDES[4].emphasisTip,
        badge: 'Nada Optimistis & Mengajak'
      }
    ];

    const current = cueItems[cueIndex];
    const currentStyle = ELEMENT_STYLES[current.guide.key];

    return (
      <div className="space-y-5 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setTimerRunning(false);
                setViewMode('list');
              }}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Keluar
            </button>
            <div className="h-5 w-px bg-slate-200 hidden sm:block" />
            <div className="hidden sm:block">
              <p className="text-xs font-bold text-slate-900 truncate max-w-xs">
                {activeRecord.title}
              </p>
              <p className="text-[11px] text-slate-500">
                {activeRecord.targetName} &middot; {activeRecord.schoolName}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Stopwatch */}
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-100 border border-slate-200 px-3 py-1.5">
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                {formatTimer(timerSec)}
              </span>
              <button
                onClick={() => setTimerRunning((v) => !v)}
                className="text-slate-700 hover:text-emerald-700 cursor-pointer"
                title={timerRunning ? 'Jeda Timer' : 'Mulai Latihan'}
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSec(0);
                }}
                className="text-slate-500 hover:text-slate-800 cursor-pointer"
                title="Reset Timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={() => setShowAllCueCards((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <LayoutList className="w-3.5 h-3.5" />
              {showAllCueCards ? 'Mode Kartu Satuan' : 'Tampilkan Semua'}
            </button>

            <button
              onClick={() => handleCopyNarrative(activeRecord)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              Salin
            </button>
          </div>
        </div>

        {/* Stepper pills */}
        {!showAllCueCards && (
          <div className="grid grid-cols-5 gap-2">
            {cueItems.map((item, idx) => {
              const st = ELEMENT_STYLES[item.guide.key];
              const isAct = idx === cueIndex;
              return (
                <button
                  key={item.guide.key}
                  onClick={() => setCueIndex(idx)}
                  className={`rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer ${
                    isAct
                      ? `${st.bg} text-white border-transparent shadow-sm`
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="text-base font-bold leading-none">{item.guide.letter}</div>
                  <div className={`text-[11px] mt-1 font-medium ${isAct ? 'text-white/90' : 'text-slate-500'}`}>
                    {item.guide.label}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Cue Card or All Flow */}
        {!showAllCueCards ? (
          <div className={`bg-white rounded-2xl border-2 ${currentStyle.border} p-6 sm:p-8 space-y-6 shadow-sm`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl ${currentStyle.bg} text-white text-2xl font-bold flex items-center justify-center`}
                >
                  {current.guide.letter}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">{current.guide.label}</h3>
                  <p className="text-xs text-slate-500">{current.guide.shortQuestion}</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-md ${currentStyle.badgeBg}`}>
                {current.badge}
              </span>
            </div>

            <div className="text-xl sm:text-2xl font-semibold text-slate-900 leading-relaxed">
              “{current.text}”
            </div>

            <div className={`rounded-xl border ${currentStyle.border} ${currentStyle.softBg} p-4 space-y-3`}>
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                <Volume2 className="w-4 h-4" />
                Panduan Intonasi &amp; Tempo
              </div>
              <IntonationDisplay text={current.intonation} />
              <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-700 pt-1">
                <span>
                  <strong>Penekanan:</strong> {current.emphasis}
                </span>
                <span>
                  <strong>Nada:</strong> {current.guide.toneTip}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => setCueIndex((i) => Math.max(0, i - 1))}
                disabled={cueIndex === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                Langkah {cueIndex + 1} / 5
              </span>
              <button
                onClick={() => setCueIndex((i) => Math.min(4, i + 1))}
                disabled={cueIndex === 4}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {cueItems.map((item) => {
              const st = ELEMENT_STYLES[item.guide.key];
              return (
                <div key={item.guide.key} className={`bg-white rounded-2xl border ${st.border} p-5 space-y-3`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-8 h-8 rounded-lg ${st.bg} text-white font-bold flex items-center justify-center`}
                      >
                        {item.guide.letter}
                      </span>
                      <h4 className="font-bold text-slate-900">{item.guide.label}</h4>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md ${st.badgeBg}`}>
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
                    “{item.text}”
                  </p>
                  <div className={`rounded-lg ${st.softBg} border ${st.border} p-3`}>
                    <IntonationDisplay text={item.intonation} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ==================== VIEW: PRINT A4 ====================
  if (viewMode === 'print' && activeRecord) {
    const narrative = buildMasdaFullNarrative(activeRecord);
    const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
    const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 p-4 print:hidden">
          <button
            onClick={() => setViewMode('list')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportMasdaArticulationToWord(activeRecord, settings)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              <FileDown className="w-4 h-4" />
              Unduh Word
            </button>
            <button
              onClick={handlePrintNow}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / Simpan PDF
            </button>
          </div>
        </div>

        <div
          id="printable-masda-doc"
          className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 max-w-4xl mx-auto text-slate-900 shadow-sm"
        >
          {/* Kop Surat */}
          <div className="flex items-center justify-between border-b-4 border-double border-slate-900 pb-4 mb-6">
            <img src={logoLeft} alt="Logo Instansi" className="w-16 h-16 object-contain" />
            <div className="text-center flex-1 px-4">
              <p className="text-xs font-bold uppercase tracking-wider">
                {settings.governmentAgency || 'DINAS PENDIDIKAN DAN KEBUDAYAAN'}
              </p>
              <h1 className="text-lg font-extrabold uppercase tracking-wide">
                PENGAWAS SEKOLAH PEMBINA
              </h1>
              <p className="text-xs text-slate-600">
                {settings.schoolAddress || settings.schoolCity || ''}
              </p>
            </div>
            <img src={logoRight} alt="Logo Pendidikan" className="w-16 h-16 object-contain" />
          </div>

          <div className="text-center mb-6">
            <h2 className="text-base font-bold uppercase underline underline-offset-4">
              Naskah Artikulasi Profesional Pengawas Sekolah (MASDA)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Masalah &middot; Alasan &middot; Sumber Bukti &middot; Dampak &middot; Aksi
            </p>
          </div>

          <table className="w-full text-xs border-collapse mb-6">
            <tbody>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2 w-44">Judul Naskah</td>
                <td className="border border-slate-700 p-2">{activeRecord.title}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Konteks Penggunaan</td>
                <td className="border border-slate-700 p-2">{activeRecord.context}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Satuan Pendidikan</td>
                <td className="border border-slate-700 p-2">{activeRecord.schoolName}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Sasaran Komunikasi</td>
                <td className="border border-slate-700 p-2">
                  {activeRecord.targetName} ({activeRecord.targetRole})
                </td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Mapel / Fokus Bahasan</td>
                <td className="border border-slate-700 p-2">{activeRecord.subjectOrFocus || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Tanggal</td>
                <td className="border border-slate-700 p-2">{formatDateId(activeRecord.date)}</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-sm font-bold uppercase mb-2 border-b border-slate-900 pb-1">
            A. Matriks Penerapan Rumus MASDA
          </h3>
          <table className="w-full text-xs border-collapse mb-6">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-700 p-2 text-left w-36">Unsur</th>
                <th className="border border-slate-700 p-2 text-left">Isi Argumentasi</th>
                <th className="border border-slate-700 p-2 text-left w-56">Panduan Intonasi</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-700 p-2 font-bold">M — Masalah</td>
                <td className="border border-slate-700 p-2">{activeRecord.masalah || '-'}</td>
                <td className="border border-slate-700 p-2">{activeRecord.masalahIntonation || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 p-2 font-bold">
                  A — Alasan
                  <div className="font-normal text-[11px] text-slate-600">
                    ({activeRecord.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'})
                  </div>
                </td>
                <td className="border border-slate-700 p-2">{activeRecord.alasan || '-'}</td>
                <td className="border border-slate-700 p-2">{activeRecord.alasanIntonation || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 p-2 font-bold">S — Sumber Bukti</td>
                <td className="border border-slate-700 p-2">
                  {activeRecord.sumberBukti || '-'}
                  {activeRecord.evidenceSources.length > 0 && (
                    <div className="text-[11px] text-slate-600 mt-1">
                      Sumber: {activeRecord.evidenceSources.join(', ')}
                    </div>
                  )}
                </td>
                <td className="border border-slate-700 p-2">{activeRecord.sumberBuktiIntonation || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 p-2 font-bold">D — Dampak</td>
                <td className="border border-slate-700 p-2">{activeRecord.dampak || '-'}</td>
                <td className="border border-slate-700 p-2">{activeRecord.dampakIntonation || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 p-2 font-bold">A — Aksi</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksi || '-'}</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiIntonation || '-'}</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-sm font-bold uppercase mb-2 border-b border-slate-900 pb-1">
            B. Rincian Rencana Aksi (4 Pertanyaan Wajib)
          </h3>
          <table className="w-full text-xs border-collapse mb-6">
            <tbody>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2 w-52">Apa yang dilakukan?</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiApa || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Siapa yang melakukan?</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiSiapa || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Kapan dilaksanakan?</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiKapan || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Bagaimana keberhasilan diukur?</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiUkuranKeberhasilan || '-'}</td>
              </tr>
              <tr>
                <td className="border border-slate-700 bg-slate-50 font-bold p-2">Tindak lanjut berikutnya</td>
                <td className="border border-slate-700 p-2">{activeRecord.aksiTindakLanjut || '-'}</td>
              </tr>
            </tbody>
          </table>

          <h3 className="text-sm font-bold uppercase mb-2 border-b border-slate-900 pb-1">
            C. Narasi Profesional Lengkap
          </h3>
          <div className="space-y-2 text-xs leading-relaxed mb-10">
            <div className="border border-slate-300 bg-slate-50 p-2.5">
              <strong>M — Masalah:</strong> {narrative.mText}
            </div>
            <div className="border border-slate-300 bg-slate-50 p-2.5">
              <strong>
                A — Alasan ({activeRecord.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'}):
              </strong>{' '}
              {narrative.aReasonText}
            </div>
            <div className="border border-slate-300 bg-slate-50 p-2.5">
              <strong>S — Sumber Bukti:</strong> {narrative.sText}
            </div>
            <div className="border border-slate-300 bg-slate-50 p-2.5">
              <strong>D — Dampak:</strong> {narrative.dText}
            </div>
            <div className="border border-slate-300 bg-slate-50 p-2.5">
              <strong>A — Aksi:</strong> {narrative.aActionText}
            </div>
          </div>

          <div className="flex justify-end pt-4 print-avoid-break">
            <div className="text-center text-xs w-64">
              <p>
                {settings.schoolCity || 'Pangkajene'}, {formatDateId(activeRecord.date)}
              </p>
              <p className="font-bold mt-1">{activeRecord.supervisorRole || 'Pengawas Sekolah'},</p>
              <div className="h-16" />
              <p className="font-bold underline">
                {activeRecord.supervisorName || settings.supervisorName || '................................'}
              </p>
              <p>NIP. {activeRecord.supervisorNip || settings.supervisorNip || '-'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==================== VIEW: BUILDER ====================
  if (!activeRecord) return null;

  const activeGuide = MASDA_ELEMENT_GUIDES.find((g) => g.key === activeStep) || MASDA_ELEMENT_GUIDES[0];
  const activeStyle = ELEMENT_STYLES[activeStep];
  const narrative = buildMasdaFullNarrative(activeRecord);
  const comp = calculateMasdaCompleteness(activeRecord);

  const intonationFieldMap: Record<ElementKey, keyof MasdaArticulationRecord> = {
    masalah: 'masalahIntonation',
    alasan: 'alasanIntonation',
    sumberBukti: 'sumberBuktiIntonation',
    dampak: 'dampakIntonation',
    aksi: 'aksiIntonation'
  };
  const emphasisFieldMap: Record<ElementKey, keyof MasdaArticulationRecord> = {
    masalah: 'masalahEmphasis',
    alasan: 'alasanEmphasis',
    sumberBukti: 'sumberBuktiEmphasis',
    dampak: 'dampakEmphasis',
    aksi: 'aksiEmphasis'
  };

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => setViewMode('list')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Daftar
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 tabular-nums mr-1">
            Kelengkapan: {comp.percentage}%
          </span>
          <button
            onClick={() => setViewMode('cuecard')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <Mic className="w-3.5 h-3.5" />
            Pratinjau Cue Card
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            Simpan Draf
          </button>
          <button
            disabled={isSaving}
            onClick={() => handleSave('siap')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Simpan &amp; Tandai Siap
          </button>
        </div>
      </div>

      {/* Metadata + Auto Pull */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Identitas Naskah &amp; Konteks</h3>
            <p className="text-xs text-slate-500">
              Tentukan satu fokus utama pembicaraan agar komunikasi lebih tajam.
            </p>
          </div>
          {supervisions.length > 0 && (
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              <select
                defaultValue=""
                onChange={(e) => {
                  handlePullFromSupervision(e.target.value);
                  e.target.value = '';
                }}
                className="px-3 py-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                <option value="">Tarik Otomatis dari Hasil Supervisi...</option>
                {supervisions.slice(0, 20).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.identity.namaGuru} — {s.identity.mapel} ({s.finalScore})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Naskah MASDA *
            </label>
            <input
              type="text"
              maxLength={240}
              value={activeRecord.title}
              onChange={(e) => setActiveRecord({ ...activeRecord, title: e.target.value })}
              placeholder="Contoh: Umpan Balik Partisipasi Aktif Murid Kelas V"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal</label>
            <input
              type="date"
              value={activeRecord.date}
              onChange={(e) => setActiveRecord({ ...activeRecord, date: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Konteks Penggunaan
            </label>
            <select
              value={activeRecord.context}
              onChange={(e) =>
                setActiveRecord({ ...activeRecord, context: e.target.value as MasdaContext })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            >
              {MASDA_CONTEXT_OPTIONS.map((ctx) => (
                <option key={ctx} value={ctx}>
                  {ctx}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Sasaran Komunikasi
            </label>
            <select
              value={activeRecord.targetRole}
              onChange={(e) =>
                setActiveRecord({
                  ...activeRecord,
                  targetRole: e.target.value as MasdaTargetRole
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            >
              <option value="Guru">Guru</option>
              <option value="Kepala Sekolah">Kepala Sekolah</option>
              <option value="Forum Pembinaan">Forum Pembinaan</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nama Sasaran / Forum *
            </label>
            <input
              type="text"
              maxLength={150}
              list="masda-targets-datalist"
              value={activeRecord.targetName}
              onChange={(e) => {
                const val = e.target.value;
                const matchedTeacher = teachers.find((t) => t.nama === val);
                const matchedPrincipal = principals.find((p) => p.nama === val);
                setActiveRecord({
                  ...activeRecord,
                  targetName: val,
                  schoolName:
                    matchedTeacher?.satuanPendidikan ||
                    matchedPrincipal?.satuanPendidikan ||
                    activeRecord.schoolName
                });
              }}
              placeholder="Pilih atau ketik nama..."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <datalist id="masda-targets-datalist">
              {teachers.map((t) => (
                <option key={t.id} value={t.nama} />
              ))}
              {principals.map((p) => (
                <option key={p.id} value={p.nama} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Satuan Pendidikan
            </label>
            <input
              type="text"
              maxLength={200}
              value={activeRecord.schoolName}
              onChange={(e) => setActiveRecord({ ...activeRecord, schoolName: e.target.value })}
              placeholder="Nama sekolah binaan"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Mapel / Kelas / Fokus Bahasan
            </label>
            <input
              type="text"
              maxLength={220}
              value={activeRecord.subjectOrFocus}
              onChange={(e) => setActiveRecord({ ...activeRecord, subjectOrFocus: e.target.value })}
              placeholder="Contoh: IPAS / Kelas V — Partisipasi aktif dalam diskusi"
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>
        </div>
      </div>

      {/* Main Builder Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          {/* 5 Step Selector */}
          <div className="grid grid-cols-5 gap-2">
            {MASDA_ELEMENT_GUIDES.map((g) => {
              const st = ELEMENT_STYLES[g.key];
              const isAct = activeStep === g.key;
              const isFilled =
                g.key === 'aksi'
                  ? Boolean(activeRecord.aksi.trim() || activeRecord.aksiApa.trim())
                  : Boolean(activeRecord[g.key].trim());
              return (
                <button
                  key={g.key}
                  onClick={() => setActiveStep(g.key)}
                  className={`rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer relative ${
                    isAct
                      ? `${st.bg} text-white border-transparent shadow-sm`
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-1">
                    <span className="text-base font-bold leading-none">{g.letter}</span>
                    {isFilled && !isAct && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </div>
                  <div
                    className={`text-[11px] font-medium mt-1 truncate ${
                      isAct ? 'text-white/90' : 'text-slate-500'
                    }`}
                  >
                    {g.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Element Editor Card */}
          <div className={`bg-white rounded-2xl border ${activeStyle.border} p-5 sm:p-6 space-y-5`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl ${activeStyle.bg} text-white font-bold text-lg flex items-center justify-center shrink-0`}
                >
                  {activeGuide.letter}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {activeGuide.letter} — {activeGuide.label}
                  </h3>
                  <p className="text-xs text-slate-500">{activeGuide.shortQuestion}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    const starter =
                      activeStep === 'alasan' &&
                      activeRecord.alasanStatus === 'terkonfirmasi' &&
                      activeGuide.confirmedStarter
                        ? activeGuide.confirmedStarter.replace('...', '')
                        : activeGuide.sentenceStarter.replace('...', '');
                    setActiveRecord({
                      ...activeRecord,
                      [activeStep]: activeRecord[activeStep]
                        ? `${activeRecord[activeStep]}\n${starter}`
                        : starter
                    });
                  }}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  + Pola Kalimat
                </button>
                <button
                  onClick={() => {
                    setActiveRecord({
                      ...activeRecord,
                      [activeStep]: activeGuide.example,
                      [intonationFieldMap[activeStep]]: activeGuide.defaultIntonation,
                      [emphasisFieldMap[activeStep]]: activeGuide.emphasisTip
                    });
                  }}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                >
                  Isi Contoh
                </button>
              </div>
            </div>

            {/* Key Questions + Principle */}
            <div className={`rounded-xl ${activeStyle.softBg} border ${activeStyle.border} p-4 space-y-2`}>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Pertanyaan Kunci
              </p>
              <ul className="text-xs text-slate-700 space-y-1 list-disc pl-4">
                {activeGuide.keyQuestions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <p className="text-xs text-slate-800 pt-1">
                <strong>Prinsip:</strong> {activeGuide.principle}
              </p>
            </div>

            {/* Special toggle for Alasan */}
            {activeStep === 'alasan' && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-700 mr-1">Status Penyebab:</span>
                {(['dugaan', 'terkonfirmasi'] as MasdaReasonStatus[]).map((stVal) => (
                  <button
                    key={stVal}
                    onClick={() => setActiveRecord({ ...activeRecord, alasanStatus: stVal })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      activeRecord.alasanStatus === stVal
                        ? 'bg-amber-600 text-white border-amber-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {stVal === 'dugaan' ? 'Masih Dugaan' : 'Sudah Terkonfirmasi'}
                  </button>
                ))}
                <span className="text-[11px] text-slate-500">
                  {activeRecord.alasanStatus === 'dugaan'
                    ? 'Pola: "Kondisi ini diduga terjadi karena ..."'
                    : 'Pola: "Kondisi ini terjadi karena ..."'}
                </span>
              </div>
            )}

            {/* Special checklist for Sumber Bukti */}
            {activeStep === 'sumberBukti' && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Pilih Jenis Sumber Bukti (bisa lebih dari satu):
                </p>
                <div className="flex flex-wrap gap-2">
                  {MASDA_EVIDENCE_SOURCE_OPTIONS.map((src) => {
                    const checked = activeRecord.evidenceSources.includes(src);
                    return (
                      <button
                        key={src}
                        type="button"
                        onClick={() => handleToggleEvidenceSource(src)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                        {src}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Special 4-part fields for Aksi */}
            {activeStep === 'aksi' && (
              <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                    <ListChecks className="w-4 h-4" />
                    4 Pertanyaan Wajib Rencana Aksi
                  </div>
                  <button
                    type="button"
                    onClick={handleComposeAksiFromFourFields}
                    className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                  >
                    Susun ke Kalimat Aksi
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Apa yang dilakukan?
                    </label>
                    <input
                      type="text"
                      value={activeRecord.aksiApa}
                      onChange={(e) => setActiveRecord({ ...activeRecord, aksiApa: e.target.value })}
                      placeholder="Contoh: Pertanyaan pemantik & diskusi kelompok kecil"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Siapa yang melakukan?
                    </label>
                    <input
                      type="text"
                      value={activeRecord.aksiSiapa}
                      onChange={(e) => setActiveRecord({ ...activeRecord, aksiSiapa: e.target.value })}
                      placeholder="Contoh: Guru kelas V didampingi kepala sekolah"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Kapan dilaksanakan?
                    </label>
                    <input
                      type="text"
                      value={activeRecord.aksiKapan}
                      onChange={(e) => setActiveRecord({ ...activeRecord, aksiKapan: e.target.value })}
                      placeholder="Contoh: Pertemuan berikutnya selama 2 minggu"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Bagaimana keberhasilannya diukur?
                    </label>
                    <input
                      type="text"
                      value={activeRecord.aksiUkuranKeberhasilan}
                      onChange={(e) =>
                        setActiveRecord({
                          ...activeRecord,
                          aksiUkuranKeberhasilan: e.target.value
                        })
                      }
                      placeholder="Contoh: Minimal 75% murid aktif berpartisipasi"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Tindak Lanjut Pertemuan Berikutnya (Opsional)
                  </label>
                  <input
                    type="text"
                    value={activeRecord.aksiTindakLanjut}
                    onChange={(e) =>
                      setActiveRecord({ ...activeRecord, aksiTindakLanjut: e.target.value })
                    }
                    placeholder="Contoh: Pada pertemuan berikutnya, guru mencatat jumlah murid yang terlibat aktif..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                  />
                </div>
              </div>
            )}

            {/* Main Textarea */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rumusan Kalimat {activeGuide.letter} — {activeGuide.label}
              </label>
              <textarea
                rows={4}
                maxLength={activeStep === 'sumberBukti' || activeStep === 'aksi' ? 3000 : 2000}
                value={activeRecord[activeStep]}
                onChange={(e) =>
                  setActiveRecord({ ...activeRecord, [activeStep]: e.target.value })
                }
                placeholder={activeGuide.example}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              />
            </div>

            {/* Intonation & Emphasis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Panduan Intonasi (gunakan ↑, ↓, dan / untuk jeda)
                </label>
                <input
                  type="text"
                  value={activeRecord[intonationFieldMap[activeStep]] as string}
                  onChange={(e) =>
                    setActiveRecord({
                      ...activeRecord,
                      [intonationFieldMap[activeStep]]: e.target.value
                    })
                  }
                  placeholder={activeGuide.defaultIntonation}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kata yang Ditekankan / Tempo
                </label>
                <input
                  type="text"
                  value={activeRecord[emphasisFieldMap[activeStep]] as string}
                  onChange={(e) =>
                    setActiveRecord({
                      ...activeRecord,
                      [emphasisFieldMap[activeStep]]: e.target.value
                    })
                  }
                  placeholder={activeGuide.emphasisTip}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </div>
            </div>

            {/* Step Nav */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                onClick={() => {
                  const keys: ElementKey[] = ['masalah', 'alasan', 'sumberBukti', 'dampak', 'aksi'];
                  const i = keys.indexOf(activeStep);
                  if (i > 0) setActiveStep(keys[i - 1]);
                }}
                disabled={activeStep === 'masalah'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Unsur Sebelumnya
              </button>
              <button
                onClick={() => {
                  const keys: ElementKey[] = ['masalah', 'alasan', 'sumberBukti', 'dampak', 'aksi'];
                  const i = keys.indexOf(activeStep);
                  if (i < 4) setActiveStep(keys[i + 1]);
                }}
                disabled={activeStep === 'aksi'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                Unsur Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Live Narrative Preview */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 sticky top-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">Pratinjau Narasi Lengkap</h4>
              <button
                onClick={() => handleCopyNarrative(activeRecord)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div>
                <p className="font-bold text-rose-700">M — Masalah</p>
                <p className="text-slate-700 mt-0.5">{narrative.mText}</p>
              </div>
              <div>
                <p className="font-bold text-amber-800">
                  A — Alasan ({activeRecord.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan'})
                </p>
                <p className="text-slate-700 mt-0.5">{narrative.aReasonText}</p>
              </div>
              <div>
                <p className="font-bold text-blue-700">S — Sumber Bukti</p>
                <p className="text-slate-700 mt-0.5">{narrative.sText}</p>
              </div>
              <div>
                <p className="font-bold text-indigo-700">D — Dampak</p>
                <p className="text-slate-700 mt-0.5">{narrative.dText}</p>
              </div>
              <div>
                <p className="font-bold text-emerald-700">A — Aksi</p>
                <p className="text-slate-700 mt-0.5">{narrative.aActionText}</p>
              </div>
            </div>

            {comp.missingLabels.length > 0 && (
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-[11px] text-amber-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Belum diisi: {comp.missingLabels.join(', ')}</span>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setViewMode('print')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak A4
              </button>
              <button
                onClick={() => exportMasdaArticulationToWord(activeRecord, settings)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5" />
                Word
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
