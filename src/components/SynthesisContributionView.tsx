/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState, useEffect } from 'react';
import {
  Layers,
  Sparkles,
  FileDown,
  Printer,
  Save,
  Plus,
  Trash2,
  BookOpen,
  Award,
  GitMerge,
  RefreshCw,
  CheckCircle2,
  Edit3
} from 'lucide-react';
import {
  AppSettings,
  ContextualProblemRecord,
  ContributionDimensionItem,
  ContributionRecipientKey,
  FindingDomainKey,
  FindingInterpretationItem,
  ManagerialMaturityRecord,
  MoralFeedbackRecord,
  PMDigitalRecord,
  PMLearningEnvRecord,
  PMLearningPartnershipRecord,
  PMReport,
  Principal,
  QuickWinsRecord,
  RPBRecord,
  SOARAnalysisRecord,
  SWOTAnalysisRecord,
  SupervisionRecord,
  SynthesisContributionRecord,
  SynthesisPropositionItem,
  Teacher
} from '../types/inspiro';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import {
  computeCrossModuleSnapshot,
  generateCrossModuleSynthesis
} from '../services/aiSynthesisGenerator';
import { exportSynthesisContributionToWord } from '../utils/storage';

interface SynthesisContributionViewProps {
  records: SynthesisContributionRecord[];
  teachers: Teacher[];
  principals: Principal[];
  supervisions: SupervisionRecord[];
  pmReports: PMReport[];
  learningEnvRecords: PMLearningEnvRecord[];
  digitalPMRecords: PMDigitalRecord[];
  partnershipPMRecords: PMLearningPartnershipRecord[];
  contextualProblems: ContextualProblemRecord[];
  soarRecords: SOARAnalysisRecord[];
  swotRecords: SWOTAnalysisRecord[];
  rpbRecords: RPBRecord[];
  quickWinsRecords: QuickWinsRecord[];
  maturityRecords: ManagerialMaturityRecord[];
  moralFeedbacks: MoralFeedbackRecord[];
  settings: AppSettings;
  onSaveRecord: (record: SynthesisContributionRecord) => Promise<void> | void;
  onDeleteRecord: (id: string) => void;
  showToast: (
    title: string,
    description?: string,
    type?: 'success' | 'warning' | 'error' | 'info'
  ) => void;
}

type SynthesisTabKey = 'interpretasi' | 'kontribusi' | 'sintesis';

const DOMAIN_OPTIONS: FindingDomainKey[] = [
  'Akademik & Pedagogik',
  'Manajerial & Kepemimpinan',
  'Pembelajaran Mendalam (PM)',
  'Iklim & Suara Hati 360°'
];

const RECIPIENT_OPTIONS: ContributionRecipientKey[] = [
  'Guru & Pembelajaran Kelas',
  'Kepala Sekolah & Tata Kelola',
  'Pengawas & Ekosistem Binaan',
  'Konseptual / Best Practice Daerah'
];

