/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ContextualProblemRecord,
  ContributionDimensionItem,
  ContributionRecipientKey,
  FindingDomainKey,
  FindingInterpretationItem,
  ManagerialMaturityRecord,
  MoralFeedbackRecord,
  OBSERVATION_INDICATORS,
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
  SynthesisSnapshotMetrics,
  Teacher
} from '../types/inspiro';

export interface CrossModuleInputBundle {
  scopeLabel: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  supervisorName: string;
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
}

export interface GeneratedSynthesisResult {
  executiveSummary: string;
  interpretations: FindingInterpretationItem[];
  contributions: ContributionDimensionItem[];
  syntheses: SynthesisPropositionItem[];
  grandSynthesisStatement: string;
  closingReflection: string;
  snapshotMetrics: SynthesisSnapshotMetrics;
  source: 'gemini' | 'local-aggregation';
  notice?: string;
}

function matchesScope(schoolName: string | undefined, scopeLabel: string): boolean {
  const s = scopeLabel.trim().toLowerCase();
  if (!s || s.includes('seluruh sekolah') || s.includes('semua sekolah') || s.includes('sidrap') || s.includes('sidenreng')) {
    return true;
  }
  return (schoolName || '').toLowerCase().includes(s);
}

export function computeCrossModuleSnapshot(bundle: CrossModuleInputBundle): {
  metrics: SynthesisSnapshotMetrics;
  strongestIndicator: { title: string; avg: number } | null;
  weakestIndicator: { title: string; avg: number } | null;
  topContextualIssue: string;
  topMoralTheme: string;
  digestText: string;
} {
  const scope = bundle.scopeLabel;
  const scopedTeachers = bundle.teachers.filter((t) => matchesScope(t.satuanPendidikan, scope));
  const scopedPrincipals = bundle.principals.filter((p) => matchesScope(p.satuanPendidikan, scope));
  const scopedSups = bundle.supervisions.filter((s) => matchesScope(s.identity?.satuanPendidikan, scope));
  const scopedPM = bundle.pmReports.filter((r) => matchesScope(r.schoolName, scope));
  const scopedEnv = bundle.learningEnvRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedDig = bundle.digitalPMRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedPart = bundle.partnershipPMRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedCtx = bundle.contextualProblems.filter((r) => matchesScope(r.schoolName, scope));
  const scopedSOAR = bundle.soarRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedSWOT = bundle.swotRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedRPB = bundle.rpbRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedQW = bundle.quickWinsRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedMat = bundle.maturityRecords.filter((r) => matchesScope(r.schoolName, scope));
  const scopedMoral = bundle.moralFeedbacks.filter((r) => matchesScope(r.schoolName, scope));

  const avgSupervisionScore =
    scopedSups.length > 0
      ? Number((scopedSups.reduce((acc, r) => acc + (r.finalScore || 0), 0) / scopedSups.length).toFixed(1))
      : 0;

  const avgMoralBarometer =
    scopedMoral.length > 0
      ? Number((scopedMoral.reduce((acc, r) => acc + (r.averageScore || 0), 0) / scopedMoral.length).toFixed(2))
      : 0;

  // Hitung indikator terkuat & terlemah dari 12 indikator observasi
  let strongestIndicator: { title: string; avg: number } | null = null;
  let weakestIndicator: { title: string; avg: number } | null = null;

  if (scopedSups.length > 0) {
    const indicatorAvgs = OBSERVATION_INDICATORS.map((ind) => {
      let sum = 0;
      let count = 0;
      scopedSups.forEach((s) => {
        const val = s.scores?.[ind.id];
        if (typeof val === 'number' && val > 0) {
          sum += val;
          count++;
        }
      });
      return {
        title: `${ind.number}. ${ind.title}`,
        avg: count > 0 ? Number((sum / count).toFixed(2)) : 0
      };
    }).filter((x) => x.avg > 0);

    if (indicatorAvgs.length > 0) {
      const sorted = [...indicatorAvgs].sort((a, b) => b.avg - a.avg);
      strongestIndicator = sorted[0];
      weakestIndicator = sorted[sorted.length - 1];
    }
  }

  const topContextualIssue =
    scopedCtx[0]?.problemTitle ||
    scopedCtx[0]?.baselineDataEvidence ||
    'Kebutuhan penguatan asesmen awal dan diferensiasi proses di kelas.';

  const topMoralTheme =
    scopedMoral[0]?.message ||
    'Pendekatan pengawas yang menenangkan dan mengutamakan dialog reflektif sebelum penilaian.';

  const metrics: SynthesisSnapshotMetrics = {
    totalTeachers: scopedTeachers.length,
    totalPrincipals: scopedPrincipals.length,
    totalSupervisions: scopedSups.length,
    avgSupervisionScore,
    totalPMReports: scopedPM.length,
    totalLearningEnv: scopedEnv.length,
    totalDigitalPM: scopedDig.length,
    totalPartnershipPM: scopedPart.length,
    totalContextualProblems: scopedCtx.length,
    totalSOAR: scopedSOAR.length,
    totalSWOT: scopedSWOT.length,
    totalRPB: scopedRPB.length,
    totalQuickWins: scopedQW.length,
    totalMaturity: scopedMat.length,
    totalMoralFeedbacks: scopedMoral.length,
    avgMoralBarometer
  };

  const digestLines = [
    `Cakupan: ${scope} | TP ${bundle.academicYear} Semester ${bundle.semester}`,
    `Guru terdaftar: ${metrics.totalTeachers}, Kepala Sekolah binaan: ${metrics.totalPrincipals}`,
    `Supervisi Akademik: ${metrics.totalSupervisions} laporan, rata-rata skor akhir ${metrics.avgSupervisionScore}/100`,
    strongestIndicator
      ? `Indikator terkuat: ${strongestIndicator.title} (${strongestIndicator.avg}/4.00)`
      : 'Indikator terkuat: belum ada observasi',
    weakestIndicator
      ? `Indikator paling perlu penguatan: ${weakestIndicator.title} (${weakestIndicator.avg}/4.00)`
      : 'Indikator perlu penguatan: belum ada observasi',
    `Pembelajaran Mendalam (PM): Pedagogis ${metrics.totalPMReports}, Lingkungan Belajar ${metrics.totalLearningEnv}, Digital ${metrics.totalDigitalPM}, Kemitraan ${metrics.totalPartnershipPM}`,
    `Manajerial & Strategi: Kedewasaan KS ${metrics.totalMaturity}, RPB ${metrics.totalRPB}, Quick Wins 30-60-90 ${metrics.totalQuickWins}, SOAR ${metrics.totalSOAR}, SWOT-TOWS ${metrics.totalSWOT}`,
    `Data Awal Masalah Kontekstual (${metrics.totalContextualProblems} rekam): contoh utama "${topContextualIssue}"`,
    `Refleksi 360° & Pesan Moral (${metrics.totalMoralFeedbacks} suara hati, rata-rata barometer ${metrics.avgMoralBarometer}/5.00): contoh "${topMoralTheme}"`
  ];

  return {
    metrics,
    strongestIndicator,
    weakestIndicator,
    topContextualIssue,
    topMoralTheme,
    digestText: digestLines.join('\n')
  };
}

const ALLOWED_DOMAINS: FindingDomainKey[] = [
  'Akademik & Pedagogik',
  'Manajerial & Kepemimpinan',
  'Pembelajaran Mendalam (PM)',
  'Iklim & Suara Hati 360°'
];

const ALLOWED_RECIPIENTS: ContributionRecipientKey[] = [
  'Guru & Pembelajaran Kelas',
  'Kepala Sekolah & Tata Kelola',
  'Pengawas & Ekosistem Binaan',
  'Konseptual / Best Practice Daerah'
];

function normalizeDomain(raw: string | undefined, idx: number): FindingDomainKey {
  const found = ALLOWED_DOMAINS.find((d) => raw?.toLowerCase().includes(d.split(' ')[0].toLowerCase()));
  return found || ALLOWED_DOMAINS[idx % ALLOWED_DOMAINS.length];
}

function normalizeRecipient(raw: string | undefined, idx: number): ContributionRecipientKey {
  const found = ALLOWED_RECIPIENTS.find((r) => raw?.toLowerCase().includes(r.split(' ')[0].toLowerCase()));
  return found || ALLOWED_RECIPIENTS[idx % ALLOWED_RECIPIENTS.length];
}

export async function generateCrossModuleSynthesis(
  bundle: CrossModuleInputBundle
): Promise<GeneratedSynthesisResult> {
  const { metrics, strongestIndicator, weakestIndicator, topContextualIssue, topMoralTheme, digestText } =
    computeCrossModuleSnapshot(bundle);

  try {
    const response = await fetch('/api/gemini/synthesis-contribution', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        supervisorName: bundle.supervisorName,
        scopeLabel: bundle.scopeLabel,
        academicYear: bundle.academicYear,
        semester: bundle.semester,
        snapshotMetrics: metrics,
        digestText
      })
    });

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return buildLocalCrossModuleAggregation(bundle, metrics, strongestIndicator, weakestIndicator, topContextualIssue, topMoralTheme, 'Mode statis: ringkasan disusun otomatis dari agregasi data nyata seluruh modul INSPIRO.');
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const msg = errData?.message || `Server mengembalikan status ${response.status}`;
      return buildLocalCrossModuleAggregation(
        bundle,
        metrics,
        strongestIndicator,
        weakestIndicator,
        topContextualIssue,
        topMoralTheme,
        `Layanan AI server belum aktif (${msg}); draf disusun langsung dari agregasi data modul INSPIRO.`
      );
    }

    const parsed = await response.json();
    const interpretations: FindingInterpretationItem[] = Array.isArray(parsed.interpretations)
      ? parsed.interpretations.map((item: Partial<FindingInterpretationItem>, idx: number) => ({
          id: `interp-ai-${Date.now()}-${idx}`,
          domain: normalizeDomain(item.domain, idx),
          findingTitle: item.findingTitle || `Temuan Lintas Modul ${idx + 1}`,
          empiricalData: item.empiricalData || '-',
          interpretation: item.interpretation || '-',
          rootCauseOrFactor: item.rootCauseOrFactor || '-',
          implication: item.implication || '-',
          priority:
            item.priority === 'Tinggi' || item.priority === 'Menengah' || item.priority === 'Penguatan'
              ? item.priority
              : 'Tinggi'
        }))
      : [];

    const contributions: ContributionDimensionItem[] = Array.isArray(parsed.contributions)
      ? parsed.contributions.map((item: Partial<ContributionDimensionItem>, idx: number) => ({
          id: `contrib-ai-${Date.now()}-${idx}`,
          recipient: normalizeRecipient(item.recipient, idx),
          title: item.title || `Kontribusi Nyata ${idx + 1}`,
          beforeState: item.beforeState || '-',
          concreteContribution: item.concreteContribution || '-',
          measuredImpact: item.measuredImpact || '-',
          supportingEvidence: item.supportingEvidence || '-'
        }))
      : [];

    const syntheses: SynthesisPropositionItem[] = Array.isArray(parsed.syntheses)
      ? parsed.syntheses.map((item: Partial<SynthesisPropositionItem>, idx: number) => ({
          id: `synth-ai-${Date.now()}-${idx}`,
          theme: item.theme || `Proposisi Sintesis ${idx + 1}`,
          crossModuleThread: item.crossModuleThread || 'Lintas Modul INSPIRO',
          synthesisStatement: item.synthesisStatement || '-',
          strategicRecommendation: item.strategicRecommendation || '-',
          picAndHorizon: item.picAndHorizon || 'Pengawas Pembina & Kepala Sekolah'
        }))
      : [];

    return {
      executiveSummary: parsed.executiveSummary || '',
      interpretations,
      contributions,
      syntheses,
      grandSynthesisStatement: parsed.grandSynthesisStatement || '',
      closingReflection: parsed.closingReflection || '',
      snapshotMetrics: metrics,
      source: 'gemini'
    };
  } catch {
    return buildLocalCrossModuleAggregation(
      bundle,
      metrics,
      strongestIndicator,
      weakestIndicator,
      topContextualIssue,
      topMoralTheme,
      'Draf disusun otomatis dari agregasi data nyata seluruh modul INSPIRO.'
    );
  }
}