export const SynthesisContributionView: React.FC<SynthesisContributionViewProps> = ({
  records,
  teachers,
  principals,
  supervisions,
  pmReports,
  learningEnvRecords,
  digitalPMRecords,
  partnershipPMRecords,
  contextualProblems,
  soarRecords,
  swotRecords,
  rpbRecords,
  quickWinsRecords,
  maturityRecords,
  moralFeedbacks,
  settings,
  onSaveRecord,
  onDeleteRecord,
  showToast
}) => {
  const [activeTab, setActiveTab] = useState<SynthesisTabKey>('interpretasi');
  const [selectedId, setSelectedId] = useState<string>(() => records[0]?.id || '');
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditingMeta, setIsEditingMeta] = useState(false);

  const activeRecord = useMemo(() => {
    return records.find((r) => r.id === selectedId) || records[0];
  }, [records, selectedId]);

  const [draft, setDraft] = useState<SynthesisContributionRecord | null>(() =>
    activeRecord ? JSON.parse(JSON.stringify(activeRecord)) : null
  );

  useEffect(() => {
    if (activeRecord) {
      setDraft(JSON.parse(JSON.stringify(activeRecord)));
    } else {
      setDraft(null);
    }
  }, [activeRecord]);

  // Live cross-module metrics computed directly from current INSPIRO workspace data
  const liveSnapshot = useMemo(() => {
    const scopeLabel = draft?.scopeLabel || 'Seluruh Sekolah Binaan Kab. Sidenreng Rappang';
    return computeCrossModuleSnapshot({
      scopeLabel,
      academicYear: draft?.academicYear || '2025/2026',
      semester: draft?.semester || 'Genap',
      supervisorName: draft?.supervisorName || settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
      teachers,
      principals,
      supervisions,
      pmReports,
      learningEnvRecords,
      digitalPMRecords,
      partnershipPMRecords,
      contextualProblems,
      soarRecords,
      swotRecords,
      rpbRecords,
      quickWinsRecords,
      maturityRecords,
      moralFeedbacks
    });
  }, [
    draft?.scopeLabel,
    draft?.academicYear,
    draft?.semester,
    draft?.supervisorName,
    settings.supervisorName,
    teachers,
    principals,
    supervisions,
    pmReports,
    learningEnvRecords,
    digitalPMRecords,
    partnershipPMRecords,
    contextualProblems,
    soarRecords,
    swotRecords,
    rpbRecords,
    quickWinsRecords,
    maturityRecords,
    moralFeedbacks
  ]);

  const schoolOptions = useMemo(() => {
    const names = new Set<string>(['Seluruh Sekolah Binaan Kab. Sidenreng Rappang']);
    principals.forEach((p) => p.satuanPendidikan && names.add(p.satuanPendidikan));
    teachers.forEach((t) => t.satuanPendidikan && names.add(t.satuanPendidikan));
    return Array.from(names);
  }, [principals, teachers]);

  const handleCreateNewDossier = () => {
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const newRecord: SynthesisContributionRecord = {
      id: `synth-${Date.now()}`,
      title: 'Dossier Interpretasi Temuan, Kontribusi & Sintesis Semester Berjalan',
      scopeLabel: 'Seluruh Sekolah Binaan Kab. Sidenreng Rappang',
      academicYear: '2025/2026',
      semester: 'Genap',
      date: today,
      supervisorName: settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
      supervisorNip: settings.supervisorNip || '19830819 201001 1 002',
      supervisorRole: settings.supervisorRole || 'Pengawas Sekolah Pembina',
      supervisorRank: settings.supervisorRank || 'Penata Tk. I / III.d',
      executiveSummary:
        'Ringkasan eksekutif lintas instrumen siap diisi atau disintesis otomatis dari data seluruh modul INSPIRO.',
      interpretations: [],
      contributions: [],
      syntheses: [],
      grandSynthesisStatement:
        'Pernyataan sintesis puncak akan merangkum benang merah temuan dan kontribusi nyata pendampingan.',
      closingReflection:
        'Setiap temuan menjadi dasar penguatan berkelanjutan bagi pendidik dan peserta didik.',
      snapshotMetrics: liveSnapshot.metrics,
      status: 'draft',
      createdAt: now,
      updatedAt: now
    };
    onSaveRecord(newRecord);
    setSelectedId(newRecord.id);
    setDraft(newRecord);
    setIsEditingMeta(true);
    showToast(
      'Dossier Baru Dibuat',
      'Silakan pilih cakupan sekolah lalu klik "Tarik Data & Sintesis AI" untuk mengisi otomatis.',
      'success'
    );
  };

  const handleSaveCurrent = async () => {
    if (!draft) return;
    const toSave: SynthesisContributionRecord = {
      ...draft,
      snapshotMetrics: liveSnapshot.metrics,
      updatedAt: new Date().toISOString()
    };
    await onSaveRecord(toSave);
    showToast(
      'Dossier Disimpan & Tersinkronisasi',
      `"${toSave.title}" berhasil diperbarui di penyimpanan lokal dan Cloud.`,
      'success'
    );
  };

  const handleRunCrossModuleSynthesis = async () => {
    if (!draft) return;
    setIsGenerating(true);
    try {
      const result = await generateCrossModuleSynthesis({
        scopeLabel: draft.scopeLabel,
        academicYear: draft.academicYear,
        semester: draft.semester,
        supervisorName: draft.supervisorName,
        teachers,
        principals,
        supervisions,
        pmReports,
        learningEnvRecords,
        digitalPMRecords,
        partnershipPMRecords,
        contextualProblems,
        soarRecords,
        swotRecords,
        rpbRecords,
        quickWinsRecords,
        maturityRecords,
        moralFeedbacks
      });

      const updated: SynthesisContributionRecord = {
        ...draft,
        executiveSummary: result.executiveSummary || draft.executiveSummary,
        interpretations:
          result.interpretations.length > 0 ? result.interpretations : draft.interpretations,
        contributions:
          result.contributions.length > 0 ? result.contributions : draft.contributions,
        syntheses: result.syntheses.length > 0 ? result.syntheses : draft.syntheses,
        grandSynthesisStatement:
          result.grandSynthesisStatement || draft.grandSynthesisStatement,
        closingReflection: result.closingReflection || draft.closingReflection,
        snapshotMetrics: result.snapshotMetrics,
        updatedAt: new Date().toISOString()
      };

      setDraft(updated);
      await onSaveRecord(updated);
      showToast(
        result.source === 'gemini'
          ? 'Sintesis Lintas Modul AI Selesai'
          : 'Sintesis Lintas Modul Tersusun',
        result.notice ||
          'Interpretasi temuan, kontribusi, dan sintesis berhasil ditarik dari data nyata INSPIRO.',
        'success'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Item CRUD helpers on draft
  const handleAddInterpretation = () => {
    if (!draft) return;
    const newItem: FindingInterpretationItem = {
      id: `interp-${Date.now()}`,
      domain: 'Akademik & Pedagogik',
      findingTitle: 'Temuan Lapangan Baru',
      empiricalData: '',
      interpretation: '',
      rootCauseOrFactor: '',
      implication: '',
      priority: 'Tinggi'
    };
    setDraft({ ...draft, interpretations: [newItem, ...draft.interpretations] });
  };

  const handleUpdateInterpretation = (
    id: string,
    patch: Partial<FindingInterpretationItem>
  ) => {
    if (!draft) return;
    setDraft({
      ...draft,
      interpretations: draft.interpretations.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    });
  };

  const handleDeleteInterpretation = (id: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      interpretations: draft.interpretations.filter((item) => item.id !== id)
    });
  };

  const handleAddContribution = () => {
    if (!draft) return;
    const newItem: ContributionDimensionItem = {
      id: `contrib-${Date.now()}`,
      recipient: 'Guru & Pembelajaran Kelas',
      title: 'Kontribusi Baru Pendampingan',
      beforeState: '',
      concreteContribution: '',
      measuredImpact: '',
      supportingEvidence: ''
    };
    setDraft({ ...draft, contributions: [newItem, ...draft.contributions] });
  };

  const handleUpdateContribution = (
    id: string,
    patch: Partial<ContributionDimensionItem>
  ) => {
    if (!draft) return;
    setDraft({
      ...draft,
      contributions: draft.contributions.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    });
  };

  const handleDeleteContribution = (id: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      contributions: draft.contributions.filter((item) => item.id !== id)
    });
  };

  const handleAddSynthesis = () => {
    if (!draft) return;
    const newItem: SynthesisPropositionItem = {
      id: `synth-prop-${Date.now()}`,
      theme: 'Tema Sintesis Lintas Modul Baru',
      crossModuleThread: '',
      synthesisStatement: '',
      strategicRecommendation: '',
      picAndHorizon: 'Pengawas Pembina & Kepala Sekolah'
    };
    setDraft({ ...draft, syntheses: [newItem, ...draft.syntheses] });
  };

  const handleUpdateSynthesis = (
    id: string,
    patch: Partial<SynthesisPropositionItem>
  ) => {
    if (!draft) return;
    setDraft({
      ...draft,
      syntheses: draft.syntheses.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      )
    });
  };

  const handleDeleteSynthesis = (id: string) => {
    if (!draft) return;
    setDraft({
      ...draft,
      syntheses: draft.syntheses.filter((item) => item.id !== id)
    });
  };

  const filteredInterpretations = useMemo(() => {
    if (!draft) return [];
    if (domainFilter === 'all') return draft.interpretations;
    return draft.interpretations.filter((i) => i.domain === domainFilter);
  }, [draft, domainFilter]);

  const pmCount =
    liveSnapshot.metrics.totalPMReports +
    liveSnapshot.metrics.totalLearningEnv +
    liveSnapshot.metrics.totalDigitalPM +
    liveSnapshot.metrics.totalPartnershipPM;

  const manajerialCount =
    liveSnapshot.metrics.totalMaturity +
    liveSnapshot.metrics.totalRPB +
    liveSnapshot.metrics.totalQuickWins +
    liveSnapshot.metrics.totalSOAR +
    liveSnapshot.metrics.totalSWOT;

  if (!draft) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-4">
        <Layers className="w-10 h-10 text-indigo-600 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900">
          Belum Ada Dossier Interpretasi, Kontribusi & Sintesis
        </h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">
          Buat dossier terpadu untuk menarik seluruh temuan lintas modul INSPIRO menjadi interpretasi ilmiah, peta kontribusi nyata, dan sintesis kebijakan.
        </p>
        <button
          type="button"
          onClick={handleCreateNewDossier}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Dossier Pertama</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Interactive Workspace (Hidden in Print) */}
      <div className="no-print space-y-6">
        {/* Top Control & Dossier Header */}
        <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>Muara Lintas Modul INSPIRO</span>
                <span aria-hidden="true">·</span>
                <span>{draft.academicYear}</span>
                <span aria-hidden="true">·</span>
                <span>Semester {draft.semester}</span>
                <span aria-hidden="true">·</span>
                <span>{draft.status === 'final' ? 'Final' : 'Draf'}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {draft.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Cakupan: <strong className="text-slate-800">{draft.scopeLabel}</strong> · Penyusun: {draft.supervisorName}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRunCrossModuleSynthesis}
                disabled={isGenerating}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isGenerating ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{isGenerating ? 'Menyintesis...' : 'Tarik Data & Analisis AI'}</span>
              </button>

              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Simpan</span>
              </button>

              <button
                type="button"
                onClick={() => exportSynthesisContributionToWord(draft, settings)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileDown className="w-3.5 h-3.5 text-blue-600" />
                <span>Ekspor Word</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Cetak PDF</span>
              </button>
            </div>
          </div>

          {/* Dossier Selector & Metadata Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="dossier-select" className="text-xs font-semibold text-slate-600">
                Arsip Dossier:
              </label>
              <select
                id="dossier-select"
                value={draft.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg px-3 py-1.5 max-w-xs sm:max-w-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {records.map((rec) => (
                  <option key={rec.id} value={rec.id}>
                    {rec.date} — {rec.scopeLabel} ({rec.semester})
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleCreateNewDossier}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Dossier Baru</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditingMeta((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditingMeta ? 'Tutup Identitas' : 'Ubah Identitas'}</span>
              </button>

              {records.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteRecord(draft.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
              <span>{draft.interpretations.length} Temuan</span>
              <span aria-hidden="true">·</span>
              <span>{draft.contributions.length} Kontribusi</span>
              <span aria-hidden="true">·</span>
              <span>{draft.syntheses.length} Butir Sintesis</span>
            </div>
          </div>

          {isEditingMeta && (
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-50/70 p-4 rounded-lg">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul Dossier
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cakupan Sekolah / Binaan
                </label>
                <select
                  value={draft.scopeLabel}
                  onChange={(e) => setDraft({ ...draft, scopeLabel: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {schoolOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tahun Pelajaran
                  </label>
                  <input
                    type="text"
                    value={draft.academicYear}
                    onChange={(e) => setDraft({ ...draft, academicYear: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Semester
                  </label>
                  <select
                    value={draft.semester}
                    onChange={(e) =>
                      setDraft({ ...draft, semester: e.target.value as 'Ganjil' | 'Genap' })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal Dossier
                </label>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft({ ...draft, date: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status Dossier
                </label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft({ ...draft, status: e.target.value as 'draft' | 'final' })
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                >
                  <option value="draft">Draf Kerja</option>
                  <option value="final">Final Siap Lapor</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ringkasan Eksekutif Lintas Instrumen
                </label>
                <textarea
                  rows={2}
                  value={draft.executiveSummary}
                  onChange={(e) => setDraft({ ...draft, executiveSummary: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>
          )}

          {/* 4-Column Live Telemetry Strip computed directly from INSPIRO data */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs font-medium text-slate-500">Supervisi Akademik</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {liveSnapshot.metrics.avgSupervisionScore}
                  <span className="text-xs font-semibold text-slate-500"> /100</span>
                </span>
                <span className="text-xs text-slate-600 tabular-nums">
                  {liveSnapshot.metrics.totalSupervisions} laporan · {liveSnapshot.metrics.totalTeachers} guru
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs font-medium text-slate-500">Manajerial &amp; Strategi</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {manajerialCount}
                  <span className="text-xs font-semibold text-slate-500"> dok</span>
                </span>
                <span className="text-xs text-slate-600 tabular-nums">
                  {liveSnapshot.metrics.totalPrincipals} Kepsek · RPB/SOAR/SWOT
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs font-medium text-slate-500">Pembelajaran Mendalam (PM)</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {pmCount}
                  <span className="text-xs font-semibold text-slate-500"> audit</span>
                </span>
                <span className="text-xs text-slate-600 tabular-nums">
                  4 Elemen · {liveSnapshot.metrics.totalContextualProblems} akar masalah
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              <div className="text-xs font-medium text-slate-500">Refleksi 360° Suara Hati</div>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                  {liveSnapshot.metrics.avgMoralBarometer.toFixed(2)}
                  <span className="text-xs font-semibold text-slate-500"> /5.00</span>
                </span>
                <span className="text-xs text-slate-600 tabular-nums">
                  {liveSnapshot.metrics.totalMoralFeedbacks} suara hati
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3-in-1 Unified Segmented Tab Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-2">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('interpretasi')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'interpretasi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>1. Interpretasi Temuan</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('kontribusi')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'kontribusi'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Award className="w-3.5 h-3.5 text-emerald-600" />
              <span>2. Kontribusi</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('sintesis')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'sintesis'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GitMerge className="w-3.5 h-3.5 text-blue-600" />
              <span>3. Sintesis</span>
            </button>
          </div>

          <div className="px-2 text-xs text-slate-500">
            {activeTab === 'interpretasi' && 'Membaca makna dan faktor akar di balik angka supervisi.'}
            {activeTab === 'kontribusi' && 'Memetakan nilai tambah bagi guru, kepsek, pengawas & daerah.'}
            {activeTab === 'sintesis' && 'Menarik benang merah strategis lintas seluruh instrumen.'}
          </div>
        </div>

        {/* TAB 1: INTERPRETASI TEMUAN */}
        {activeTab === 'interpretasi' && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setDomainFilter('all')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    domainFilter === 'all'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua Domain
                </button>
                {DOMAIN_OPTIONS.map((dom) => (
                  <button
                    key={dom}
                    type="button"
                    onClick={() => setDomainFilter(dom)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      domainFilter === dom
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {dom}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddInterpretation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Interpretasi</span>
              </button>
            </div>

            {filteredInterpretations.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                Belum ada butir interpretasi pada kategori ini. Klik <strong>Tarik Data &amp; Analisis AI</strong> atau <strong>Tambah Interpretasi</strong>.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredInterpretations.map((item, idx) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-slate-800 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <select
                          value={item.domain}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, {
                              domain: e.target.value as FindingDomainKey
                            })
                          }
                          className="text-xs font-semibold text-indigo-700 bg-transparent border border-slate-200 rounded-md px-2 py-1"
                        >
                          {DOMAIN_OPTIONS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                        <span aria-hidden="true">·</span>
                        <select
                          value={item.priority}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, {
                              priority: e.target.value as FindingInterpretationItem['priority']
                            })
                          }
                          className="text-xs font-semibold text-slate-700 bg-transparent border border-slate-200 rounded-md px-2 py-1"
                        >
                          <option value="Tinggi">Prioritas Tinggi</option>
                          <option value="Menengah">Prioritas Menengah</option>
                          <option value="Penguatan">Penguatan Berkelanjutan</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteInterpretation(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer self-start sm:self-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        Judul Temuan Utama
                      </label>
                      <input
                        type="text"
                        value={item.findingTitle}
                        onChange={(e) =>
                          handleUpdateInterpretation(item.id, { findingTitle: e.target.value })
                        }
                        className="w-full text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Data Empiris / Fakta Lintas Modul
                        </label>
                        <textarea
                          rows={3}
                          value={item.empiricalData}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, { empiricalData: e.target.value })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-indigo-700 mb-1">
                          Interpretasi Pengawas (Makna di Balik Data)
                        </label>
                        <textarea
                          rows={3}
                          value={item.interpretation}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, { interpretation: e.target.value })
                          }
                          className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Faktor Akar / Pendorong
                        </label>
                        <textarea
                          rows={2}
                          value={item.rootCauseOrFactor}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, {
                              rootCauseOrFactor: e.target.value
                            })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-emerald-700 mb-1">
                          Implikasi Tindak Lanjut
                        </label>
                        <textarea
                          rows={2}
                          value={item.implication}
                          onChange={(e) =>
                            handleUpdateInterpretation(item.id, { implication: e.target.value })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: KONTRIBUSI */}
        {activeTab === 'kontribusi' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600">
                Pemetaan perubahan nyata dari kondisi awal hingga dampak terukur pada 4 kelompok penerima manfaat.
              </p>
              <button
                type="button"
                onClick={handleAddContribution}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Kontribusi</span>
              </button>
            </div>

            {draft.contributions.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                Belum ada butir kontribusi. Klik <strong>Tarik Data &amp; Analisis AI</strong> atau <strong>Tambah Kontribusi</strong>.
              </div>
            ) : (
              <div className="space-y-4">
                {draft.contributions.map((item, idx) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-bold text-slate-800 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <select
                          value={item.recipient}
                          onChange={(e) =>
                            handleUpdateContribution(item.id, {
                              recipient: e.target.value as ContributionRecipientKey
                            })
                          }
                          className="text-xs font-semibold text-emerald-700 bg-transparent border border-slate-200 rounded-md px-2 py-1"
                        >
                          {RECIPIENT_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteContribution(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer self-start sm:self-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">
                        Judul Kontribusi / Nilai Tambah
                      </label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          handleUpdateContribution(item.id, { title: e.target.value })
                        }
                        className="w-full text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Kondisi Awal (Sebelum Pendampingan / Digitalisasi)
                        </label>
                        <textarea
                          rows={2}
                          value={item.beforeState}
                          onChange={(e) =>
                            handleUpdateContribution(item.id, { beforeState: e.target.value })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-emerald-700 mb-1">
                          Kontribusi Konkret Pengawas &amp; INSPIRO
                        </label>
                        <textarea
                          rows={2}
                          value={item.concreteContribution}
                          onChange={(e) =>
                            handleUpdateContribution(item.id, {
                              concreteContribution: e.target.value
                            })
                          }
                          className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-blue-700 mb-1">
                          Dampak Terukur di Lapangan
                        </label>
                        <textarea
                          rows={2}
                          value={item.measuredImpact}
                          onChange={(e) =>
                            handleUpdateContribution(item.id, { measuredImpact: e.target.value })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Bukti Dukung / Artefak di Aplikasi
                        </label>
                        <textarea
                          rows={2}
                          value={item.supportingEvidence}
                          onChange={(e) =>
                            handleUpdateContribution(item.id, {
                              supportingEvidence: e.target.value
                            })
                          }
                          className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 3: SINTESIS */}
        {activeTab === 'sintesis' && (
          <section className="space-y-5">
            {/* Proposisi Sintesis Puncak */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Sintesis Puncak &amp; Ringkasan Eksekutif
                  </h3>
                  <p className="text-xs text-slate-500">
                    Kesimpulan menyeluruh yang siap dikutip langsung dalam laporan dinas, Best Practice, maupun naskah akademik.
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ringkasan Eksekutif Lintas Instrumen
                  </label>
                  <textarea
                    rows={3}
                    value={draft.executiveSummary}
                    onChange={(e) => setDraft({ ...draft, executiveSummary: e.target.value })}
                    className="w-full text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-indigo-700 mb-1">
                    Pernyataan Sintesis Puncak Pengawas
                  </label>
                  <textarea
                    rows={3}
                    value={draft.grandSynthesisStatement}
                    onChange={(e) =>
                      setDraft({ ...draft, grandSynthesisStatement: e.target.value })
                    }
                    className="w-full text-xs sm:text-sm font-medium text-slate-900 bg-indigo-50/40 border border-indigo-200 rounded-lg p-3 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Refleksi Penutup &amp; Makna Nilai
                  </label>
                  <textarea
                    rows={2}
                    value={draft.closingReflection}
                    onChange={(e) => setDraft({ ...draft, closingReflection: e.target.value })}
                    className="w-full text-xs sm:text-sm italic text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Daftar Benang Merah Lintas Modul */}
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-slate-900">
                Benang Merah Lintas Instrumen &amp; Rekomendasi Siklus Berikutnya
              </h3>
              <button
                type="button"
                onClick={handleAddSynthesis}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Butir Sintesis</span>
              </button>
            </div>

            {draft.syntheses.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
                Belum ada butir sintesis lintas modul. Klik <strong>Tarik Data &amp; Analisis AI</strong> atau <strong>Tambah Butir Sintesis</strong>.
              </div>
            ) : (
              <div className="space-y-4">
                {draft.syntheses.map((item, idx) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <span className="text-xs font-bold text-slate-800 tabular-nums">
                        Sintesis {String(idx + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteSynthesis(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                          Tema Sintesis Utama
                        </label>
                        <input
                          type="text"
                          value={item.theme}
                          onChange={(e) =>
                            handleUpdateSynthesis(item.id, { theme: e.target.value })
                          }
                          className="w-full text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-indigo-700 mb-1">
                          Alur Keterhubungan Antar-Modul INSPIRO
                        </label>
                        <input
                          type="text"
                          value={item.crossModuleThread}
                          onChange={(e) =>
                            handleUpdateSynthesis(item.id, {
                              crossModuleThread: e.target.value
                            })
                          }
                          className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Pernyataan Sintesis Terpadu
                        </label>
                        <textarea
                          rows={3}
                          value={item.synthesisStatement}
                          onChange={(e) =>
                            handleUpdateSynthesis(item.id, {
                              synthesisStatement: e.target.value
                            })
                          }
                          className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                        />
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-emerald-700 mb-1">
                            Rekomendasi Strategis &amp; Arah Kebijakan
                          </label>
                          <textarea
                            rows={2}
                            value={item.strategicRecommendation}
                            onChange={(e) =>
                              handleUpdateSynthesis(item.id, {
                                strategicRecommendation: e.target.value
                              })
                            }
                            className="w-full text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 leading-relaxed"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">
                            Penanggung Jawab &amp; Linimasa
                          </label>
                          <input
                            type="text"
                            value={item.picAndHorizon}
                            onChange={(e) =>
                              handleUpdateSynthesis(item.id, { picAndHorizon: e.target.value })
                            }
                            className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-1.5"
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* PRINTABLE OFFICIAL DOCUMENT (Only visible during print) */}
      <section
        id="printable-synthesis-contribution-doc"
        className="hidden print:block bg-white text-black"
      >
        <table className="w-full border-collapse border-b-[3px] border-double border-black pb-2 mb-4">
          <tbody>
            <tr>
              <td className="w-20 text-center align-middle pr-2 no-border">
                <img
                  src={settings.logoUrl || DEFAULT_SIDRAP_LOGO}
                  alt="Logo Kabupaten Sidenreng Rappang"
                  className="w-16 h-16 object-contain mx-auto"
                />
              </td>
              <td className="text-center align-middle px-2 no-border">
                <div className="text-xs font-bold uppercase leading-tight">
                  {settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG'}
                </div>
                <div className="text-sm font-extrabold uppercase leading-tight">
                  DINAS PENDIDIKAN DAN KEBUDAYAAN
                </div>
                <div className="text-xs font-bold uppercase text-slate-800 leading-tight">
                  PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG
                </div>
                <div className="text-[10px] italic text-slate-700 mt-0.5">
                  Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)
                </div>
              </td>
              <td className="w-20 text-center align-middle pl-2 no-border">
                <img
                  src={settings.logoRightUrl || DEFAULT_TUTWURI_LOGO}
                  alt="Logo Tut Wuri Handayani"
                  className="w-16 h-16 object-contain mx-auto"
                />
              </td>
            </tr>
          </tbody>
        </table>

        <div className="text-center mb-4">
          <h2 className="text-sm font-extrabold uppercase underline m-0">
            DOSSIER INTERPRETASI TEMUAN, KONTRIBUSI &amp; SINTESIS TERPADU
          </h2>
          <p className="text-xs font-bold text-slate-800 mt-1">{draft.title}</p>
        </div>

        <table className="w-full text-xs mb-3 border-collapse">
          <tbody>
            <tr>
              <td className="w-40 py-0.5 font-bold no-border">Cakupan Sekolah Binaan</td>
              <td className="w-3 py-0.5 no-border">:</td>
              <td className="py-0.5 no-border">{draft.scopeLabel}</td>
              <td className="w-36 py-0.5 font-bold no-border">Tahun / Semester</td>
              <td className="w-3 py-0.5 no-border">:</td>
              <td className="py-0.5 no-border">
                {draft.academicYear} ({draft.semester})
              </td>
            </tr>
            <tr>
              <td className="py-0.5 font-bold no-border">Pengawas Pembina</td>
              <td className="py-0.5 no-border">:</td>
              <td className="py-0.5 no-border">
                {draft.supervisorName} (NIP. {draft.supervisorNip})
              </td>
              <td className="py-0.5 font-bold no-border">Tanggal Dossier</td>
              <td className="py-0.5 no-border">:</td>
              <td className="py-0.5 no-border">{draft.date}</td>
            </tr>
          </tbody>
        </table>

        <div className="border border-slate-400 p-2.5 mb-4 text-xs">
          <strong>Ringkasan Eksekutif Lintas Instrumen:</strong>
          <p className="mt-1">{draft.executiveSummary}</p>
        </div>

        <h3 className="text-xs font-bold uppercase mb-1.5">A. Interpretasi Temuan Lintas Modul</h3>
        <table className="w-full border-collapse text-[10.5px] mb-4">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="border border-slate-500 p-1.5 w-8 text-center">No</th>
              <th className="border border-slate-500 p-1.5 w-44 text-left">Temuan &amp; Domain</th>
              <th className="border border-slate-500 p-1.5 text-left">Data Empiris</th>
              <th className="border border-slate-500 p-1.5 text-left">Interpretasi &amp; Implikasi</th>
            </tr>
          </thead>
          <tbody>
            {draft.interpretations.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-slate-400 p-1.5 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="border border-slate-400 p-1.5">
                  <strong>{item.findingTitle}</strong>
                  <div className="text-[9.5px] text-slate-700 mt-0.5">
                    {item.domain} · {item.priority}
                  </div>
                </td>
                <td className="border border-slate-400 p-1.5">{item.empiricalData}</td>
                <td className="border border-slate-400 p-1.5">
                  <div>
                    <strong>Interpretasi:</strong> {item.interpretation}
                  </div>
                  <div className="mt-1">
                    <strong>Faktor Akar:</strong> {item.rootCauseOrFactor}
                  </div>
                  <div className="mt-1">
                    <strong>Implikasi:</strong> {item.implication}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="text-xs font-bold uppercase mb-1.5">
          B. Kontribusi Nyata Pendampingan &amp; Ekosistem INSPIRO
        </h3>
        <table className="w-full border-collapse text-[10.5px] mb-4">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="border border-slate-500 p-1.5 w-8 text-center">No</th>
              <th className="border border-slate-500 p-1.5 w-44 text-left">
                Judul &amp; Penerima Manfaat
              </th>
              <th className="border border-slate-500 p-1.5 text-left">
                Kondisi Awal &amp; Kontribusi Konkret
              </th>
              <th className="border border-slate-500 p-1.5 text-left">
                Dampak Terukur &amp; Bukti Dukung
              </th>
            </tr>
          </thead>
          <tbody>
            {draft.contributions.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-slate-400 p-1.5 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="border border-slate-400 p-1.5">
                  <strong>{item.title}</strong>
                  <div className="text-[9.5px] text-slate-700 mt-0.5">{item.recipient}</div>
                </td>
                <td className="border border-slate-400 p-1.5">
                  <div>
                    <strong>Awal:</strong> {item.beforeState}
                  </div>
                  <div className="mt-1">
                    <strong>Kontribusi:</strong> {item.concreteContribution}
                  </div>
                </td>
                <td className="border border-slate-400 p-1.5">
                  <div>
                    <strong>Dampak:</strong> {item.measuredImpact}
                  </div>
                  <div className="mt-1">
                    <strong>Bukti:</strong> {item.supportingEvidence}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="text-xs font-bold uppercase mb-1.5">
          C. Sintesis Strategis &amp; Rekomendasi Siklus Berikutnya
        </h3>
        <table className="w-full border-collapse text-[10.5px] mb-4">
          <thead>
            <tr className="bg-slate-900 text-white">
              <th className="border border-slate-500 p-1.5 w-8 text-center">No</th>
              <th className="border border-slate-500 p-1.5 w-44 text-left">Tema &amp; Alur Data</th>
              <th className="border border-slate-500 p-1.5 text-left">Pernyataan Sintesis</th>
              <th className="border border-slate-500 p-1.5 text-left">Rekomendasi &amp; PIC</th>
            </tr>
          </thead>
          <tbody>
            {draft.syntheses.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-slate-400 p-1.5 text-center tabular-nums">
                  {idx + 1}
                </td>
                <td className="border border-slate-400 p-1.5">
                  <strong>{item.theme}</strong>
                  <div className="text-[9.5px] text-slate-700 mt-0.5">
                    {item.crossModuleThread}
                  </div>
                </td>
                <td className="border border-slate-400 p-1.5">{item.synthesisStatement}</td>
                <td className="border border-slate-400 p-1.5">
                  <div>{item.strategicRecommendation}</div>
                  <div className="mt-1 text-[9.5px] text-slate-700">
                    <strong>PIC:</strong> {item.picAndHorizon}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border border-slate-400 p-2.5 mb-6 text-xs print-avoid-break">
          <strong>Sintesis Puncak Pengawas Pembina:</strong>
          <p className="mt-1">{draft.grandSynthesisStatement}</p>
          <p className="mt-1 italic text-slate-700">"{draft.closingReflection}"</p>
        </div>

        <table className="sig-table w-full text-xs print-avoid-break">
          <tbody>
            <tr>
              <td className="w-1/2 no-border">&nbsp;</td>
              <td className="w-1/2 text-center align-top no-border">
                <div>
                  {settings.schoolCity || 'Pangkajene Sidenreng'}, {draft.date}
                </div>
                <div className="font-bold">{draft.supervisorRole}</div>
                <div style={{ height: '80px' }} />
                <div className="font-bold underline">{draft.supervisorName}</div>
                <div>NIP. {draft.supervisorNip}</div>
                <div className="text-[10.5px] text-slate-700">
                  Pangkat/Gol: {draft.supervisorRank || 'Penata Tk. I / III.d'}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
};