function buildLocalCrossModuleAggregation(
  bundle: CrossModuleInputBundle,
  metrics: SynthesisSnapshotMetrics,
  strongestIndicator: { title: string; avg: number } | null,
  weakestIndicator: { title: string; avg: number } | null,
  topContextualIssue: string,
  topMoralTheme: string,
  notice: string
): GeneratedSynthesisResult {
  const pmTotal =
    metrics.totalPMReports + metrics.totalLearningEnv + metrics.totalDigitalPM + metrics.totalPartnershipPM;
  const manajerialTotal =
    metrics.totalMaturity + metrics.totalRPB + metrics.totalQuickWins + metrics.totalSOAR + metrics.totalSWOT;

  const interpretations: FindingInterpretationItem[] = [
    {
      id: `interp-loc-${Date.now()}-1`,
      domain: 'Akademik & Pedagogik',
      findingTitle: 'Profil Capaian Observasi Kelas 12 Indikator & Masalah Kontekstual',
      empiricalData: `Terekam ${metrics.totalSupervisions} laporan supervisi terhadap ${metrics.totalTeachers} guru dengan rerata skor ${metrics.avgSupervisionScore}/100.${strongestIndicator ? ` Indikator terkuat: ${strongestIndicator.title} (${strongestIndicator.avg}/4.00).` : ''}${weakestIndicator ? ` Indikator terendah: ${weakestIndicator.title} (${weakestIndicator.avg}/4.00).` : ''}`,
      interpretation:
        'Kekuatan pembelajaran guru telah terbangun pada aspek rutin kelas, sedangkan area yang skornya lebih rendah memerlukan pemodelan praktik langsung melalui coaching pasca-observasi.',
      rootCauseOrFactor: `Berkaitan erat dengan temuan Data Awal & Akar Masalah (${metrics.totalContextualProblems} rekam), antara lain: ${topContextualIssue}`,
      implication:
        'Prioritaskan pendampingan klinis alur TIRTA pada indikator terlemah sebelum memasuki siklus supervisi berikutnya.',
      priority: 'Tinggi'
    },
    {
      id: `interp-loc-${Date.now()}-2`,
      domain: 'Pembelajaran Mendalam (PM)',
      findingTitle: 'Keterpaduan 4 Elemen Pembelajaran Mendalam di Satuan Pendidikan',
      empiricalData: `Tercatat ${pmTotal} dokumen audit Pembelajaran Mendalam (Pedagogis: ${metrics.totalPMReports}, Lingkungan Belajar: ${metrics.totalLearningEnv}, Digital: ${metrics.totalDigitalPM}, Kemitraan: ${metrics.totalPartnershipPM}).`,
      interpretation:
        'Implementasi PM menunjukkan potensi kuat saat guru berani mengaitkan materi ajar dengan konteks nyata peserta didik dan lingkungan sosial sekitar sekolah.',
      rootCauseOrFactor:
        'Ketersediaan ruang kolaborasi komunitas belajar dan pendampingan pemanfaatan teknologi di level modifikasi–redefinisi menjadi penentu kecepatan adopsi.',
      implication:
        'Dorong pengimbasan praktik baik lintas kelas pada dimensi kemitraan keluarga dan pemanfaatan digital yang etis.',
      priority: 'Menengah'
    },
    {
      id: `interp-loc-${Date.now()}-3`,
      domain: 'Manajerial & Kepemimpinan',
      findingTitle: 'Kesiapan Kepemimpinan Kepala Sekolah & Strategi Pendampingan Berdiferensiasi',
      empiricalData: `Meliputi ${metrics.totalPrincipals} kepala sekolah binaan dengan ${manajerialTotal} dokumen strategis (Maturity: ${metrics.totalMaturity}, RPB: ${metrics.totalRPB}, Quick Wins: ${metrics.totalQuickWins}, SOAR: ${metrics.totalSOAR}, SWOT-TOWS: ${metrics.totalSWOT}).`,
      interpretation:
        'Kepala sekolah merespons lebih terstruktur ketika posisi kedewasaan manajerial dipetakan sejak awal dan diterjemahkan ke dalam langkah nyata 30-60-90 hari.',
      rootCauseOrFactor:
        'Keterhubungan antara prioritas Rapor Pendidikan, RPB Perdirjen GTK 4831/2023, dan rencana tindak lanjut RKAS meminimalkan program yang sekadar formalitas.',
      implication:
        'Lakukan evaluasi berkala status Quick Wins setiap kunjungan pengawas agar target hari ke-90 tuntas berdampak.',
      priority: 'Penguatan'
    },
    {
      id: `interp-loc-${Date.now()}-4`,
      domain: 'Iklim & Suara Hati 360°',
      findingTitle: 'Kesan Psikologis Guru & Kepala Sekolah terhadap Kehadiran Pengawas',
      empiricalData: `Terekam ${metrics.totalMoralFeedbacks} masukan pada portal Suara Hati 360° dengan rerata barometer etika pendampingan ${metrics.avgMoralBarometer}/5.00.`,
      interpretation:
        'Umpan balik 360° menegaskan bahwa ketenangan, kesediaan mendengar tanpa menghakimi, dan solusi praktis tanpa tambahan beban administrasi menjadi kunci diterimanya saran supervisi.',
      rootCauseOrFactor: `Refleksi lapangan menyoroti tema: "${topMoralTheme.slice(0, 140)}${topMoralTheme.length > 140 ? '...' : ''}"`,
      implication:
        'Pertahankan dialog empatik di awal sesi umpan balik serta buka terus akses Pintu Suara Hati Guru pasca-kunjungan.',
      priority: 'Tinggi'
    }
  ];

  const contributions: ContributionDimensionItem[] = [
    {
      id: `contrib-loc-${Date.now()}-1`,
      recipient: 'Guru & Pembelajaran Kelas',
      title: 'Pendampingan Reflektif Berbasis Bukti Observasi & Coaching TIRTA',
      beforeState:
        'Umpan balik supervisi kerap bersifat satu arah dan kurang terhubung dengan akar masalah nyata murid di kelas.',
      concreteContribution: `Menyediakan pemetaan ${metrics.totalSupervisions} supervisi akademik berbasis 12 indikator terukur serta rencana tindak lanjut spesifik bagi ${metrics.totalTeachers} guru.`,
      measuredImpact: `Rerata capaian supervisi mencapai ${metrics.avgSupervisionScore}/100 dengan arah perbaikan jelas pada indikator prioritas.`,
      supportingEvidence: 'Laporan Supervisi Akademik, Matriks 4 Kuadran Guru, dan Growth Tracker.'
    },
    {
      id: `contrib-loc-${Date.now()}-2`,
      recipient: 'Kepala Sekolah & Tata Kelola',
      title: 'Penyelarasan RPB, Diagnosis Kedewasaan KS, dan Quick Wins 30-60-90 Hari',
      beforeState:
        'Perencanaan perbaikan mutu manajerial belum seragam terhubung antara diagnosis awal dan eksekusi triwulanan.',
      concreteContribution: `Memfasilitasi ${metrics.totalRPB} dokumen RPB, ${metrics.totalMaturity} pemetaan kedewasaan KS, dan ${metrics.totalQuickWins} peta langkah 30-60-90 hari bagi ${metrics.totalPrincipals} kepala sekolah binaan.`,
      measuredImpact:
        'Terbentuknya tata kelola pendampingan berdiferensiasi yang transparan, terpantau progresnya, dan siap dijadikan bukti akuntabilitas.',
      supportingEvidence: 'Dokumen RPB, SWOT-TOWS, SOAR 4 Pilar PM, dan Peta Langkah 30-60-90.'
    },
    {
      id: `contrib-loc-${Date.now()}-3`,
      recipient: 'Pengawas & Ekosistem Binaan',
      title: 'Akuntabilitas Nurani melalui Refleksi 360° & Barometer Kehadiran',
      beforeState:
        'Belum tersedia mekanisme aman bagi guru di lapangan untuk memberi umpan balik balik kepada pengawas pembina.',
      concreteContribution: `Menghadirkan kanal Suara Hati Guru tanpa login & opsi anonim yang menghimpun ${metrics.totalMoralFeedbacks} catatan moral terstruktur.`,
      measuredImpact: `Skor Barometer Kehadiran Pengawas tercatat ${metrics.avgMoralBarometer}/5.00 sebagai cermin perbaikan sikap berkelanjutan.`,
      supportingEvidence: 'Jurnal Refleksi 360° & Komitmen Tindak Lanjut Pengawas.'
    },
    {
      id: `contrib-loc-${Date.now()}-4`,
      recipient: 'Konseptual / Best Practice Daerah',
      title: 'Arsitektur Ekosistem Kepengawasan Digital Terintegrasi INSPIRO',
      beforeState:
        'Data supervisi guru, manajerial kepala sekolah, dan refleksi lapangan terpisah dalam arsip manual.',
      concreteContribution:
        'Menghubungkan seluruh siklus pendampingan—mulai diagnosis akar masalah hingga sintesis kebijakan—dalam satu pangkalan data real-time.',
      measuredImpact:
        'Menyediakan bahan baku empiris yang valid untuk laporan kinerja dinas, pengimbasan Best Practice, dan kajian ilmiah pendidikan.',
      supportingEvidence: 'Peta Mutu Antar-Sekolah & Dossier Sintesis Terpadu INSPIRO.'
    }
  ];

  const syntheses: SynthesisPropositionItem[] = [
    {
      id: `synth-loc-${Date.now()}-1`,
      theme: 'Integrasi Diagnosis Kontekstual dengan Pendampingan Berdiferensiasi',
      crossModuleThread: 'Data Awal Akar Masalah → RPB & 4 Kuadran → Supervisi 12 Indikator → Coaching TIRTA',
      synthesisStatement:
        'Pendampingan pengawas menghasilkan perubahan praktik kelas paling nyata apabila dimulai dari pemetaan akar masalah kontekstual, dibedakan strateginya sesuai kesiapan guru/kepsek, dan dikawal melalui dialog reflektif.',
      strategicRecommendation:
        'Jadikan hasil indikator terlemah supervisi dan akar masalah sebagai fokus utama agenda kunjungan pada siklus berikutnya.',
      picAndHorizon: 'Pengawas Pembina & Tim Kombel Sekolah · Siklus Berjalan'
    },
    {
      id: `synth-loc-${Date.now()}-2`,
      theme: 'Ekosistem Pembelajaran Mendalam Bertumpu pada Tata Kelola Manajerial',
      crossModuleThread: 'Kedewasaan Manajerial KS + SWOT-TOWS/SOAR → 4 Elemen PM → Quick Wins 30-60-90 Hari',
      synthesisStatement:
        'Transformasi pedagogis, pemanfaatan digital, dan kemitraan belajar hanya berkelanjutan bila kepala sekolah menggerakkan iklim psikologis yang aman serta menyelaraskan prioritas anggaran dengan kebutuhan belajar murid.',
      strategicRecommendation:
        'Kawal pemenuhan target Quick Wins 30-60-90 hari pada setiap evaluasi bulanan kepala sekolah binaan.',
      picAndHorizon: 'Kepala Sekolah Binaan · Triwulan I–IV'
    },
    {
      id: `synth-loc-${Date.now()}-3`,
      theme: 'Kepengawasan Humanis Berbasis Data dan Keseimbangan Etik 360°',
      crossModuleThread: 'Growth Tracker Multi-Siklus + Peta Mutu + Barometer Suara Hati 360°',
      synthesisStatement:
        'Ketepatan analitik digital perlu diimbangi dengan kepekaan batin agar pengawasan tidak berubah menjadi kontrol mekanis, melainkan ruang aman yang memuliakan martabat pendidik.',
      strategicRecommendation:
        'Terus aktifkan Pintu Suara Hati Guru di akhir setiap sesi pembinaan untuk menjaga mutu layanan pengawas.',
      picAndHorizon: 'Pengawas Sekolah Pembina · Berkelanjutan'
    }
  ];

  return {
    executiveSummary: `Sintesis ini merangkum ${metrics.totalSupervisions} laporan supervisi akademik (${metrics.totalTeachers} guru), ${manajerialTotal} dokumen manajerial (${metrics.totalPrincipals} kepala sekolah), ${pmTotal} evaluasi Pembelajaran Mendalam, dan ${metrics.totalMoralFeedbacks} refleksi 360° untuk cakupan ${bundle.scopeLabel} pada TP ${bundle.academicYear} Semester ${bundle.semester}. Secara keseluruhan, pendekatan pendampingan berdiferensiasi berbasis data dan dialog reflektif terbukti menjaga mutu pembelajaran sekaligus kenyamanan psikologis warga sekolah.`,
    interpretations,
    contributions,
    syntheses,
    grandSynthesisStatement: `Melalui integrasi lintas modul INSPIRO di ${bundle.scopeLabel}, dapat disimpulkan bahwa akselerasi mutu pembelajaran terjadi ketika ketajaman data empiris (rerata supervisi ${metrics.avgSupervisionScore}/100) dipadukan dengan strategi pendampingan berdiferensiasi dan keteladanan etik pengawas (barometer ${metrics.avgMoralBarometer}/5.00), sehingga setiap temuan lapangan berujung pada kontribusi nyata yang terukur.`,
    closingReflection:
      'Setiap angka temuan adalah cermin ikhtiar sekolah binaan; tugas pengawas adalah menjembatani data tersebut menjadi harapan, dukungan nyata, dan pertumbuhan berkelanjutan bagi guru serta murid.',
    snapshotMetrics: metrics,
    source: 'local-aggregation',
    notice
  };
}
