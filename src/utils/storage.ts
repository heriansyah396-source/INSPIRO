/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DEFAULT_SETTINGS, SEED_SUPERVISIONS, SEED_TEACHERS } from '../data/seedData';
import { SEED_VISIT_AGENDAS } from '../data/seedAgendas';
import { SEED_COACHING_RECORDS } from '../data/seedCoaching';
import { SEED_LEARNING_ENV_RECORDS } from '../data/seedLearningEnv';
import { SEED_DIGITAL_PM_RECORDS } from '../data/seedDigitalPM';
import { SEED_CONTEXTUAL_PROBLEMS } from '../data/seedContextualProblems';
import { SEED_PARTNERSHIP_PM_RECORDS } from '../data/seedLearningPartnership';
import { SEED_SOAR_RECORDS } from '../data/seedSOAR';
import { SEED_SWOT_RECORDS } from '../data/seedSWOT';
import { SEED_PRO_CONTRA_RECORDS } from '../data/seedProContra';
import { SEED_RPB_RECORDS } from '../data/seedRPB';
import { SEED_QUICK_WINS_RECORDS } from '../data/seedQuickWins';
import { SEED_PRINCIPALS } from '../data/seedPrincipals';
import { SEED_PRINCIPAL_MATURITY_RECORDS } from '../data/seedPrincipalMaturity';
import { SEED_MANAGERIAL_EVALUATIONS } from '../data/seedManagerialEvaluations';
import { SEED_MORAL_FEEDBACK_RECORDS } from '../data/seedMoralFeedback';
import { SEED_SYNTHESIS_CONTRIBUTION_RECORDS } from '../data/seedSynthesisContribution';
import { SEED_RPP_REVIEW_RECORDS } from '../data/seedRppReview';
import { SEED_CONSTRUCTIVE_ALIGNMENT_RECORDS } from '../data/seedConstructiveAlignment';
import { SEED_MASDA_ARTICULATIONS } from '../data/seedMasda';
import { SEED_EMPAT_WAJAH_GURU } from '../data/seedEmpatWajahGuru';
import { SEED_PROFESSIONAL_BOUNDARIES } from '../data/seedProfessionalBoundaries';
import { DEFAULT_SIDRAP_LOGO, DEFAULT_TUTWURI_LOGO } from '../data/defaultLogos';
import {
  AppSettings,
  ManagedAccount,
  OBSERVATION_INDICATORS,
  RuleBasedAnalysis,
  SupervisionCategory,
  SupervisionRecord,
  Teacher,
  Principal,
  ManagerialActivityPhoto,
  ManagerialEvaluationRecord,
  PMReport,
  VisitAgenda,
  TirtaCoachingRecord,
  PMLearningEnvRecord,
  PMDigitalRecord,
  ContextualProblemRecord,
  PMLearningPartnershipRecord,
  SOARAnalysisRecord,
  SWOTAnalysisRecord,
  AcademicProContraRecord,
  AcademicProContraItem,
  RPBRecord,
  RPBItem,
  ManagerialMaturityRecord,
  QuickWinsRecord,
  QuickWinsActionItem,
  MoralFeedbackRecord,
  MoralAISynthesis,
  MORAL_CATEGORY_LABELS,
  MORAL_SOURCE_LABELS,
  SynthesisContributionRecord,
  RppReviewRecord,
  RPP_REVIEW_SECTIONS,
  RPP_REVIEW_INDICATORS,
  RPP_REVIEW_MAX_SCORE,
  ConstructiveAlignmentRecord,
  CONSTRUCTIVE_ALIGNMENT_TITLE,
  TRIANGULATION_BLUEPRINT,
  DOCUMENT_ALIGNMENT_ITEMS,
  DEEP_LEARNING_OBS_ITEMS,
  TEACHER_INTERVIEW_ITEMS,
  PRINCIPAL_INTERVIEW_ITEMS,
  EXPERT_VALIDATION_ITEMS,
  DOC_ALIGNMENT_CHECKLIST_LABELS,
  CA_DOC_MAX_SCORE,
  CA_OBS_MAX_SCORE,
  MasdaArticulationRecord,
  buildMasdaFullNarrative,
  EmpatWajahGuruRecord,
  EMPAT_WAJAH_DEFINITIONS,
  EMPAT_WAJAH_ETHICAL_NOTE,
  EMPAT_WAJAH_OBS_ITEMS,
  EMPAT_WAJAH_ROOT_CAUSE_FACTORS,
  ProfessionalBoundaryRecord,
  BOUNDARY_PRINCIPLE_NOTE,
  BOUNDARY_QUADRANT_META,
  BOUNDARY_REFLECTION_ITEMS,
  BOUNDARY_BIAS_SIGNALS
} from '../types/inspiro';

const TEACHERS_KEY = 'inspiro_teachers';
const PRINCIPALS_KEY = 'inspiro_principals';
const QUICK_WINS_RECORDS_KEY = 'inspiro_quick_wins_records_v1';
const MANAGERIAL_EVALUATIONS_KEY = 'inspiro_managerial_evaluations';
const SUPERVISIONS_KEY = 'inspiro_supervisions';
const SETTINGS_KEY = 'inspiro_settings';
const VISIT_AGENDAS_KEY = 'inspiro_visit_agendas';
const LEARNING_ENV_RECORDS_KEY = 'inspiro_learning_env_records';
const DIGITAL_PM_RECORDS_KEY = 'inspiro_digital_pm_records';
const PARTNERSHIP_PM_RECORDS_KEY = 'inspiro_pm_partnership_records';
const CONTEXTUAL_PROBLEMS_KEY = 'inspiro_contextual_problems';
const COACHING_RECORDS_KEY = 'inspiro_coaching_records';
const SOAR_RECORDS_KEY = 'inspiro_soar_records';
const SWOT_RECORDS_KEY = 'inspiro_swot_records';
const PRO_CONTRA_RECORDS_KEY = 'inspiro_pro_contra_records';
const RPB_RECORDS_KEY = 'inspiro_rpb_records';
const PRINCIPAL_MATURITY_RECORDS_KEY = 'inspiro_principal_maturity_records';
const MORAL_FEEDBACK_KEY = 'inspiro_moral_feedback_records_v1';
const SYNTHESIS_CONTRIBUTION_KEY = 'inspiro_synthesis_contribution_records_v1';
const RPP_REVIEW_KEY = 'inspiro_rpp_review_records_v1';
const CONSTRUCTIVE_ALIGNMENT_KEY = 'inspiro_constructive_alignment_records_v1';

// Helper to safely parse JSON from localStorage
function safeParse<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return fallback;
  }
}

// 1. Teachers CRUD
export function getTeachers(): Teacher[] {
  const teachers = safeParse<Teacher[]>(TEACHERS_KEY, []);
  if (teachers.length === 0) {
    // Seed initial data
    saveTeachers(SEED_TEACHERS);
    return SEED_TEACHERS;
  }
  return teachers;
}

export function saveTeachers(teachers: Teacher[]): void {
  try {
    localStorage.setItem(TEACHERS_KEY, JSON.stringify(teachers));
  } catch (e) {
    console.error('Error saving teachers:', e);
  }
}

export function addTeacher(teacher: Omit<Teacher, 'id' | 'createdAt'>): Teacher {
  const current = getTeachers();
  const newTeacher: Teacher = {
    ...teacher,
    id: `G${String(current.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [newTeacher, ...current];
  saveTeachers(updated);
  return newTeacher;
}

export function updateTeacher(id: string, updates: Partial<Teacher>): boolean {
  const current = getTeachers();
  const index = current.findIndex((t) => t.id === id);
  if (index === -1) return false;
  current[index] = { ...current[index], ...updates };
  saveTeachers(current);
  return true;
}

export function deleteTeacher(id: string): boolean {
  const current = getTeachers();
  const filtered = current.filter((t) => t.id !== id);
  if (filtered.length === current.length) return false;
  saveTeachers(filtered);
  return true;
}

// 1.5. Principals (Kepala Sekolah Binaan) CRUD
export function getPrincipals(): Principal[] {
  const principals = safeParse<Principal[]>(PRINCIPALS_KEY, []);
  if (principals.length === 0) {
    savePrincipals(SEED_PRINCIPALS);
    return SEED_PRINCIPALS;
  }
  return principals;
}

export function savePrincipals(principals: Principal[]): void {
  try {
    localStorage.setItem(PRINCIPALS_KEY, JSON.stringify(principals));
  } catch (e) {
    console.error('Error saving principals:', e);
  }
}

export function addPrincipal(principal: Omit<Principal, 'id' | 'createdAt'>): Principal {
  const current = getPrincipals();
  const newPrincipal: Principal = {
    ...principal,
    id: `KS${String(current.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-4)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [newPrincipal, ...current];
  savePrincipals(updated);
  return newPrincipal;
}

export function updatePrincipal(id: string, updates: Partial<Principal>): boolean {
  const current = getPrincipals();
  const index = current.findIndex((p) => p.id === id);
  if (index === -1) return false;
  current[index] = { ...current[index], ...updates, updatedAt: new Date().toISOString() };
  savePrincipals(current);
  return true;
}

export function deletePrincipal(id: string): boolean {
  const current = getPrincipals();
  const filtered = current.filter((p) => p.id !== id);
  if (filtered.length === current.length) return false;
  savePrincipals(filtered);
  return true;
}

export function getPrincipalById(id: string): Principal | null {
  const current = getPrincipals();
  return current.find((p) => p.id === id) || null;
}

// 1.6. Managerial Supervision (8 Dimensi Skala 1-4) CRUD
export function getManagerialEvaluations(): ManagerialEvaluationRecord[] {
  const records = safeParse<ManagerialEvaluationRecord[]>(MANAGERIAL_EVALUATIONS_KEY, []);
  if (records.length === 0) {
    saveManagerialEvaluations(SEED_MANAGERIAL_EVALUATIONS);
    return SEED_MANAGERIAL_EVALUATIONS;
  }
  return records;
}

export function saveManagerialEvaluations(records: ManagerialEvaluationRecord[]): void {
  try {
    localStorage.setItem(MANAGERIAL_EVALUATIONS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving managerial evaluations:', e);
  }
}

export function saveManagerialEvaluation(record: ManagerialEvaluationRecord): void {
  const current = getManagerialEvaluations();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: ManagerialEvaluationRecord[];

  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [record, ...current];
  }
  saveManagerialEvaluations(updated);

  // Automatically update the Principal's managerial summary in real time!
  if (record.principalId) {
    updatePrincipal(record.principalId, {
      statusSupervisiManajerial: record.status === 'selesai' ? 'Selesai' : 'Terjadwal',
      skorManajerialTerakhir: record.finalScore,
      predikatManajerial: record.predicate,
      tanggalSupervisiTerakhir: record.date,
      catatanPengawas: record.catatanPengawas,
      rekomendasiManajerial: record.rekomendasiManajerial,
      documentationPhotos: record.documentationPhotos
    });
  }
}

/**
 * Update foto kegiatan supervisi manajerial untuk seorang kepala sekolah
 * Sekaligus menyinkronkan foto ke evaluasi manajerial jika sudah ada
 */
export function updatePrincipalPhotos(
  principalId: string,
  photos: ManagerialActivityPhoto[]
): boolean {
  const updatedPrincipal = updatePrincipal(principalId, {
    documentationPhotos: photos
  });

  const evaluations = getManagerialEvaluations();
  const evalIdx = evaluations.findIndex((e) => e.principalId === principalId);
  if (evalIdx >= 0) {
    evaluations[evalIdx] = {
      ...evaluations[evalIdx],
      documentationPhotos: photos,
      updatedAt: new Date().toISOString()
    };
    saveManagerialEvaluations(evaluations);
  }

  return updatedPrincipal;
}

export function deleteManagerialEvaluation(id: string): boolean {
  const current = getManagerialEvaluations();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveManagerialEvaluations(filtered);
  return true;
}

export function getManagerialEvaluationByPrincipalId(principalId: string): ManagerialEvaluationRecord | null {
  const current = getManagerialEvaluations();
  return current.find((r) => r.principalId === principalId) || null;
}

// 2. Supervisions CRUD
export function getSupervisions(): SupervisionRecord[] {
  const records = safeParse<SupervisionRecord[]>(SUPERVISIONS_KEY, []);
  if (records.length === 0) {
    saveSupervisions(SEED_SUPERVISIONS);
    return SEED_SUPERVISIONS;
  }
  // Auto-migrate any legacy placeholder supervisor name in existing records
  let migrated = false;
  const currentSettings = safeParse<AppSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
  const updated = records.map((r) => {
    const isLegacy =
      r.identity?.namaSupervisor === 'Drs. H. Suryanto, M.Pd.' ||
      r.identity?.namaSupervisor?.toLowerCase().includes('rustina') ||
      r.identity?.namaSupervisor?.includes('Heriansyah.') ||
      r.identity?.namaSupervisor?.includes('HERIANSYAH.');

    if (isLegacy) {
      migrated = true;
      return {
        ...r,
        identity: {
          ...r.identity,
          namaSupervisor: currentSettings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
          nipSupervisor: currentSettings.supervisorNip || '19830819 201001 1 002',
          jabatanSupervisor: currentSettings.supervisorRole || 'Pengawas Sekolah Pembina'
        }
      };
    }
    return r;
  });
  if (migrated) {
    saveSupervisions(updated);
    return updated;
  }
  return records;
}

export function saveSupervisions(records: SupervisionRecord[]): void {
  try {
    localStorage.setItem(SUPERVISIONS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving supervisions:', e);
  }
}

export function getSupervisionById(id: string): SupervisionRecord | undefined {
  return getSupervisions().find((s) => s.id === id);
}

export function saveSupervisionRecord(record: SupervisionRecord): void {
  const current = getSupervisions();
  const index = current.findIndex((s) => s.id === record.id);
  if (index >= 0) {
    current[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    current.unshift({ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  saveSupervisions(current);
}

export function deleteSupervisionRecord(id: string): boolean {
  const current = getSupervisions();
  const filtered = current.filter((s) => s.id !== id);
  if (filtered.length === current.length) return false;
  saveSupervisions(filtered);
  return true;
}

// 3. Settings
export function getSettings(): AppSettings {
  const current = safeParse<AppSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
  // Auto-migrate legacy placeholder name or incorrect supervisor name/NIP
  const isRustinaOrLegacy =
    !current.supervisorName ||
    current.supervisorName.toLowerCase().includes('rustina') ||
    current.supervisorName.toLowerCase().includes('suryanto') ||
    current.supervisorName.includes('Heriansyah.') ||
    current.supervisorName.includes('HERIANSYAH.') ||
    current.supervisorName === 'Heriansyah, S.Si., S.Pd., M.Pd' ||
    current.supervisorNip.replace(/\s+/g, '') === '196812311995122017' ||
    current.supervisorNip.replace(/\s+/g, '') === '196805121994121002' ||
    current.supervisorRole === 'Kepala Sekolah / Supervisor Akademik';

  const isOldNip =
    !current.supervisorNip ||
    current.supervisorNip.includes('19820415') ||
    current.supervisorNip.replace(/\s+/g, '') === '198204152008011007';

  const needsRankMigrate =
    !current.supervisorRank ||
    current.supervisorRank.includes('Pembina Tk. I / IV.b') ||
    current.supervisorRank.includes('IV.b');

  const needsGovMigrate =
    !current.governmentAgency ||
    current.governmentAgency.includes('PROVINSI / KABUPATEN / KOTA') ||
    current.governmentAgency.includes('KABUPATEN / KOTA');

  const needsLogoMigrate = !current.logoUrl;

  if (isRustinaOrLegacy || isOldNip || needsRankMigrate || needsGovMigrate || needsLogoMigrate) {
    const updated: AppSettings = {
      ...current,
      governmentAgency: current.governmentAgency && !current.governmentAgency.includes('PROVINSI / KABUPATEN / KOTA')
        ? current.governmentAgency
        : 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG',
      schoolCity: current.schoolCity === 'Kota Pendidikan' ? 'Kabupaten Sidenreng Rappang' : (current.schoolCity || 'Kabupaten Sidenreng Rappang'),
      schoolAddress: current.schoolAddress?.includes('Jl. Pemuda')
        ? 'Jl. Harapan Baru Blok C No. 22, Pangkajene, Watang Pulu, Kab. Sidenreng Rappang'
        : (current.schoolAddress || 'Jl. Harapan Baru Blok C No. 22, Pangkajene, Watang Pulu, Kab. Sidenreng Rappang'),
      supervisorName: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
      supervisorRole: current.supervisorRole && current.supervisorRole !== 'Kepala Sekolah / Supervisor Akademik'
        ? current.supervisorRole
        : 'Pengawas Sekolah Pembina',
      supervisorNip: isOldNip ? '19830819 201001 1 002' : (current.supervisorNip || '19830819 201001 1 002'),
      supervisorRank: needsRankMigrate ? 'Penata Tk. I / III.d' : (current.supervisorRank || 'Penata Tk. I / III.d'),
      logoUrl: current.logoUrl || DEFAULT_SIDRAP_LOGO,
      logoRightUrl: current.logoRightUrl || DEFAULT_TUTWURI_LOGO
    };
    saveSettings(updated);
    return updated;
  }
  return current;
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));

    // Also update existing supervisions to reflect the updated supervisor name & role
    const supervisions = safeParse<SupervisionRecord[]>(SUPERVISIONS_KEY, []);
    if (supervisions.length > 0) {
      let changed = false;
      const updated = supervisions.map((s) => {
        const isLegacySupervisor =
          !s.identity.namaSupervisor ||
          s.identity.namaSupervisor === 'Drs. H. Suryanto, M.Pd.' ||
          s.identity.namaSupervisor.toLowerCase().includes('rustina') ||
          s.identity.nipSupervisor?.replace(/\s+/g, '') === '196812311995122017' ||
          s.identity.namaSupervisor === settings.supervisorName;

        if (isLegacySupervisor) {
          changed = true;
          return {
            ...s,
            identity: {
              ...s.identity,
              namaSupervisor: settings.supervisorName,
              nipSupervisor: settings.supervisorNip,
              jabatanSupervisor: settings.supervisorRole,
              satuanPendidikan: settings.schoolName || s.identity.satuanPendidikan
            }
          };
        }
        return s;
      });
      if (changed) {
        localStorage.setItem(SUPERVISIONS_KEY, JSON.stringify(updated));
      }
    }
  } catch (e) {
    console.error('Error saving settings:', e);
  }
}

// 4. Calculations
export function calculateScore(scores: Record<number, number>): {
  totalScore: number;
  finalScore: number;
  category: SupervisionCategory;
} {
  let totalScore = 0;
  for (let i = 1; i <= 12; i++) {
    const val = scores[i] || 0;
    totalScore += val;
  }

  // Formula: (Total Skor / 48) * 100
  const rawFinal = (totalScore / 48) * 100;
  const finalScore = Number(rawFinal.toFixed(1));

  let category: SupervisionCategory = 'Kurang (K)';
  if (finalScore >= 91) {
    category = 'Amat Baik (SB)';
  } else if (finalScore >= 81) {
    category = 'Baik (B)';
  } else if (finalScore >= 71) {
    category = 'Cukup (C)';
  } else {
    category = 'Kurang (K)';
  }

  return { totalScore, finalScore, category };
}

// 5. Rule-Based Analysis Engine (Kurikulum Merdeka)
export function analyzeSupervision(record: SupervisionRecord): RuleBasedAnalysis {
  const scores = record.scores || {};
  const strengths: RuleBasedAnalysis['strengths'] = [];
  const growthAreas: RuleBasedAnalysis['growthAreas'] = [];
  const recommendations: RuleBasedAnalysis['recommendations'] = [];

  // Breakdown per Stage
  let pTotal = 0;
  let iTotal = 0;
  let clTotal = 0;

  OBSERVATION_INDICATORS.forEach((ind) => {
    const sc = scores[ind.id] || 0;
    const note = record.notes[ind.id] || ind.description;

    if (ind.section === 'pendahuluan') pTotal += sc;
    else if (ind.section === 'inti') iTotal += sc;
    else if (ind.section === 'penutup') clTotal += sc;

    if (sc === 4) {
      strengths.push({
        id: ind.id,
        title: ind.title,
        score: sc,
        comment: note
      });
    } else if (sc <= 2) {
      growthAreas.push({
        id: ind.id,
        title: ind.title,
        score: sc,
        comment: note
      });
    }
  });

  // If no indicators <= 2, find the lowest score to offer constructive growth
  if (growthAreas.length === 0) {
    let minScore = 5;
    OBSERVATION_INDICATORS.forEach((ind) => {
      const sc = scores[ind.id] || 0;
      if (sc < minScore) minScore = sc;
    });

    OBSERVATION_INDICATORS.forEach((ind) => {
      const sc = scores[ind.id] || 0;
      if (sc === minScore && sc < 4) {
        growthAreas.push({
          id: ind.id,
          title: ind.title,
          score: sc,
          comment: record.notes[ind.id] || `Dapat terus dioptimalkan agar mencapai predikat Sangat Baik (skor 4).`
        });
      }
    });
  }

  // If no strengths score 4, grab score 3
  if (strengths.length === 0) {
    OBSERVATION_INDICATORS.forEach((ind) => {
      const sc = scores[ind.id] || 0;
      if (sc === 3) {
        strengths.push({
          id: ind.id,
          title: ind.title,
          score: sc,
          comment: record.notes[ind.id] || ind.description
        });
      }
    });
  }

  // Specific Pedagogical Recommendations (Rule-Based)
  // Indikator 2: Asesmen awal
  if ((scores[2] || 0) <= 3) {
    recommendations.push({
      category: 'Asesmen Awal & Kesiapan Murid',
      action: 'Lakukan asesmen diagnostik non-kognitif dan kognitif singkat di awal tema untuk memetakan kesiapan murid sebelum merancang modul ajar.',
      reference: 'Panduan Pembelajaran dan Asesmen (PPA) Kurikulum Merdeka'
    });
  }

  // Indikator 5: Pembelajaran Berdiferensiasi
  if ((scores[5] || 0) <= 3) {
    recommendations.push({
      category: 'Pembelajaran Berdiferensiasi',
      action: 'Terapkan diferensiasi proses melalui pemberian bimbingan berjenjang (scaffolding) dan LKPD bertingkat (tiered task) sesuai kelompok kesiapan belajar.',
      reference: 'Prinsip Diferensiasi Konten, Proses, dan Produk Ditjen GTK Kemendikbudristek'
    });
  }

  // Indikator 6: HOTS & 4C
  if ((scores[6] || 0) <= 3) {
    recommendations.push({
      category: 'Keterampilan Berpikir Tingkat Tinggi (HOTS)',
      action: 'Gunakan pertanyaan pemantik terbuka (C4-C6) yang memancing rasa penasaran murid dan dorong kolaborasi pemecahan masalah nyata.',
      reference: 'Model Pembelajaran Inovatif Berbasis Masalah & Proyek (PBL/PjBL)'
    });
  }

  // Indikator 8: Manajemen Kelas & Disiplin Positif
  if ((scores[8] || 0) <= 3) {
    recommendations.push({
      category: 'Disiplin Positif & Budaya Positif',
      action: 'Gunakan segitiga restitusi dan kuatkan keyakinan kelas yang disepakati bersama secara partisipatif untuk menggantikan sanksi atau teguran reaktif.',
      reference: 'Penerapan Disiplin Positif Ki Hadjar Dewantara & Teori Kontrol Dr. William Glasser'
    });
  }

  // Indikator 9: Integrasi KSE
  if ((scores[9] || 0) <= 3) {
    recommendations.push({
      category: 'Kompetensi Sosial Emosional (KSE)',
      action: 'Sisipkan latihan kesadaran penuh (Mindfulness / Teknik STOP) sebelum memulai aktivitas inti atau saat murid mulai lelah guna memulihkan fokus.',
      reference: 'Modul Guru Penggerak: Pembelajaran Sosial Emosional (CASEL Framework)'
    });
  }

  // Indikator 11: Asesmen Formatif Akhir
  if ((scores[11] || 0) <= 3) {
    recommendations.push({
      category: 'Asesmen Formatif & Umpan Balik',
      action: 'Alokasikan minimal 10 menit di akhir sesi untuk instrumen exit ticket singkat 2 soal atau cek pemahaman mandiri agar data capaian hari itu terekam.',
      reference: 'Asesmen Formatif Berkelanjutan untuk Memperbaiki Mutu Pembelajaran'
    });
  }

  // Indikator 7: Media IT & TPACK
  if ((scores[7] || 0) <= 3) {
    recommendations.push({
      category: 'Teknologi & Media Pembelajaran (TPACK)',
      action: 'Optimalkan media digital interaktif seperti Canva for Education, Quizizz, simulasi virtual PhET, atau modul ajar dari PMM.',
      reference: 'Pemanfaatan Teknologi Informasi Kurikulum Merdeka'
    });
  }

  // Default recommendation if all high
  if (recommendations.length === 0) {
    recommendations.push({
      category: 'Pengimbasan & Praktik Baik',
      action: 'Praktik pembelajaran telah mencapai standar Amat Baik. Guru didorong menjadi narasumber berbagi praktik baik di Komunitas Belajar (Kombel) sekolah atau MGMP.',
      reference: 'Pemberdayaan Komunitas Belajar Sekolah (Platform Merdeka Mengajar)'
    });
  }

  return {
    strengths,
    growthAreas,
    recommendations,
    breakdown: {
      pendahuluan: {
        total: pTotal,
        max: 12,
        percentage: Math.round((pTotal / 12) * 100)
      },
      inti: {
        total: iTotal,
        max: 24,
        percentage: Math.round((iTotal / 24) * 100)
      },
      penutup: {
        total: clTotal,
        max: 12,
        percentage: Math.round((clTotal / 12) * 100)
      }
    }
  };
}

// 6. Data Backup & Reset
export function exportDataAsJson(): string {
  const data = {
    app: 'INSPIRO',
    version: '1.0',
    exportDate: new Date().toISOString(),
    teachers: getTeachers(),
    supervisions: getSupervisions(),
    settings: getSettings()
  };
  return JSON.stringify(data, null, 2);
}

export function importDataFromJson(jsonStr: string): { success: boolean; message: string } {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || (!parsed.teachers && !parsed.supervisions)) {
      return { success: false, message: 'Format berkas JSON tidak valid atau bukan berkas INSPIRO.' };
    }
    if (Array.isArray(parsed.teachers)) {
      saveTeachers(parsed.teachers);
    }
    if (Array.isArray(parsed.supervisions)) {
      saveSupervisions(parsed.supervisions);
    }
    if (parsed.settings && typeof parsed.settings === 'object') {
      saveSettings(parsed.settings);
    }
    return { success: true, message: 'Data supervisi berhasil dipulihkan dari berkas backup!' };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Kesalahan parsing JSON';
    return { success: false, message: `Gagal membaca berkas: ${errorMsg}` };
  }
}

export function resetToDemoData(): void {
  saveTeachers(SEED_TEACHERS);
  savePrincipals(SEED_PRINCIPALS);
  saveManagerialEvaluations(SEED_MANAGERIAL_EVALUATIONS);
  saveSupervisions(SEED_SUPERVISIONS);
  saveSettings(DEFAULT_SETTINGS);
  saveManagedAccounts(DEFAULT_ACCOUNTS);
  saveVisitAgendas(SEED_VISIT_AGENDAS);
}

// 7. Managed Accounts (Pengawas & Kepala Sekolah Binaan)
const MANAGED_ACCOUNTS_KEY = 'inspiro_managed_accounts';

export const DEFAULT_ACCOUNTS: ManagedAccount[] = [
  {
    id: 'acc-pengawas-01',
    email: 'heriansyah396@gmail.com',
    password: '19081983',
    name: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    nip: '19830819 201001 1 002',
    role: 'pengawas',
    schoolName: 'Dinas Pendidikan / Seluruh Sekolah Binaan',
    createdAt: '2026-09-01T08:00:00Z'
  },
  {
    id: 'acc-kepsek-01',
    email: 'kepsek.smpn1@belajar.id',
    password: 'kepsek123',
    name: 'Dra. Hj. Nurhasanah, M.Pd.',
    nip: '19720815 199802 2 003',
    role: 'kepala_sekolah',
    schoolName: 'SMP Negeri 1 Merdeka Nusantara',
    createdAt: '2026-09-01T08:30:00Z'
  },
  {
    id: 'acc-kepsek-02',
    email: 'kepsek.smpn2@belajar.id',
    password: 'kepsek123',
    name: 'Drs. Bambang Irawan, M.Pd.',
    nip: '19690312 199512 1 001',
    role: 'kepala_sekolah',
    schoolName: 'SMP Negeri 2 Merdeka Nusantara',
    createdAt: '2026-09-02T09:00:00Z'
  }
];

export function getManagedAccounts(): ManagedAccount[] {
  const accounts = safeParse<ManagedAccount[]>(MANAGED_ACCOUNTS_KEY, []);
  if (accounts.length === 0) {
    saveManagedAccounts(DEFAULT_ACCOUNTS);
    return DEFAULT_ACCOUNTS;
  }

  // Ensure the primary Pengawas account has the updated name, NIP, and password
  const pengawasIdx = accounts.findIndex(
    (a) => a.email.toLowerCase() === 'heriansyah396@gmail.com' || a.role === 'pengawas'
  );
  if (pengawasIdx !== -1) {
    let changed = false;
    if (accounts[pengawasIdx].password === 'pengawas123') {
      accounts[pengawasIdx].password = '19081983';
      changed = true;
    }
    if (
      accounts[pengawasIdx].name.toLowerCase().includes('rustina') ||
      accounts[pengawasIdx].name.toLowerCase().includes('suryanto') ||
      accounts[pengawasIdx].name.includes('Heriansyah.') ||
      accounts[pengawasIdx].name.includes('HERIANSYAH.') ||
      accounts[pengawasIdx].name === 'Heriansyah, S.Si., S.Pd., M.Pd' ||
      accounts[pengawasIdx].nip?.replace(/\s+/g, '') === '196812311995122017' ||
      accounts[pengawasIdx].nip?.includes('19820415') ||
      accounts[pengawasIdx].name !== 'HERIANSYAH, S.Si., S.Pd., M.Pd'
    ) {
      accounts[pengawasIdx].name = 'HERIANSYAH, S.Si., S.Pd., M.Pd';
      accounts[pengawasIdx].nip = '19830819 201001 1 002';
      accounts[pengawasIdx].email = 'heriansyah396@gmail.com';
      changed = true;
    }
    if (changed) {
      saveManagedAccounts(accounts);
    }
  } else {
    accounts.unshift(DEFAULT_ACCOUNTS[0]);
    saveManagedAccounts(accounts);
  }

  return accounts;
}

export function saveManagedAccounts(accounts: ManagedAccount[]): void {
  try {
    localStorage.setItem(MANAGED_ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch (e) {
    console.error('Error saving managed accounts:', e);
  }
}

export function addManagedAccount(account: Omit<ManagedAccount, 'id' | 'createdAt'>): ManagedAccount {
  const current = getManagedAccounts();
  const newAccount: ManagedAccount = {
    ...account,
    id: `acc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    createdAt: new Date().toISOString()
  };
  const updated = [...current, newAccount];
  saveManagedAccounts(updated);
  return newAccount;
}

export function deleteManagedAccount(id: string): boolean {
  const current = getManagedAccounts();
  const filtered = current.filter((a) => a.id !== id);
  if (filtered.length === current.length) return false;
  saveManagedAccounts(filtered);
  return true;
}

export function updateManagedAccountPassword(emailOrId: string, newPass: string): boolean {
  if (!emailOrId || !newPass) return false;
  const current = getManagedAccounts();
  const trimmed = emailOrId.trim().toLowerCase();
  let updated = false;

  const newList = current.map((acc) => {
    if (
      acc.id === emailOrId ||
      acc.email.toLowerCase() === trimmed ||
      acc.email.toLowerCase().split('@')[0] === trimmed
    ) {
      updated = true;
      return { ...acc, password: newPass };
    }
    return acc;
  });

  if (updated) {
    saveManagedAccounts(newList);
    // Keep active session in sync if matching
    const activeRaw = localStorage.getItem('inspiro_active_session');
    if (activeRaw) {
      try {
        const active = JSON.parse(activeRaw);
        if (
          active.email?.toLowerCase() === trimmed ||
          active.uid === emailOrId
        ) {
          localStorage.setItem(
            'inspiro_active_session',
            JSON.stringify({ ...active, password: newPass })
          );
        }
      } catch (e) {
        // ignore
      }
    }
  }
  return updated;
}

export function authenticateUser(emailOrUsername: string, pass: string): ManagedAccount | null {
  if (!emailOrUsername.trim() || !pass) return null;
  const current = getManagedAccounts();
  const trimmedUser = emailOrUsername.trim().toLowerCase();
  const cleanNip = trimmedUser.replace(/\s+/g, '');
  const cleanPass = pass.trim();

  const found = current.find((a) => {
    const accEmail = a.email.toLowerCase();
    const accUsername = accEmail.split('@')[0];
    const accNip = a.nip ? a.nip.replace(/\s+/g, '') : '';

    return (
      accEmail === trimmedUser ||
      accUsername === trimmedUser ||
      (accNip.length >= 6 && accNip === cleanNip)
    );
  });

  if (found && found.password && (found.password === pass || found.password === cleanPass)) {
    return found;
  }
  return null;
}

// ========================================================================
// 8. PM Management Reports (Praktik Pedagogis) Storage
// ========================================================================
const PM_REPORTS_KEY = 'inspiro_pm_reports';

export const DEFAULT_PM_REPORTS: PMReport[] = [
  {
    id: 'pm-rep-01',
    schoolName: 'SMP Negeri 1 Merdeka Nusantara',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    assessorName: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    assessorRole: 'Pengawas Sekolah',
    assessorNip: '19830819 201001 1 002',
    headmasterName: 'Dra. Hj. Nurhasanah, M.Pd.',
    headmasterNip: '19720815 199802 2 003',
    evalDate: '2026-09-28',
    dimension1: {
      score: 25,
      level: 'sangat_baik',
      notes: 'Laporan mencakup seluruh tahapan (pra-observasi, observasi kelas 12 indikator, dan pasca/refleksi) secara lengkap, runtut, dan konsisten.',
      evidenceNotes: 'Terdokumentasi 8 sesi pra-observasi, lembar skor observasi 12 indikator tervalidasi, dan catatan wawancara pasca-observasi lengkap.'
    },
    dimension2: {
      score: 25,
      level: 'sangat_baik',
      notes: 'Data sangat lengkap, objektif, berbasis indikator PM (Praktik Pedagogis), dan menunjukkan praktik nyata di kelas.',
      evidenceNotes: 'Disertai catatan perilaku murid konkrit, rubrik diferensiasi konten & proses, dan deskripsi keterlibatan murid.'
    },
    dimension3: {
      score: 25,
      level: 'sangat_baik',
      notes: 'Umpan balik berbasis data, konstruktif, mendorong refleksi guru, dan berorientasi perbaikan.',
      evidenceNotes: 'Wawancara pasca-observasi berlangsung dua arah dengan teknik coaching GROW, mendorong guru menemukan solusi mandiri.'
    },
    dimension4: {
      score: 25,
      level: 'sangat_baik',
      notes: 'Tindak lanjut jelas, spesifik, berkelanjutan (coaching, PLC, perbaikan pembelajaran), dan terukur.',
      evidenceNotes: 'Jadwal tindak lanjut terjadwal dalam Komunitas Belajar (Kombel) sekolah dengan target penilaian modul ajar revisi dalam 3 pekan.'
    },
    totalScore: 100,
    predicate: 'Amat Baik (A)',
    generalNotes: 'Pengelolaan Praktik Pedagogis (PM) di SMP Negeri 1 Merdeka Nusantara telah berjalan sangat efektif dan menjadi rujukan praktik baik bagi sekolah binaan lainnya.',
    recommendation: 'Pertahankan budaya coaching reflektif antar guru sejawat dan perluas desiminasi modul ajar berdiferensiasi ke jejaring MGMP sub-rayon.',
    interventionPlan: 'Pendampingan keberlanjutan Komunitas Praktisi (PLC) untuk inovasi asesmen formatif berbasis digital.',
    status: 'final',
    createdAt: '2026-09-28T10:00:00Z',
    updatedAt: '2026-09-28T14:30:00Z'
  },
  {
    id: 'pm-rep-02',
    schoolName: 'SMP Negeri 2 Merdeka Nusantara',
    semester: 'Ganjil',
    academicYear: '2026/2027',
    assessorName: 'HERIANSYAH, S.Si., S.Pd., M.Pd',
    assessorRole: 'Pengawas Sekolah',
    assessorNip: '19830819 201001 1 002',
    headmasterName: 'Drs. Bambang Irawan, M.Pd.',
    headmasterNip: '19690312 199512 1 001',
    evalDate: '2026-09-30',
    dimension1: {
      score: 25,
      level: 'sangat_baik',
      notes: 'Laporan mencakup seluruh tahapan secara lengkap dan runtut.',
      evidenceNotes: 'Seluruh tahap pra, observasi, dan pasca telah diinput oleh Kepala Sekolah ke dalam sistem.'
    },
    dimension2: {
      score: 18.75,
      level: 'baik',
      notes: 'Data lengkap dan objektif berbasis indikator PM, namun bukti catatan deskriptif perilaku murid masih perlu diperdalam.',
      evidenceNotes: 'Skor 12 indikator terisi lengkap, deskripsi kualitatif fokus perilaku beberapa guru masih bersifat garis besar.'
    },
    dimension3: {
      score: 18.75,
      level: 'baik',
      notes: 'Umpan balik konstruktif dan terarah, proses refleksi guru perlu lebih mandiri.',
      evidenceNotes: 'Guru merespon umpan balik dengan baik, perlu pendampingan agar guru lebih kritis menemukan akar tantangan kelas.'
    },
    dimension4: {
      score: 18.75,
      level: 'baik',
      notes: 'Tindak lanjut spesifik, rencana coaching dan forum PLC perlu dipastikan jadwal eksekusinya.',
      evidenceNotes: 'RTL telah memuat target waktu 1 bulan, pendampingan lanjutan di Komunitas Belajar masih dalam tahap penjadwalan.'
    },
    totalScore: 81.25,
    predicate: 'Baik (B)',
    generalNotes: 'Pengelolaan PM menunjukkan komitmen tinggi dalam siklus supervisi Kurikulum Merdeka. Perlu penguatan pada dokumentasi bukti perilaku otentik di kelas.',
    recommendation: 'Tingkatkan keterampilan Kepala Sekolah dalam teknik observasi berbasis bukti perilaku (evidence-based observation).',
    interventionPlan: 'Workshop mini teknik coaching observasi kelas dan penguatan Komunitas Belajar sekolah.',
    status: 'final',
    createdAt: '2026-09-30T09:15:00Z',
    updatedAt: '2026-09-30T13:45:00Z'
  }
];

export function getPMReports(): PMReport[] {
  const list = safeParse<PMReport[]>(PM_REPORTS_KEY, []);
  if (list.length === 0) {
    savePMReports(DEFAULT_PM_REPORTS);
    return DEFAULT_PM_REPORTS;
  }
  return list;
}

export function savePMReports(reports: PMReport[]): void {
  try {
    localStorage.setItem(PM_REPORTS_KEY, JSON.stringify(reports));
  } catch (e) {
    console.error('Error saving PM reports:', e);
  }
}

export function savePMReport(report: PMReport): void {
  const current = getPMReports();
  const index = current.findIndex((r) => r.id === report.id);
  let updated: PMReport[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...report, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...report, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  savePMReports(updated);
}

export function deletePMReport(id: string): boolean {
  const current = getPMReports();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  savePMReports(filtered);
  return true;
}

export function getPMReportById(id: string): PMReport | null {
  const current = getPMReports();
  return current.find((r) => r.id === id) || null;
}

// 7. Visit Agendas CRUD (Kalender Supervisi & Agenda Kunjungan)
export function getVisitAgendas(): VisitAgenda[] {
  const agendas = safeParse<VisitAgenda[]>(VISIT_AGENDAS_KEY, []);
  if (agendas.length === 0) {
    saveVisitAgendas(SEED_VISIT_AGENDAS);
    return SEED_VISIT_AGENDAS;
  }
  // Auto-merge managerial supervision seed agendas if not present
  const hasManagerial = agendas.some((a) => a.visitType === 'supervisi_manajerial');
  if (!hasManagerial) {
    const managerialSeeds = SEED_VISIT_AGENDAS.filter((a) => a.visitType === 'supervisi_manajerial');
    if (managerialSeeds.length > 0) {
      const merged = [...agendas, ...managerialSeeds];
      saveVisitAgendas(merged);
      return merged;
    }
  }
  return agendas;
}

export function saveVisitAgendas(agendas: VisitAgenda[]): void {
  try {
    localStorage.setItem(VISIT_AGENDAS_KEY, JSON.stringify(agendas));
  } catch (e) {
    console.error('Error saving visit agendas:', e);
  }
}

export function saveVisitAgenda(agenda: VisitAgenda): void {
  const current = getVisitAgendas();
  const index = current.findIndex((a) => a.id === agenda.id);
  let updated: VisitAgenda[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...agenda, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...agenda, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveVisitAgendas(updated);
}

export function deleteVisitAgenda(id: string): boolean {
  const current = getVisitAgendas();
  const filtered = current.filter((a) => a.id !== id);
  if (filtered.length === current.length) return false;
  saveVisitAgendas(filtered);
  return true;
}

export function getVisitAgendaById(id: string): VisitAgenda | null {
  const current = getVisitAgendas();
  return current.find((a) => a.id === id) || null;
}

// 8. Jurnal Coaching Dialogis Alur TIRTA CRUD
export function getCoachingRecords(): TirtaCoachingRecord[] {
  const records = safeParse<TirtaCoachingRecord[]>(COACHING_RECORDS_KEY, []);
  if (records.length === 0) {
    saveCoachingRecords(SEED_COACHING_RECORDS);
    return SEED_COACHING_RECORDS;
  }
  return records;
}

export function saveCoachingRecords(records: TirtaCoachingRecord[]): void {
  try {
    localStorage.setItem(COACHING_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving coaching records:', e);
  }
}

export function saveCoachingRecord(record: TirtaCoachingRecord): void {
  const current = getCoachingRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: TirtaCoachingRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveCoachingRecords(updated);
}

export function deleteCoachingRecord(id: string): boolean {
  const current = getCoachingRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveCoachingRecords(filtered);
  return true;
}

export function getCoachingRecordById(id: string): TirtaCoachingRecord | null {
  const current = getCoachingRecords();
  return current.find((r) => r.id === id) || null;
}

// ========================================================================
// 10. PM LEARNING ENVIRONMENT (LINGKUNGAN PEMBELAJARAN) STORAGE
// Fokus: Iklim Psikologis (Keamanan Emosional) & Efisiensi Waktu Belajar
// ========================================================================

export function getLearningEnvRecords(): PMLearningEnvRecord[] {
  const records = safeParse<PMLearningEnvRecord[]>(LEARNING_ENV_RECORDS_KEY, []);
  if (records.length === 0) {
    saveLearningEnvRecords(SEED_LEARNING_ENV_RECORDS);
    return SEED_LEARNING_ENV_RECORDS;
  }
  return records;
}

export function saveLearningEnvRecords(records: PMLearningEnvRecord[]): void {
  try {
    localStorage.setItem(LEARNING_ENV_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving learning env records:', e);
  }
}

export function saveLearningEnvRecord(record: PMLearningEnvRecord): void {
  const current = getLearningEnvRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: PMLearningEnvRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveLearningEnvRecords(updated);
}

export function deleteLearningEnvRecord(id: string): boolean {
  const current = getLearningEnvRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveLearningEnvRecords(filtered);
  return true;
}

export function getLearningEnvRecordById(id: string): PMLearningEnvRecord | null {
  const current = getLearningEnvRecords();
  return current.find((r) => r.id === id) || null;
}

// ========================================================================
// 11. PM DIGITAL UTILIZATION (PEMANFAATAN DIGITAL) STORAGE
// Fokus: Leveraging Digital for Deep Learning & Evaluasi SAMR
// ========================================================================

export function getDigitalPMRecords(): PMDigitalRecord[] {
  const records = safeParse<PMDigitalRecord[]>(DIGITAL_PM_RECORDS_KEY, []);
  if (records.length === 0) {
    saveDigitalPMRecords(SEED_DIGITAL_PM_RECORDS);
    return SEED_DIGITAL_PM_RECORDS;
  }
  return records;
}

export function saveDigitalPMRecords(records: PMDigitalRecord[]): void {
  try {
    localStorage.setItem(DIGITAL_PM_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving digital PM records:', e);
  }
}

export function saveDigitalPMRecord(record: PMDigitalRecord): void {
  const current = getDigitalPMRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: PMDigitalRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveDigitalPMRecords(updated);
}

export function deleteDigitalPMRecord(id: string): boolean {
  const current = getDigitalPMRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveDigitalPMRecords(filtered);
  return true;
}

export function getDigitalPMRecordById(id: string): PMDigitalRecord | null {
  const current = getDigitalPMRecords();
  return current.find((r) => r.id === id) || null;
}

// ========================================================================
// 12. DATA AWAL MASALAH & AKAR MASALAH KONTEKSTUAL STORAGE
// Fokus: Realita Ruang Kelas, Wawancara, Bukti Fisik, & Solusi Terarah
// ========================================================================

export function getContextualProblems(): ContextualProblemRecord[] {
  const records = safeParse<ContextualProblemRecord[]>(CONTEXTUAL_PROBLEMS_KEY, []);
  if (records.length === 0) {
    saveContextualProblems(SEED_CONTEXTUAL_PROBLEMS);
    return SEED_CONTEXTUAL_PROBLEMS;
  }
  return records;
}

export function saveContextualProblems(records: ContextualProblemRecord[]): void {
  try {
    localStorage.setItem(CONTEXTUAL_PROBLEMS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving contextual problems:', e);
  }
}

export function saveContextualProblem(record: ContextualProblemRecord): void {
  const current = getContextualProblems();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: ContextualProblemRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveContextualProblems(updated);
}

export function deleteContextualProblem(id: string): boolean {
  const current = getContextualProblems();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveContextualProblems(filtered);
  return true;
}

export function getContextualProblemById(id: string): ContextualProblemRecord | null {
  const current = getContextualProblems();
  return current.find((r) => r.id === id) || null;
}

// ========================================================================
// 13. PROGRAM PENGELOLAAN PEMBELAJARAN MENDALAM (PM) - ELEMEN KEMITRAAN PEMBELAJARAN
// Fokus: Aliansi Murid-Guru, Antarmurid, Orang Tua, & Komunitas / Dunia Nyata
// ========================================================================

export function getPartnershipPMRecords(): PMLearningPartnershipRecord[] {
  const records = safeParse<PMLearningPartnershipRecord[]>(PARTNERSHIP_PM_RECORDS_KEY, []);
  if (records.length === 0) {
    savePartnershipPMRecords(SEED_PARTNERSHIP_PM_RECORDS);
    return SEED_PARTNERSHIP_PM_RECORDS;
  }
  return records;
}

export function savePartnershipPMRecords(records: PMLearningPartnershipRecord[]): void {
  try {
    localStorage.setItem(PARTNERSHIP_PM_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving partnership PM records:', e);
  }
}

export function savePartnershipPMRecord(record: PMLearningPartnershipRecord): void {
  const current = getPartnershipPMRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: PMLearningPartnershipRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  savePartnershipPMRecords(updated);
}

export function deletePartnershipPMRecord(id: string): boolean {
  const current = getPartnershipPMRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  savePartnershipPMRecords(filtered);
  return true;
}

export function getPartnershipPMRecordById(id: string): PMLearningPartnershipRecord | null {
  const current = getPartnershipPMRecords();
  return current.find((r) => r.id === id) || null;
}

// ========================================================================
// 14. SOAR STRATEGIC ANALYSIS STORAGE (4 KERANGKA PEMBELAJARAN MENDALAM)
// Fokus: Strengths, Opportunities, Aspirations, Results & Inkuiri Apresiatif
// ========================================================================

export function getSOARRecords(): SOARAnalysisRecord[] {
  const records = safeParse<SOARAnalysisRecord[]>(SOAR_RECORDS_KEY, []);
  if (records.length === 0) {
    saveSOARRecords(SEED_SOAR_RECORDS);
    return SEED_SOAR_RECORDS;
  }
  return records;
}

export function saveSOARRecords(records: SOARAnalysisRecord[]): void {
  try {
    localStorage.setItem(SOAR_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving SOAR records:', e);
  }
}

export function saveSOARRecord(record: SOARAnalysisRecord): void {
  const current = getSOARRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: SOARAnalysisRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveSOARRecords(updated);
}

export function deleteSOARRecord(id: string): boolean {
  const current = getSOARRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveSOARRecords(filtered);
  return true;
}

export function getSOARRecordById(id: string): SOARAnalysisRecord | null {
  const current = getSOARRecords();
  return current.find((r) => r.id === id) || null;
}

/**
 * Export Matriks Analisis SOAR Kepemimpinan 4 Pilar PM ke format Microsoft Word (.doc)
 * dengan tata letak resmi Kedinasan Kabupaten Sidenreng Rappang
 */
export function exportSOARToWord(record: SOARAnalysisRecord, settings: AppSettings): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Kabupaten Sidenreng Rappang';
  const supervisorName = record.leadSupervisor || settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd';
  const supervisorNip = record.supervisorNip || settings.supervisorNip || '19830819 201001 1 002';
  const supervisorRole = record.supervisorRole || settings.supervisorRole || 'Pengawas Sekolah Madya';
  const headmasterName = record.headmasterName || 'Dra. Hj. Nurhasanah, M.Pd.';
  const headmasterNip = record.headmasterNip || '19720815 199802 2 003';

  // Group items by quadrant
  const strengths = record.items.filter((i) => i.quadrant === 'strength');
  const opportunities = record.items.filter((i) => i.quadrant === 'opportunity');
  const aspirations = record.items.filter((i) => i.quadrant === 'aspiration');
  const results = record.items.filter((i) => i.quadrant === 'result');

  const renderItemsList = (items: typeof record.items) => {
    if (items.length === 0) return '<em>Belum ada butir terdaftar</em>';
    return `<ol style="margin-left: 18px; padding-left: 0;">
      ${items
        .map(
          (it) => `
        <li style="margin-bottom: 8px;">
          <strong>[${it.pillar.toUpperCase()}] ${it.title}</strong>
          <span style="color: #64748b; font-size: 9.5pt;">(${it.assetType || 'Aset'})</span><br/>
          <span>${it.description}</span><br/>
          <span style="font-size: 9.5pt; color: #047857;"><strong>Bukti/Metrik:</strong> ${it.evidenceOrMetric}</span>
        </li>
      `
        )
        .join('')}
    </ol>`;
  };

  const renderStrategiesTable = () => {
    if (!record.strategies || record.strategies.length === 0) {
      return '<p><em>Belum ada inisiatif strategis yang dirumuskan.</em></p>';
    }
    return `
      <table border="1" cellpadding="6" cellspacing="0" style="border-collapse: collapse; width: 100%; margin-top: 10px; font-size: 10pt;">
        <thead>
          <tr style="background-color: #f1f5f9; text-align: left;">
            <th style="width: 8%;">Tipe</th>
            <th style="width: 25%;">Nama Inisiatif Strategis</th>
            <th style="width: 27%;">Langkah Aksi Konkret</th>
            <th style="width: 20%;">Target Capaian & Pilar</th>
            <th style="width: 10%;">Waktu</th>
            <th style="width: 10%;">PIC</th>
          </tr>
        </thead>
        <tbody>
          ${record.strategies
            .map(
              (s) => `
            <tr>
              <td style="font-weight: bold; text-align: center; background-color: #f8fafc;">${s.type}</td>
              <td><strong>${s.title}</strong><br/><small style="color: #475569;">${s.description}</small></td>
              <td>
                <ul style="margin: 0; padding-left: 14px;">
                  ${s.actionSteps.map((step) => `<li>${step}</li>`).join('')}
                </ul>
              </td>
              <td>
                <strong>${s.targetOutcome}</strong><br/>
                <small style="color: #0284c7;">Pilar: ${s.linkedPillars.join(', ')}</small>
              </td>
              <td>${s.timeline}</td>
              <td>${s.pic}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>
    `;
  };

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Laporan Matriks Analisis SOAR Kepemimpinan Pembelajaran</title>
      <style>
        body {
          font-family: 'Calibri', 'Times New Roman', sans-serif;
          font-size: 11pt;
          line-height: 1.35;
          color: #0f172a;
          margin: 20px;
        }
        .header-kop {
          text-align: center;
          border-bottom: 3px double #000;
          padding-bottom: 12px;
          margin-bottom: 20px;
        }
        .header-kop h3 { margin: 0; font-size: 13pt; text-transform: uppercase; font-weight: bold; }
        .header-kop h2 { margin: 2px 0; font-size: 15pt; text-transform: uppercase; font-weight: bold; }
        .header-kop h1 { margin: 2px 0; font-size: 16pt; text-transform: uppercase; font-weight: bold; }
        .header-kop p { margin: 2px 0; font-size: 10pt; font-style: italic; color: #334155; }
        .title-doc {
          text-align: center;
          margin-top: 15px;
          margin-bottom: 15px;
        }
        .title-doc h2 { margin: 0; font-size: 14pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 10.5pt; font-weight: bold; }
        .table-info { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 10.5pt; }
        .table-info td { padding: 4px 6px; vertical-align: top; }
        .matrix-table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        .matrix-table td { width: 50%; vertical-align: top; padding: 12px; border: 1.5pt solid #cbd5e1; }
        .q-title { font-size: 12pt; font-weight: bold; padding: 6px 10px; border-radius: 4px; margin-bottom: 8px; text-transform: uppercase; }
        .q-s { background-color: #d1fae5; color: #065f46; border-left: 5px solid #059669; }
        .q-o { background-color: #fef3c7; color: #92400e; border-left: 5px solid #d97706; }
        .q-a { background-color: #e0f2fe; color: #075985; border-left: 5px solid #0284c7; }
        .q-r { background-color: #f3e8ff; color: #6b21a8; border-left: 5px solid #9333ea; }
        .signature-table { width: 100%; margin-top: 35px; border-collapse: collapse; }
        .signature-table td { width: 50%; text-align: center; vertical-align: top; font-size: 11pt; }
      </style>
    </head>
    <body>
      <div class="header-kop">
        <h3>${agency}</h3>
        <h2>DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
        <h1>KOORDINATOR PENGAWAS SEKOLAH MENENGAH PERTAMA</h1>
        <p>Alamat: Kompleks Perkantoran SKPD Jl. Harapan Baru No. 1, ${schoolCity} - Sulawesi Selatan</p>
      </div>

      <div class="title-doc">
        <h2>BERITA ACARA & MATRIKS ANALISIS STRATEGIS SOAR</h2>
        <p>PENDEKATAN INKUIRI APRESIATIF & 4 KERANGKA PEMBELAJARAN MENDALAM (PM)</p>
      </div>

      <table class="table-info">
        <tr>
          <td style="width: 22%;"><strong>Satuan Pendidikan</strong></td>
          <td style="width: 3%;">:</td>
          <td style="width: 45%;">${record.schoolName} (NPSN: ${record.schoolNpsn})</td>
          <td style="width: 15%;"><strong>Tahun Pelajaran</strong></td>
          <td style="width: 3%;">:</td>
          <td>${record.academicYear}</td>
        </tr>
        <tr>
          <td><strong>Fokus Analisis</strong></td>
          <td>:</td>
          <td>${record.title}</td>
          <td><strong>Semester</strong></td>
          <td>:</td>
          <td>${record.semester}</td>
        </tr>
        <tr>
          <td><strong>Tahapan Inkuiri 4D</strong></td>
          <td>:</td>
          <td>Tahap <strong>${record.appreciativeInquiryStage}</strong> (Discovery - Dream - Design - Destiny)</td>
          <td><strong>Tanggal</strong></td>
          <td>:</td>
          <td>${record.date}</td>
        </tr>
        <tr>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td colspan="4">${supervisorName} (NIP. ${supervisorNip})</td>
        </tr>
      </table>

      <div style="background-color: #f8fafc; border-left: 4px solid #3b82f6; padding: 10px 14px; margin-bottom: 16px; font-size: 10.5pt;">
        <strong>Catatan Sintesis Kepemimpinan Pengawas:</strong><br/>
        <em>"${record.synthesisNotes}"</em>
      </div>

      <h3 style="font-size: 12pt; text-transform: uppercase; margin-bottom: 8px;">I. MATRIKS 4 KUADRAN SOAR (STRENGTHS, OPPORTUNITIES, ASPIRATIONS, RESULTS)</h3>

      <table class="matrix-table">
        <tr>
          <td>
            <div class="q-title q-s">S - STRENGTHS (Kekuatan & Aset Riil)</div>
            <p style="font-size: 9.5pt; color: #475569; margin-top: 0;"><em>Modal utama internal sekolah & praktik pedagogis bermutu tinggi yang telah terbukti.</em></p>
            ${renderItemsList(strengths)}
          </td>
          <td>
            <div class="q-title q-o">O - OPPORTUNITIES (Peluang Ungkitan)</div>
            <p style="font-size: 9.5pt; color: #475569; margin-top: 0;"><em>Peluang kolaborasi eksternal, dukungan kedinasan, & kemitraan komunitas Sidrap.</em></p>
            ${renderItemsList(opportunities)}
          </td>
        </tr>
        <tr>
          <td>
            <div class="q-title q-a">A - ASPIRATIONS (Aspirasi & Impian)</div>
            <p style="font-size: 9.5pt; color: #475569; margin-top: 0;"><em>Visi pembelajaran mendalam ideal yang menyalakan gairah belajar murid & guru.</em></p>
            ${renderItemsList(aspirations)}
          </td>
          <td>
            <div class="q-title q-r">R - RESULTS (Hasil & Metrik Terukur)</div>
            <p style="font-size: 9.5pt; color: #475569; margin-top: 0;"><em>Bukti autentik dampak keberhasilan, karya nyata murid, & indikator kinerja kunci.</em></p>
            ${renderItemsList(results)}
          </td>
        </tr>
      </table>

      <h3 style="font-size: 12pt; text-transform: uppercase; margin-top: 24px; margin-bottom: 8px;">II. RENCANA INISIATIF STRATEGIS KOMBINASI (S-O, S-A, O-R, A-R)</h3>
      ${renderStrategiesTable()}

      <table class="signature-table">
        <tr>
          <td>
            Mengetahui,<br/>
            Kepala Sekolah ${record.schoolName}
            <br/><br/><br/><br/><br/>
            <strong><u>${headmasterName}</u></strong><br/>
            NIP. ${headmasterNip}
          </td>
          <td>
            ${schoolCity}, ${record.date}<br/>
            Pengawas Sekolah Pembina
            <br/><br/><br/><br/><br/>
            <strong><u>${supervisorName}</u></strong><br/>
            NIP. ${supervisorNip}<br/>
            <span>${supervisorRole}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = record.schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `Analisis_SOAR_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================================================================
// 15. SWOT & TOWS MATRIX STRATEGIC ANALYSIS STORAGE
// Supervisi Manajerial Kepala Sekolah: Strengths, Weaknesses, Opportunities, Threats & Strategi TOWS
// ========================================================================

export function getSWOTRecords(): SWOTAnalysisRecord[] {
  const records = safeParse<SWOTAnalysisRecord[]>(SWOT_RECORDS_KEY, []);
  if (records.length === 0) {
    saveSWOTRecords(SEED_SWOT_RECORDS);
    return SEED_SWOT_RECORDS;
  }
  return records;
}

export function saveSWOTRecords(records: SWOTAnalysisRecord[]): void {
  try {
    localStorage.setItem(SWOT_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving SWOT records:', e);
  }
}

export function saveSWOTRecord(record: SWOTAnalysisRecord): void {
  const current = getSWOTRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: SWOTAnalysisRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveSWOTRecords(updated);
}

export function deleteSWOTRecord(id: string): boolean {
  const current = getSWOTRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveSWOTRecords(filtered);
  return true;
}

export function getSWOTRecordById(id: string): SWOTAnalysisRecord | null {
  const current = getSWOTRecords();
  return current.find((r) => r.id === id) || null;
}

export function getSWOTRecordByPrincipalId(principalId: string): SWOTAnalysisRecord | null {
  const current = getSWOTRecords();
  return current.find((r) => r.principalId === principalId) || null;
}

/**
 * Export Matriks Analisis SWOT & TOWS Supervisi Manajerial ke format Microsoft Word (.doc)
 * dengan kop dan tata letak resmi Kedinasan Kabupaten Sidenreng Rappang
 */
export function exportSWOTToWord(record: SWOTAnalysisRecord, settings: AppSettings): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Kabupaten Sidenreng Rappang';
  const supervisorName = record.supervisorName || settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd';
  const supervisorNip = record.supervisorNip || settings.supervisorNip || '19830819 201001 1 002';
  const supervisorRole = record.supervisorRole || settings.supervisorRole || 'Pengawas Sekolah Pembina';
  const supervisorRank = record.supervisorRank || settings.supervisorRank || 'Penata Tk. I / III.d';
  const headmasterName = record.headmasterName || 'Dra. Hj. Nurhasanah, M.Pd.';
  const headmasterNip = record.headmasterNip || '-';
  const headmasterRank = record.headmasterRank || '-';
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

  // Group items by quadrant
  const strengths = record.items.filter((i) => i.quadrant === 'strength');
  const weaknesses = record.items.filter((i) => i.quadrant === 'weakness');
  const opportunities = record.items.filter((i) => i.quadrant === 'opportunity');
  const threats = record.items.filter((i) => i.quadrant === 'threat');

  const renderItemsList = (items: typeof record.items, badgeBg: string, badgeColor: string) => {
    if (items.length === 0) return '<em>Belum ada butir analisis terdaftar</em>';
    return `<ol style="margin-left: 18px; padding-left: 0; line-height: 1.4;">
      ${items
        .map(
          (it, idx) => `
        <li style="margin-bottom: 8px;">
          <strong>${it.title}</strong>
          <span style="display:inline-block; font-size:8pt; padding:1px 6px; border-radius:3px; background-color:${badgeBg}; color:${badgeColor}; font-weight:bold;">
            ${it.dimension || 'Umum'}
          </span><br/>
          <span style="font-size:9.5pt; color:#334155;">${it.description}</span><br/>
          <span style="font-size:9pt; color:#047857;"><strong>Bukti/Dampak:</strong> ${it.impactOrEvidence || '-'}</span>
        </li>
      `
        )
        .join('')}
    </ol>`;
  };

  const renderStrategiesTable = () => {
    if (record.strategies.length === 0) {
      return '<p><em>Belum ada formulasi strategi TOWS yang disusun.</em></p>';
    }

    const soStrategies = record.strategies.filter((s) => s.type === 'S-O');
    const woStrategies = record.strategies.filter((s) => s.type === 'W-O');
    const stStrategies = record.strategies.filter((s) => s.type === 'S-T');
    const wtStrategies = record.strategies.filter((s) => s.type === 'W-T');

    const renderStrategyGroup = (
      typeLabel: string,
      typeSub: string,
      strats: typeof record.strategies,
      headerBg: string,
      headerColor: string
    ) => {
      return `
        <div style="margin-bottom: 14px;">
          <div style="background-color:${headerBg}; color:${headerColor}; padding:6px 10px; font-weight:bold; font-size:11pt; border-radius:4px; margin-bottom:6px;">
            ${typeLabel} — <span style="font-size:9.5pt; font-weight:normal;">${typeSub}</span>
          </div>
          ${
            strats.length === 0
              ? '<p style="font-size:9.5pt; color:#64748b; margin-left:10px;"><em>Tidak ada inisiatif strategi khusus untuk kuadran ini.</em></p>'
              : `<table style="width:100%; border-collapse:collapse; margin-bottom:8px; font-size:9.5pt;">
                <thead>
                  <tr style="background-color:#f1f5f9; text-align:left;">
                    <th style="border:1px solid #cbd5e1; padding:6px; width:4%;">No</th>
                    <th style="border:1px solid #cbd5e1; padding:6px; width:30%;">Nama Inisiatif Strategis</th>
                    <th style="border:1px solid #cbd5e1; padding:6px; width:36%;">Rencana Aksi &amp; Uraian</th>
                    <th style="border:1px solid #cbd5e1; padding:6px; width:18%;">Target Output</th>
                    <th style="border:1px solid #cbd5e1; padding:6px; width:12%;">PIC &amp; Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  ${strats
                    .map(
                      (st, idx) => `
                    <tr>
                      <td style="border:1px solid #cbd5e1; padding:6px; text-align:center; vertical-align:top;">${idx + 1}</td>
                      <td style="border:1px solid #cbd5e1; padding:6px; vertical-align:top;">
                        <strong>${st.title}</strong><br/>
                        <span style="font-size:8.5pt; color:#0369a1;">Prioritas: ${st.priority}</span>
                      </td>
                      <td style="border:1px solid #cbd5e1; padding:6px; vertical-align:top;">
                        <p style="margin:0 0 4px 0;">${st.description}</p>
                        ${
                          st.actionPlan && st.actionPlan.length > 0
                            ? `<ul style="margin:2px 0 0 16px; padding:0; font-size:9pt; color:#475569;">
                                ${st.actionPlan.map((ap) => `<li>${ap}</li>`).join('')}
                              </ul>`
                            : ''
                        }
                      </td>
                      <td style="border:1px solid #cbd5e1; padding:6px; vertical-align:top;">${st.targetOutput || '-'}</td>
                      <td style="border:1px solid #cbd5e1; padding:6px; vertical-align:top; font-size:8.5pt;">
                        <strong>${st.pic || '-'}</strong><br/>
                        <span style="color:#64748b;">${st.timeline || '-'}</span><br/>
                        <span style="color:#16a34a; font-weight:bold;">[${st.status}]</span>
                      </td>
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>`
          }
        </div>
      `;
    };

    return `
      ${renderStrategyGroup('1. STRATEGI S-O (MAXI - MAXI)', 'Memanfaatkan Kekuatan (S) untuk Merebut Peluang (O)', soStrategies, '#dcfce7', '#14532d')}
      ${renderStrategyGroup('2. STRATEGI W-O (MINI - MAXI)', 'Meminimalkan Kelemahan (W) dengan Memanfaatkan Peluang (O)', woStrategies, '#fef9c3', '#713f12')}
      ${renderStrategyGroup('3. STRATEGI S-T (MAXI - MINI)', 'Menggunakan Kekuatan (S) untuk Mengatasi Ancaman (T)', stStrategies, '#e0e7ff', '#312e81')}
      ${renderStrategyGroup('4. STRATEGI W-T (MINI - MINI)', 'Meminimalkan Kelemahan (W) dan Menghindari Ancaman (T)', wtStrategies, '#ffe4e6', '#881337')}
    `;
  };

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Laporan Matriks Analisis SWOT & TOWS Supervisi Manajerial</title>
      <style>
        body {
          font-family: 'Calibri', 'Times New Roman', sans-serif;
          font-size: 11pt;
          line-height: 1.35;
          color: #0f172a;
          margin: 20px;
        }
        .header-kop {
          text-align: center;
          border-bottom: 3px double #000;
          padding-bottom: 12px;
          margin-bottom: 18px;
        }
        .header-kop h3 { margin: 0; font-size: 12.5pt; text-transform: uppercase; font-weight: bold; }
        .header-kop h2 { margin: 2px 0; font-size: 14pt; text-transform: uppercase; font-weight: bold; }
        .header-kop h1 { margin: 2px 0; font-size: 15pt; text-transform: uppercase; font-weight: bold; }
        .header-kop p { margin: 2px 0; font-size: 9.5pt; font-style: italic; color: #334155; }
        .title-doc {
          text-align: center;
          margin-top: 10px;
          margin-bottom: 14px;
        }
        .title-doc h2 { margin: 0; font-size: 13.5pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 10.5pt; font-weight: bold; color: #1e293b; }
        .table-info { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10pt; }
        .table-info td { padding: 3px 6px; vertical-align: top; }
        .matrix-table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
        .matrix-table td { width: 50%; vertical-align: top; padding: 10px; border: 1.5pt solid #cbd5e1; }
        .q-title { font-size: 11pt; font-weight: bold; padding: 5px 8px; border-radius: 4px; margin-bottom: 8px; text-transform: uppercase; }
        .q-s { background-color: #dcfce7; color: #166534; border-left: 5px solid #16a34a; }
        .q-w { background-color: #fee2e2; color: #991b1b; border-left: 5px solid #dc2626; }
        .q-o { background-color: #e0f2fe; color: #075985; border-left: 5px solid #0284c7; }
        .q-t { background-color: #ffedd5; color: #9a3412; border-left: 5px solid #ea580c; }
        .signature-table { width: 100%; margin-top: 30px; border-collapse: collapse; }
        .signature-table td { width: 50%; text-align: center; vertical-align: top; font-size: 10.5pt; }
      </style>
    </head>
    <body>
      <!-- KOP RESMI DINAS PENDIDIKAN DAN KEBUDAYAAN DENGAN LOGO RESMI GANDA -->
      <table style="width:100%; border:none; border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:18px;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">
              ${agency.toUpperCase()}
            </div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">
              DINAS PENDIDIKAN DAN KEBUDAYAAN
            </div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">
              KOORDINATOR PENGAWAS SEKOLAH MENENGAH PERTAMA
            </div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">
              Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)
            </div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>INSTRUMEN ANALISIS STRATEGIS SWOT &amp; MATRIKS TOWS</h2>
        <p>SUPERVISI MANAJERIAL TATA KELOLA KEPALA SEKOLAH</p>
      </div>

      <table class="table-info">
        <tr>
          <td style="width: 22%;"><strong>Satuan Pendidikan</strong></td>
          <td style="width: 3%;">:</td>
          <td style="width: 45%;">${record.schoolName} (NPSN: ${record.schoolNpsn})</td>
          <td style="width: 15%;"><strong>Tahun Pelajaran</strong></td>
          <td style="width: 3%;">:</td>
          <td>${record.academicYear}</td>
        </tr>
        <tr>
          <td><strong>Kepala Sekolah</strong></td>
          <td>:</td>
          <td>${headmasterName}</td>
          <td><strong>Semester</strong></td>
          <td>:</td>
          <td>${record.semester}</td>
        </tr>
        <tr>
          <td><strong>NIP / Pangkat</strong></td>
          <td>:</td>
          <td>${headmasterNip} (${headmasterRank})</td>
          <td><strong>Tanggal Supervisi</strong></td>
          <td>:</td>
          <td>${record.date}</td>
        </tr>
        <tr>
          <td><strong>Fokus Pengawasan</strong></td>
          <td>:</td>
          <td>${record.focusArea}</td>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td>${supervisorName}</td>
        </tr>
      </table>

      <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 8px 12px; margin-bottom: 14px; font-size: 10pt;">
        <strong>Catatan Sintesis Pengawas Pembina:</strong><br/>
        <em>"${record.supervisorNotes || '-'}"</em>
      </div>

      <h3 style="font-size: 11.5pt; text-transform: uppercase; margin-bottom: 6px;">I. MATRIKS 4 KUADRAN SWOT (STRENGTHS, WEAKNESSES, OPPORTUNITIES, THREATS)</h3>

      <table class="matrix-table">
        <tr>
          <td>
            <div class="q-title q-s">S - STRENGTHS (Kekuatan Internal)</div>
            <p style="font-size: 9pt; color: #475569; margin-top: 0;"><em>Keunggulan nyata manajerial, kompetensi pendidik, sarpras, &amp; budaya sekolah.</em></p>
            ${renderItemsList(strengths, '#dcfce7', '#15803d')}
          </td>
          <td>
            <div class="q-title q-w">W - WEAKNESSES (Kelemahan Internal)</div>
            <p style="font-size: 9pt; color: #475569; margin-top: 0;"><em>Area keterbatasan internal, kesenjangan kompetensi, atau kendala sarana.</em></p>
            ${renderItemsList(weaknesses, '#fee2e2', '#b91c1c')}
          </td>
        </tr>
        <tr>
          <td>
            <div class="q-title q-o">O - OPPORTUNITIES (Peluang Eksternal)</div>
            <p style="font-size: 9pt; color: #475569; margin-top: 0;"><em>Peluang kebijakan Kemendikbud, komite, alumni, DUDI &amp; kemitraan Sidrap.</em></p>
            ${renderItemsList(opportunities, '#e0f2fe', '#0369a1')}
          </td>
          <td>
            <div class="q-title q-t">T - THREATS (Ancaman / Tantangan)</div>
            <p style="font-size: 9pt; color: #475569; margin-top: 0;"><em>Faktor eksternal seperti distraksi gadget, dinamika sosial, atau bencana musiman.</em></p>
            ${renderItemsList(threats, '#ffedd5', '#c2410c')}
          </td>
        </tr>
      </table>

      <h3 style="font-size: 11.5pt; text-transform: uppercase; margin-top: 20px; margin-bottom: 8px;">II. MATRIKS FORMULASI STRATEGI TOWS (SO, WO, ST, WT)</h3>
      ${renderStrategiesTable()}

      <div style="background-color: #f1f5f9; border-left: 4px solid #059669; padding: 8px 12px; margin-top: 14px; margin-bottom: 14px; font-size: 10pt;">
        <strong>Rekomendasi Tindak Lanjut Manajerial Pengawas:</strong><br/>
        <em>"${record.recommendation || '-'}"</em>
      </div>

      <table class="signature-table">
        <tr>
          <td>
            Mengetahui / Memeriksa,<br/>
            Kepala Sekolah ${record.schoolName}
            <br/><br/><br/><br/><br/>
            <strong><u>${headmasterName}</u></strong><br/>
            NIP. ${headmasterNip}
          </td>
          <td>
            ${schoolCity}, ${record.date}<br/>
            ${supervisorRole}
            <br/><br/><br/><br/><br/>
            <strong><u>${supervisorName}</u></strong><br/>
            NIP. ${supervisorNip}<br/>
            <span>Pangkat/Gol: ${supervisorRank}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = record.schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `Analisis_SWOT_TOWS_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// 12. ACADEMIC PRO-CONTRA MATRIX CRUD & EXPORT
// ==========================================
export function getAcademicProContraRecords(): AcademicProContraRecord[] {
  const records = safeParse<AcademicProContraRecord[]>(PRO_CONTRA_RECORDS_KEY, []);
  if (records.length === 0) {
    saveAcademicProContraRecords(SEED_PRO_CONTRA_RECORDS);
    return SEED_PRO_CONTRA_RECORDS;
  }
  return records;
}

export function saveAcademicProContraRecords(records: AcademicProContraRecord[]): void {
  try {
    localStorage.setItem(PRO_CONTRA_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving academic pro-contra records:', e);
  }
}

export function saveAcademicProContraRecord(record: AcademicProContraRecord): void {
  const current = getAcademicProContraRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: AcademicProContraRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveAcademicProContraRecords(updated);
}

export function deleteAcademicProContraRecord(id: string): void {
  const current = getAcademicProContraRecords();
  const updated = current.filter((r) => r.id !== id);
  saveAcademicProContraRecords(updated);
}

export function exportAcademicProContraToWord(record: AcademicProContraRecord, settings: AppSettings): void {
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const agency = settings.governmentAgency || 'Pemerintah Kabupaten Sidenreng Rappang';
  const schoolCity = settings.schoolCity || 'Pangkajene Sidenreng';

  const rowsHtml = record.items
    .map((item, index) => {
      const statusBadge = item.status === 'Terealisasi'
        ? '<span style="background-color:#dcfce7; color:#15803d; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Terealisasi</span>'
        : item.status === 'Dalam Proses'
        ? '<span style="background-color:#fef9c3; color:#854d0e; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Dalam Proses</span>'
        : '<span style="background-color:#e0e7ff; color:#3730a3; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Rencana Tindak Lanjut</span>';

      return `
        <tr>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; text-align:center; font-weight:bold; background-color:#f8fafc;">
            ${index + 1}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top;">
            <strong style="color:#0f172a; font-size:10pt;">${item.aspek}</strong>
            <div style="margin-top:6px;">${statusBadge}</div>
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; background-color:#f0fdf4; color:#14532d; font-size:9.5pt;">
            <div style="font-weight:bold; margin-bottom:4px; color:#166534;">Mendukung:</div>
            ${item.pro || '-'}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; background-color:#fef2f2; color:#7f1d1d; font-size:9.5pt;">
            <div style="font-weight:bold; margin-bottom:4px; color:#991b1b;">Keberatan / Kendala:</div>
            ${item.kontra || '-'}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; background-color:#fffbeb; color:#78350f; font-size:9.5pt;">
            <div style="font-weight:bold; margin-bottom:4px; color:#92400e;">Analisis Dampak:</div>
            ${item.analisisDampak || '-'}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; background-color:#eff6ff; color:#1e3a8a; font-size:9.5pt;">
            <div style="font-weight:bold; margin-bottom:4px; color:#1d4ed8;">Aksi Penyelesaian:</div>
            ${item.aksiPenyelesaian || '-'}
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Matriks Analisis Pro-Kontra Supervisi Akademik</title>
      <style>
        body {
          font-family: 'Calibri', 'Times New Roman', sans-serif;
          font-size: 11pt;
          line-height: 1.35;
          color: #0f172a;
          margin: 20px;
        }
        .title-doc {
          text-align: center;
          margin-top: 10px;
          margin-bottom: 14px;
        }
        .title-doc h2 { margin: 0; font-size: 13.5pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 10pt; font-weight: bold; color: #1e293b; }
        .table-info { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10pt; }
        .table-info td { padding: 3px 6px; vertical-align: top; }
        .matrix-table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 18px; }
        .matrix-table th { background-color: #1e293b; color: #ffffff; padding: 8px; font-size: 9.5pt; text-transform: uppercase; border: 1px solid #64748b; }
        .signature-table { width: 100%; margin-top: 30px; border-collapse: collapse; }
        .signature-table td { width: 33.33%; text-align: center; vertical-align: top; font-size: 10pt; }
      </style>
    </head>
    <body>
      <!-- KOP RESMI DINAS PENDIDIKAN DAN KEBUDAYAAN SIDRAP DENGAN LOGO GANDA -->
      <table style="width:100%; border:none; border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:18px;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">
              ${agency.toUpperCase()}
            </div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">
              DINAS PENDIDIKAN DAN KEBUDAYAAN
            </div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">
              PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG
            </div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">
              Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)
            </div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>MATRIKS ANALISIS PRO-KONTRA SUPERVISI AKADEMIK</h2>
        <p>DIALEKTIKA INOVASI PEMBELAJARAN, ANALISIS DAMPAK, DAN AKSI PENYELESAIAN</p>
      </div>

      <table class="table-info">
        <tr>
          <td style="width: 20%;"><strong>Satuan Pendidikan</strong></td>
          <td style="width: 2%;">:</td>
          <td style="width: 45%;">${record.schoolName} ${record.schoolNpsn ? `(NPSN: ${record.schoolNpsn})` : ''}</td>
          <td style="width: 15%;"><strong>Tahun Pelajaran</strong></td>
          <td style="width: 2%;">:</td>
          <td>${record.academicYear}</td>
        </tr>
        <tr>
          <td><strong>Guru Sasaran / Mapel</strong></td>
          <td>:</td>
          <td>${record.teacherName || '-'} / ${record.subject || '-'} (${record.gradeClass || '-'})</td>
          <td><strong>Semester</strong></td>
          <td>:</td>
          <td>${record.semester}</td>
        </tr>
        <tr>
          <td><strong>Kepala Sekolah</strong></td>
          <td>:</td>
          <td>${record.headmasterName} (NIP: ${record.headmasterNip})</td>
          <td><strong>Tanggal Supervisi</strong></td>
          <td>:</td>
          <td>${record.date}</td>
        </tr>
        <tr>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td>${record.supervisorName} (NIP: ${record.supervisorNip})</td>
          <td><strong>Fokus Analisis</strong></td>
          <td>:</td>
          <td>Dialektika Inovasi Supervisi</td>
        </tr>
      </table>

      ${
        record.notes
          ? `<div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 8px 12px; margin-bottom: 14px; font-size: 10pt;">
              <strong>Catatan Pengawas Pembina:</strong><br/>
              <em>"${record.notes}"</em>
            </div>`
          : ''
      }

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        MATRIKS 5 KOLOM: ASPEK, PRO (MENDUKUNG), KONTRA (KEBERATAN), ANALISIS DAMPAK, &amp; AKSI PENYELESAIAN
      </h3>

      <table class="matrix-table">
        <thead>
          <tr>
            <th style="width:4%;">No</th>
            <th style="width:18%;">Aspek Supervisi / Inovasi</th>
            <th style="width:20%;">Pro (Mendukung)</th>
            <th style="width:20%;">Kontra (Keberatan / Kendala)</th>
            <th style="width:19%;">Analisis Dampak</th>
            <th style="width:19%;">Aksi Penyelesaian</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <table class="signature-table" style="width:100%; margin-top:28px; border-collapse:collapse; border:none;">
        <tr style="border:none;">
          <td style="width:33.33%; text-align:center; vertical-align:top; border:none; padding:4px;">
            Guru Mata Pelajaran / Sasaran,<br/>
            <strong>${record.schoolName}</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${record.teacherName || 'Guru Terkait'}</u></strong><br/>
            NIP. ${record.teacherNip || '-'}
          </td>
          <td style="width:33.33%; text-align:center; vertical-align:top; border:none; padding:4px;">
            Mengetahui,<br/>
            <strong>Kepala Satuan Pendidikan</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${record.headmasterName}</u></strong><br/>
            NIP. ${record.headmasterNip}
          </td>
          <td style="width:33.33%; text-align:center; vertical-align:top; border:none; padding:4px;">
            ${schoolCity}, ${record.date}<br/>
            <strong>${record.supervisorRole}</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${record.supervisorName}</u></strong><br/>
            NIP. ${record.supervisorNip}<br/>
            <span>Pangkat/Gol: ${record.supervisorRank || 'Penata Tk. I / III.d'}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = record.schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `Matriks_Pro_Kontra_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// 13. RENCANA PENDAMPINGAN BERDIFERENSIASI (RPB)
// ==========================================
export function getRPBRecords(): RPBRecord[] {
  const records = safeParse<RPBRecord[]>(RPB_RECORDS_KEY, []);
  if (records.length === 0) {
    saveRPBRecords(SEED_RPB_RECORDS);
    return SEED_RPB_RECORDS;
  }
  return records;
}

export function saveRPBRecords(records: RPBRecord[]): void {
  try {
    localStorage.setItem(RPB_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving RPB records:', e);
  }
}

export function saveRPBRecord(record: RPBRecord): void {
  const current = getRPBRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: RPBRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveRPBRecords(updated);
}

export function deleteRPBRecord(id: string): void {
  const current = getRPBRecords();
  const updated = current.filter((r) => r.id !== id);
  saveRPBRecords(updated);
}

export function exportRPBToWord(record: RPBRecord, settings: AppSettings): void {
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const agency = settings.governmentAgency || 'Pemerintah Kabupaten Sidenreng Rappang';
  const schoolCity = settings.schoolCity || 'Pangkajene Sidenreng';

  const rowsHtml = record.items
    .map((item, index) => {
      const statusBadge =
        item.status === 'Terealisasi'
          ? '<span style="background-color:#dcfce7; color:#15803d; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Terealisasi</span>'
          : item.status === 'Sedang Berjalan'
          ? '<span style="background-color:#fef9c3; color:#854d0e; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Sedang Berjalan</span>'
          : '<span style="background-color:#e0e7ff; color:#3730a3; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8.5pt;">Terjadwal</span>';

      const methodBadge = `<span style="background-color:#eff6ff; color:#1e40af; border:1px solid #bfdbfe; padding:2px 6px; border-radius:4px; font-weight:bold; font-size:8.5pt;">${item.metode}</span>`;

      return `
        <tr>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; text-align:center; font-weight:bold; background-color:#f8fafc;">
            ${index + 1}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top;">
            <div style="font-size:8.5pt; font-weight:bold; color:#475569; text-transform:uppercase;">${item.tahap}</div>
            <strong style="color:#0f172a; font-size:10pt;">${item.fokusAspek}</strong>
            <div style="margin-top:6px;">${methodBadge} &nbsp; ${statusBadge}</div>
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; font-size:9.5pt; line-height:1.4;">
            ${item.aktivitasUtama}
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; font-size:9.5pt; color:#1e3a8a;">
            <strong>Output:</strong> ${item.targetOutput}<br/>
            <span style="font-size:8.5pt; color:#475569;"><strong>Indikator:</strong> ${item.indikatorKeberhasilan}</span>
          </td>
          <td style="border:1px solid #94a3b8; padding:8px; vertical-align:top; font-size:9pt;">
            <strong>${item.linimasa}</strong><br/>
            <span style="color:#64748b;">${item.pihakTerlibat}</span>
          </td>
        </tr>
      `;
    })
    .join('');

  const prioritiesHtml = record.raporPriorities && record.raporPriorities.length > 0
    ? record.raporPriorities.map((p) => `<span style="background-color:#fee2e2; color:#991b1b; padding:2px 6px; border-radius:3px; font-size:8.5pt; margin-right:4px;">${p}</span>`).join(' ')
    : '-';

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Rencana Pendampingan Berdiferensiasi (RPB) Satuan Pendidikan</title>
      <style>
        body {
          font-family: 'Calibri', 'Times New Roman', sans-serif;
          font-size: 11pt;
          line-height: 1.35;
          color: #0f172a;
          margin: 20px;
        }
        .title-doc {
          text-align: center;
          margin-top: 10px;
          margin-bottom: 14px;
        }
        .title-doc h2 { margin: 0; font-size: 13.5pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 10pt; font-weight: bold; color: #1e293b; }
        .table-info { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10pt; }
        .table-info td { padding: 3px 6px; vertical-align: top; }
        .matrix-table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 18px; }
        .matrix-table th { background-color: #1e293b; color: #ffffff; padding: 8px; font-size: 9.5pt; text-transform: uppercase; border: 1px solid #64748b; }
        .signature-table { width: 100%; margin-top: 30px; border-collapse: collapse; }
        .signature-table td { width: 50%; text-align: center; vertical-align: top; font-size: 10pt; }
      </style>
    </head>
    <body>
      <!-- KOP RESMI DINAS PENDIDIKAN DAN KEBUDAYAAN SIDRAP DENGAN LOGO GANDA -->
      <table style="width:100%; border:none; border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:18px;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">
              ${agency.toUpperCase()}
            </div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">
              DINAS PENDIDIKAN DAN KEBUDAYAAN
            </div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">
              PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG
            </div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">
              Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)
            </div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>RENCANA PENDAMPINGAN BERDIFERENSIASI (RPB) SATUAN PENDIDIKAN</h2>
        <p>BERDASARKAN PERDIRJEN GTK KEMENDIKBUDRISTEK NO. 4831/B/HK.03.01/2023</p>
      </div>

      <table class="table-info">
        <tr>
          <td style="width: 20%;"><strong>Satuan Pendidikan</strong></td>
          <td style="width: 2%;">:</td>
          <td style="width: 45%;">${record.schoolName} (NPSN: ${record.schoolNpsn})</td>
          <td style="width: 15%;"><strong>Tahun Pelajaran</strong></td>
          <td style="width: 2%;">:</td>
          <td>${record.academicYear} (${record.semester})</td>
        </tr>
        <tr>
          <td><strong>Kepala Sekolah</strong></td>
          <td>:</td>
          <td>${record.headmasterName}</td>
          <td><strong>NIP Kepala Sekolah</strong></td>
          <td>:</td>
          <td>${record.headmasterNip}</td>
        </tr>
        <tr>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td>${record.supervisorName}</td>
          <td><strong>NIP Pengawas</strong></td>
          <td>:</td>
          <td>${record.supervisorNip}</td>
        </tr>
        <tr>
          <td><strong>Kuadran Kapasitas</strong></td>
          <td>:</td>
          <td><strong>${record.quadrant}</strong></td>
          <td><strong>Strategi Utama</strong></td>
          <td>:</td>
          <td><strong style="color:#1d4ed8;">${record.strategy}</strong></td>
        </tr>
        <tr>
          <td><strong>Kapasitas &amp; Komitmen</strong></td>
          <td>:</td>
          <td>Kepemimpinan: ${record.leadershipCapacity} | Komitmen: ${record.changeCommitment}</td>
          <td><strong>Tanggal Penyusunan</strong></td>
          <td>:</td>
          <td>${record.date}</td>
        </tr>
        <tr>
          <td><strong>Prioritas Rapor</strong></td>
          <td>:</td>
          <td colspan="4">${prioritiesHtml}</td>
        </tr>
      </table>

      <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 8px 12px; margin-bottom: 12px; font-size: 9.5pt;">
        <strong>Diagnosis Kondisi Awal Satuan Pendidikan:</strong><br/>
        <em>"${record.baselineDiagnosis}"</em>
      </div>

      <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 8px 12px; margin-bottom: 14px; font-size: 9.5pt;">
        <strong>Tujuan Umum Pendampingan:</strong><br/>
        <span>${record.generalObjective}</span>
      </div>

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        MATRIKS PROGRAM PENDAMPINGAN BERDIFERENSIASI
      </h3>

      <table class="matrix-table">
        <thead>
          <tr>
            <th style="width:4%;">No</th>
            <th style="width:28%;">Tahap, Fokus Aspek, &amp; Metode</th>
            <th style="width:30%;">Aktivitas Utama Pengawas &amp; KS</th>
            <th style="width:24%;">Target Output &amp; Indikator</th>
            <th style="width:14%;">Linimasa &amp; Pihak</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      ${
        record.supervisorNotes
          ? `<div style="background-color: #fffbeb; border-left: 4px solid #d97706; padding: 8px 12px; margin-bottom: 14px; font-size: 9.5pt;">
              <strong>Catatan Refleksi Pengawas Pembina:</strong><br/>
              <em>"${record.supervisorNotes}"</em>
            </div>`
          : ''
      }

      <table class="signature-table">
        <tr>
          <td>
            Mengetahui / Menyetujui,<br/>
            Kepala Satuan Pendidikan
            <br/><br/><br/><br/><br/>
            <strong><u>${record.headmasterName}</u></strong><br/>
            NIP. ${record.headmasterNip}
          </td>
          <td>
            ${schoolCity}, ${record.date}<br/>
            ${record.supervisorRole}
            <br/><br/><br/><br/><br/>
            <strong><u>${record.supervisorName}</u></strong><br/>
            NIP. ${record.supervisorNip}<br/>
            <span>Pangkat/Gol: ${record.supervisorRank || 'Penata Tk. I / III.d'}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = record.schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `RPB_Pendampingan_Berdiferensiasi_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// POSISI MANA SAYA SEKARANG (DIAGNOSIS KEDEWASAAN MANAJERIAL KS)
// ==========================================

export function getPrincipalMaturityRecords(): ManagerialMaturityRecord[] {
  return safeParse<ManagerialMaturityRecord[]>(PRINCIPAL_MATURITY_RECORDS_KEY, SEED_PRINCIPAL_MATURITY_RECORDS);
}

export function savePrincipalMaturityRecords(records: ManagerialMaturityRecord[]): void {
  localStorage.setItem(PRINCIPAL_MATURITY_RECORDS_KEY, JSON.stringify(records));
}

export function savePrincipalMaturityRecord(record: ManagerialMaturityRecord): ManagerialMaturityRecord[] {
  const current = getPrincipalMaturityRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: ManagerialMaturityRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  savePrincipalMaturityRecords(updated);
  return updated;
}

export function deletePrincipalMaturityRecord(id: string): ManagerialMaturityRecord[] {
  const current = getPrincipalMaturityRecords();
  const updated = current.filter((r) => r.id !== id);
  savePrincipalMaturityRecords(updated);
  return updated;
}

export function exportPrincipalMaturityToWord(
  record: ManagerialMaturityRecord,
  settings?: AppSettings
): void {
  const agencyName = settings?.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings?.schoolCity || 'Sidenreng Rappang';

  const dimensionRows = [
    {
      no: 1,
      nama: 'Perencanaan Berbasis Data (PBD) & Efektivitas RKAS/BOS',
      skor: record.scores.dimensi_pbd,
      catatan: record.dimensionNotes?.dimensi_pbd || '-'
    },
    {
      no: 2,
      nama: 'Kepemimpinan Pembelajaran & Komunitas Belajar (Kombel)',
      skor: record.scores.dimensi_instruksional,
      catatan: record.dimensionNotes?.dimensi_instruksional || '-'
    },
    {
      no: 3,
      nama: 'Pengelolaan Sarana & Pemanfaatan Digital (TIK/PMM)',
      skor: record.scores.dimensi_sarana_digital,
      catatan: record.dimensionNotes?.dimensi_sarana_digital || '-'
    },
    {
      no: 4,
      nama: 'Iklim Keamanan, Inklusivitas & Disiplin Positif',
      skor: record.scores.dimensi_iklim_karakter,
      catatan: record.dimensionNotes?.dimensi_iklim_karakter || '-'
    },
    {
      no: 5,
      nama: 'Kemitraan Strategis Orang Tua & Ekosistem Komunitas',
      skor: record.scores.dimensi_kemitraan,
      catatan: record.dimensionNotes?.dimensi_kemitraan || '-'
    }
  ];

  const rowsHtml = dimensionRows
    .map(
      (d) => `
      <tr>
        <td style="text-align: center;">${d.no}</td>
        <td><strong>${d.nama}</strong></td>
        <td style="text-align: center; font-weight: bold; font-size: 11pt;">${d.skor} / 4</td>
        <td>${d.catatan}</td>
      </tr>
    `
    )
    .join('');

  const roadmapHtml = (record.aiActionRoadmap || [])
    .map((step, idx) => `<li><strong>Langkah ${idx + 1}:</strong> ${step}</li>`)
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${record.title}</title>
      <style>
        body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.4; color: #1e293b; }
        .header-table { width: 100%; border-bottom: 3px double #000; margin-bottom: 18px; padding-bottom: 8px; }
        .header-table td { text-align: center; }
        .doc-title { text-align: center; font-weight: bold; font-size: 13pt; text-transform: uppercase; margin-bottom: 4px; }
        .doc-subtitle { text-align: center; font-size: 10.5pt; font-style: italic; margin-bottom: 16px; }
        .info-table { width: 100%; margin-bottom: 16px; border-collapse: collapse; }
        .info-table td { padding: 4px 6px; font-size: 10pt; vertical-align: top; }
        .matrix-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        .matrix-table th, .matrix-table td { border: 1px solid #475569; padding: 6px 8px; font-size: 9.5pt; vertical-align: top; }
        .matrix-table th { background-color: #f1f5f9; text-align: center; font-weight: bold; }
        .box { padding: 10px 14px; margin-bottom: 14px; font-size: 9.5pt; border-radius: 4px; }
        .box-blue { background-color: #eff6ff; border-left: 4px solid #2563eb; }
        .box-emerald { background-color: #f0fdf4; border-left: 4px solid #16a34a; }
        .box-amber { background-color: #fffbeb; border-left: 4px solid #d97706; }
        .signature-table { width: 100%; margin-top: 25px; border-collapse: collapse; page-break-inside: avoid; }
        .signature-table td { width: 50%; text-align: center; font-size: 10.5pt; vertical-align: top; }
        .sig-box { border: 1.5pt dashed #64748b; height: 48pt; text-align: center; vertical-align: middle; padding-top: 14pt; background-color: #f8fafc; font-size: 8.5pt; color: #475569; font-weight: bold; margin: 4pt 15pt; }
      </style>
    </head>
    <body>
      <table class="header-table">
        <tr>
          <td style="width: 15%; text-align: center; vertical-align: middle;">
            <img src="${settings?.logoUrl || DEFAULT_SIDRAP_LOGO}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="width: 70%; text-align: center; vertical-align: middle;">
            <div style="font-size: 11pt; font-weight: bold; text-transform: uppercase;">${agencyName}</div>
            <div style="font-size: 13pt; font-weight: bold; text-transform: uppercase;">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>
            <div style="font-size: 11pt; font-weight: bold; text-transform: uppercase;">PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG</div>
            <div style="font-size: 8.5pt; font-style: italic; color: #475569;">Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)</div>
          </td>
          <td style="width: 15%; text-align: center; vertical-align: middle;">
            <img src="${settings?.logoRightUrl || DEFAULT_TUTWURI_LOGO}" width="70" height="75" style="object-fit:contain;" alt="Logo Kanan (Tut Wuri / Sekolah)" />
          </td>
        </tr>
      </table>

      <div class="doc-title">LEMBAR DIAGNOSIS KEDEWASAAN MANAJERIAL KEPALA SEKOLAH</div>
      <div class="doc-subtitle">"Posisi Mana Saya Sekarang?" (Self-Discovery &amp; Managerial Maturity Diagnostic)</div>

      <table class="info-table">
        <tr>
          <td style="width: 25%; font-weight: bold;">Satuan Pendidikan</td>
          <td style="width: 2%;">:</td>
          <td style="width: 35%; font-weight: bold;">${record.schoolName}</td>
          <td style="width: 18%; font-weight: bold;">Tahun Ajaran / Sem</td>
          <td style="width: 2%;">:</td>
          <td style="width: 18%;">${record.academicYear} / ${record.semester}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">Kepala Sekolah</td>
          <td>:</td>
          <td>${record.headmasterName}</td>
          <td style="font-weight: bold;">NIP Kepala Sekolah</td>
          <td>:</td>
          <td>${record.headmasterNip}</td>
        </tr>
        <tr>
          <td style="font-weight: bold;">Pengawas Pembina</td>
          <td>:</td>
          <td>${record.supervisorName}</td>
          <td style="font-weight: bold;">Tanggal Diagnosis</td>
          <td>:</td>
          <td>${record.date}</td>
        </tr>
      </table>

      <!-- HASIL POSISI & SKOR -->
      <div class="box box-blue" style="text-align: center; padding: 12px;">
        <div style="font-size: 10pt; text-transform: uppercase; font-weight: bold; color: #1e40af;">HASIL DIAGNOSIS TINGKAT KEDEWASAAN MANAJERIAL:</div>
        <div style="font-size: 15pt; font-weight: bold; color: #0f172a; margin: 4px 0;">${record.overallLevelLabel}</div>
        <div style="font-size: 11pt; font-weight: bold; color: #2563eb;">Indeks Rata-rata Skor: ${record.averageScore.toFixed(2)} dari 4.00 (${Math.round((record.averageScore / 4) * 100)}%)</div>
      </div>

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        I. MATRIKS EVALUASI 5 DIMENSI KEPEMIMPINAN MANAJERIAL
      </h3>

      <table class="matrix-table">
        <thead>
          <tr>
            <th style="width: 5%;">No</th>
            <th style="width: 40%;">Dimensi Kepemimpinan Manajerial</th>
            <th style="width: 15%;">Capaian Skor</th>
            <th style="width: 40%;">Catatan Fakta &amp; Bukti Lapangan</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        II. ANALISIS REFLEKTIF KEKUATAN &amp; TITIK RAWAN MANAJERIAL
      </h3>

      <div class="box box-emerald">
        <strong>Pilar Kekuatan Utama (Strengths):</strong><br/>
        <span>${record.strengthSummary}</span>
      </div>

      <div class="box box-amber">
        <strong>Titik Rawan &amp; Area Perbaikan Mendesak (Growth Areas):</strong><br/>
        <span>${record.growthAreaSummary}</span>
      </div>

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        III. ROADMAP AKSI NAIK TINGKAT (ACTION PLAN)
      </h3>

      <div class="box box-blue">
        <ul style="margin: 0; padding-left: 20px;">
          ${roadmapHtml}
        </ul>
      </div>

      ${
        record.supervisorFeedback
          ? `<div class="box box-amber">
              <strong>Catatan Reflektif &amp; Umpan Balik Pengawas Sekolah Pembina:</strong><br/>
              <em>"${record.supervisorFeedback}"</em>
            </div>`
          : ''
      }

      <table class="signature-table">
        <tr>
          <td>
            Mengetahui / Memvalidasi,<br/>
            <strong>Kepala Satuan Pendidikan</strong><br/>
            <span style="font-size: 9pt; font-style: italic; color: #475569;">(Refleksi Mandiri Kepala Sekolah)</span>
          </td>
          <td>
            ${schoolCity}, ${record.date}<br/>
            <strong>${record.supervisorRole}</strong><br/>
            <span style="font-size: 9pt; font-style: italic; color: #475569;">(Asesor Evaluator Pembina)</span>
          </td>
        </tr>
        <tr style="height: 65pt;">
          <td style="height: 65pt; vertical-align: middle;">
            <div style="height: 65pt; line-height: 65pt;">&nbsp;</div>
          </td>
          <td style="height: 65pt; vertical-align: middle;">
            <div style="height: 65pt; line-height: 65pt;">&nbsp;</div>
          </td>
        </tr>
        <tr>
          <td>
            <strong><u>${record.headmasterName}</u></strong><br/>
            NIP. ${record.headmasterNip || '-'}<br/>
            <span style="font-size: 9pt; color: #475569;">Pangkat/Gol: ${record.headmasterRank || '-'}</span>
          </td>
          <td>
            <strong><u>${record.supervisorName}</u></strong><br/>
            NIP. ${record.supervisorNip}<br/>
            <span style="font-size: 9pt; color: #475569;">Pangkat/Gol: ${record.supervisorRank || 'Penata Tk. I / III.d'}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = record.schoolName.replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `Posisi_Kedewasaan_Manajerial_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================================================================
// 15. PETA LANGKAH NYATA 30-60-90 HARI (QUICK WINS) CRUD & WORD EXPORT
// ========================================================================

export function getQuickWinsRecords(): QuickWinsRecord[] {
  const records = safeParse<QuickWinsRecord[]>(QUICK_WINS_RECORDS_KEY, []);
  if (!records || records.length === 0) {
    saveQuickWinsRecords(SEED_QUICK_WINS_RECORDS);
    return SEED_QUICK_WINS_RECORDS;
  }
  return records;
}

export function saveQuickWinsRecords(records: QuickWinsRecord[]): void {
  try {
    localStorage.setItem(QUICK_WINS_RECORDS_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving quick wins records:', e);
  }
}

export function saveQuickWinsRecord(record: QuickWinsRecord): void {
  const current = getQuickWinsRecords();
  const index = current.findIndex((r) => r.id === record.id);
  let updated: QuickWinsRecord[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...record, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, ...current];
  }
  saveQuickWinsRecords(updated);
}

export function deleteQuickWinsRecord(id: string): void {
  const current = getQuickWinsRecords();
  const updated = current.filter((r) => r.id !== id);
  saveQuickWinsRecords(updated);
}

/**
 * Ekspor Peta Langkah Nyata 30-60-90 Hari ke Microsoft Word (.doc)
 * Dilengkapi Kop Resmi Sidrap, Tabel Aksi 3 Babak, Kanvas Sebelum-Sesudah, dan Tanda Tangan Bersih
 */
export function exportQuickWinsToWord(record: QuickWinsRecord, settings: AppSettings): void {
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Kabupaten Sidenreng Rappang';

  const rowsHtml = record.items
    .map((item, index) => {
      const statusBadge =
        item.status === 'tuntas'
          ? '<span style="background-color:#dcfce7; color:#15803d; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8pt;">TUNTAS</span>'
          : item.status === 'butuh_bantuan'
          ? '<span style="background-color:#fef9c3; color:#a16207; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8pt;">BUTUH BANTUAN PENGAWAS</span>'
          : item.status === 'proses'
          ? '<span style="background-color:#dbeafe; color:#1d4ed8; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8pt;">DALAM PROSES</span>'
          : '<span style="background-color:#f1f5f9; color:#64748b; padding:2px 6px; border-radius:3px; font-weight:bold; font-size:8pt;">BELUM DIMULAI</span>';

      const phaseBadge = item.phase === '30-days'
        ? '<span style="color:#0284c7; font-weight:bold;">Fase 30 Hari (Fondasi)</span>'
        : item.phase === '60-days'
        ? '<span style="color:#059669; font-weight:bold;">Fase 60 Hari (Eksperimen)</span>'
        : '<span style="color:#7c3aed; font-weight:bold;">Fase 90 Hari (Pengimbasan)</span>';

      return `
        <tr>
          <td style="text-align:center; vertical-align:top; border:1px solid #475569; padding:6px; font-size:9pt;">${index + 1}</td>
          <td style="vertical-align:top; border:1px solid #475569; padding:6px; font-size:9pt;">
            ${phaseBadge}<br/>
            <strong>${item.week}</strong>
          </td>
          <td style="vertical-align:top; border:1px solid #475569; padding:6px; font-size:9pt;">
            <strong>${item.actionTitle}</strong><br/>
            <span style="color:#334155; font-size:8.5pt;">${item.actionDetail}</span>
            ${item.notes ? `<br/><span style="color:#0369a1; font-size:8pt; font-style:italic;">Catatan: ${item.notes}</span>` : ''}
          </td>
          <td style="vertical-align:top; border:1px solid #475569; padding:6px; font-size:9pt; font-weight:bold; color:#1e293b;">
            ${item.pic}
          </td>
          <td style="vertical-align:top; border:1px solid #475569; padding:6px; font-size:9pt; color:#0f766e;">
            ${item.evidenceTarget}
          </td>
          <td style="text-align:center; vertical-align:top; border:1px solid #475569; padding:6px;">
            ${statusBadge}
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Peta Langkah Nyata 30-60-90 Hari - ${record.schoolName}</title>
      <style>
        body {
          font-family: 'Calibri', 'Times New Roman', sans-serif;
          font-size: 11pt;
          line-height: 1.35;
          color: #0f172a;
          margin: 20px;
        }
        .title-doc {
          text-align: center;
          margin-top: 10px;
          margin-bottom: 14px;
        }
        .title-doc h2 { margin: 0; font-size: 13.5pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 10pt; font-weight: bold; color: #1e293b; }
        .table-info { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 10pt; }
        .table-info td { padding: 3px 6px; vertical-align: top; }
        .action-table { width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 18px; }
        .action-table th { background-color: #1e293b; color: #ffffff; padding: 8px; font-size: 9.5pt; text-transform: uppercase; border: 1px solid #475569; }
        .signature-table { width: 100%; margin-top: 30px; border-collapse: collapse; border: none; }
        .signature-table td { width: 50%; text-align: center; vertical-align: top; border: none; padding: 4px; font-size: 10pt; }
      </style>
    </head>
    <body>
      <!-- KOP RESMI DINAS PENDIDIKAN DAN KEBUDAYAAN SIDRAP DENGAN LOGO GANDA -->
      <table style="width:100%; border:none; border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:18px;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">
              ${agency.toUpperCase()}
            </div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">
              DINAS PENDIDIKAN DAN KEBUDAYAAN
            </div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">
              PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG
            </div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">
              Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)
            </div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>PETA LANGKAH NYATA PENDAMPINGAN 30–60–90 HARI</h2>
        <p>QUICK WINS ACTION PLAN: INSTRUMEN PENGUNCI EKSEKUSI DI LAPANGAN</p>
      </div>

      <table class="table-info">
        <tr>
          <td style="width: 22%;"><strong>Satuan Pendidikan</strong></td>
          <td style="width: 2%;">:</td>
          <td style="width: 44%;">${record.schoolName} ${record.schoolNpsn ? `(NPSN: ${record.schoolNpsn})` : ''}</td>
          <td style="width: 14%;"><strong>Tahun Pelajaran</strong></td>
          <td style="width: 2%;">:</td>
          <td>${record.academicYear} (${record.semester})</td>
        </tr>
        <tr>
          <td><strong>Kepala Sekolah</strong></td>
          <td>:</td>
          <td>${record.headmasterName} (NIP. ${record.headmasterNip || '-'})</td>
          <td><strong>Tanggal Mulai</strong></td>
          <td>:</td>
          <td>${record.startDate}</td>
        </tr>
        <tr>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td>${record.supervisorName} (NIP. ${record.supervisorNip})</td>
          <td><strong>Strategi RPB</strong></td>
          <td>:</td>
          <td>${record.rpbStrategy || 'Pemacu Perubahan (Catalyst)'}</td>
        </tr>
        <tr>
          <td><strong>Pilar / Fokus Sasaran</strong></td>
          <td>:</td>
          <td colspan="4"><strong>${record.targetPillar}</strong></td>
        </tr>
      </table>

      <!-- KANVAS KOMPARASI SEBELUM VS SESUDAH 90 HARI -->
      <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">
        <tr>
          <td style="width:50%; vertical-align:top; border:1px solid #94a3b8; background-color:#fff1f2; padding:10px; border-radius:4px;">
            <strong style="color:#9f1239; font-size:10pt;">KONDISI AWAL SEBELUM PENDAMPINGAN:</strong><br/>
            <p style="margin:4px 0 0 0; font-size:9.5pt; color:#4c0519; line-height:1.4;">${record.beforeCondition}</p>
          </td>
          <td style="width:50%; vertical-align:top; border:1px solid #94a3b8; background-color:#f0fdf4; padding:10px; border-radius:4px;">
            <strong style="color:#166534; font-size:10pt;">TARGET DAMPAK NYATA PADA HARI KE-90:</strong><br/>
            <p style="margin:4px 0 0 0; font-size:9.5pt; color:#14532d; line-height:1.4;">${record.expectedImpact}</p>
          </td>
        </tr>
      </table>

      <h3 style="font-size: 11pt; text-transform: uppercase; margin-bottom: 6px;">
        MATRIKS TAHAPAN AKSI 30-60-90 HARI, PENANGGUNG JAWAB (PIC), &amp; TARGET BUKTI LAPANGAN
      </h3>

      <table class="action-table">
        <thead>
          <tr>
            <th style="width:4%;">No</th>
            <th style="width:16%;">Tahap &amp; Waktu</th>
            <th style="width:36%;">Aksi Nyata Lapangan &amp; Uraian Langkah</th>
            <th style="width:16%;">Penanggung Jawab (PIC)</th>
            <th style="width:16%;">Target Bukti Lapangan</th>
            <th style="width:12%;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      ${
        record.supervisorNotes
          ? `<div style="background-color: #f8fafc; border-left: 4px solid #0284c7; padding: 8px 12px; margin-bottom: 16px; font-size: 9.5pt;">
              <strong>Komitmen Kawalan &amp; Catatan Pengawas Pembina:</strong><br/>
              <span style="color:#334155; font-style:italic;">"${record.supervisorNotes}"</span>
            </div>`
          : ''
      }

      <!-- BLOK TANDA TANGAN BERSIH DENGAN KETINGGIAN 70PX TANPA TERTINDIH -->
      <table class="signature-table" style="width:100%; margin-top:28px; border-collapse:collapse; border:none;">
        <tr style="border:none;">
          <td style="width:50%; text-align:center; vertical-align:top; border:none; padding:4px;">
            Mengetahui / Menyetujui,<br/>
            <strong>Kepala Satuan Pendidikan</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${record.headmasterName}</u></strong><br/>
            NIP. ${record.headmasterNip || '-'}<br/>
            <span style="font-size:9pt; color:#475569;">Pangkat/Gol: ${record.headmasterRank || '-'}</span>
          </td>
          <td style="width:50%; text-align:center; vertical-align:top; border:none; padding:4px;">
            ${schoolCity}, ${record.startDate}<br/>
            <strong>${record.supervisorRole}</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${record.supervisorName}</u></strong><br/>
            NIP. ${record.supervisorNip}<br/>
            <span style="font-size:9pt; color:#475569;">Pangkat/Gol: ${record.supervisorRank || 'Penata Tk. I / III.d'}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = (record.schoolName || 'Sekolah').replace(/[^a-zA-Z0-9]/g, '_');
  a.download = `Peta_Langkah_Nyata_30_60_90_${safeTitle}_${record.startDate}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================================================================
// 20. REFLEKSI 360° & PESAN MORAL PENGAWAS (SUARA HATI PENDIDIK)
// ========================================================================

export function getMoralFeedbackRecords(): MoralFeedbackRecord[] {
  const records = safeParse<MoralFeedbackRecord[]>(MORAL_FEEDBACK_KEY, []);
  if (records.length === 0) {
    saveMoralFeedbackRecords(SEED_MORAL_FEEDBACK_RECORDS);
    return SEED_MORAL_FEEDBACK_RECORDS;
  }
  return records;
}

export function saveMoralFeedbackRecords(records: MoralFeedbackRecord[]): void {
  try {
    localStorage.setItem(MORAL_FEEDBACK_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving moral feedback records:', e);
  }
}

export function saveMoralFeedbackRecord(record: MoralFeedbackRecord): void {
  const current = getMoralFeedbackRecords();
  const idx = current.findIndex((r) => r.id === record.id);
  const now = new Date().toISOString();
  let updated: MoralFeedbackRecord[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...record, updatedAt: now };
  } else {
    updated = [{ ...record, createdAt: record.createdAt || now, updatedAt: now }, ...current];
  }
  saveMoralFeedbackRecords(updated);
}

export function deleteMoralFeedbackRecord(id: string): boolean {
  const current = getMoralFeedbackRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveMoralFeedbackRecords(filtered);
  return true;
}

export function exportMoralFeedbackToWord(
  records: MoralFeedbackRecord[],
  settings: AppSettings,
  aiSynthesis?: MoralAISynthesis | null
): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Kabupaten Sidenreng Rappang';
  const supervisorName = settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd';
  const supervisorNip = settings.supervisorNip || '19830819 201001 1 002';
  const supervisorRole = settings.supervisorRole || 'Pengawas Sekolah Pembina';
  const supervisorRank = settings.supervisorRank || 'Penata Tk. I / III.d';
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const todayStr = new Date().toISOString().split('T')[0];

  const total = records.length || 1;
  const avgMenenangkan = (records.reduce((a, b) => a + b.barometer.menenangkan, 0) / total).toFixed(2);
  const avgMendengarkan = (records.reduce((a, b) => a + b.barometer.mendengarkan, 0) / total).toFixed(2);
  const avgSolutif = (records.reduce((a, b) => a + b.barometer.solutif, 0) / total).toFixed(2);
  const avgMemuliakan = (records.reduce((a, b) => a + b.barometer.memuliakan, 0) / total).toFixed(2);

  const escapeHtml = (str?: string) =>
    (str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const rowsHtml = records
    .map((r, idx) => {
      const cat = MORAL_CATEGORY_LABELS[r.category]?.label || r.category;
      const src = MORAL_SOURCE_LABELS[r.sourceChannel]?.shortLabel || r.sourceChannel;
      const statusText =
        r.status === 'tindak_lanjut'
          ? 'SUDAH TINDAK LANJUT'
          : r.status === 'direfleksikan'
          ? 'SUDAH DIREFLEKSIKAN'
          : 'BARU';
      const senderLabel = r.isAnonymous
        ? `Anonim (${r.senderRole})`
        : `${escapeHtml(r.senderName)} (${r.senderRole})`;

      return `
        <tr>
          <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
          <td style="border:1px solid #cbd5e1; padding:6px;">
            <strong>${r.date}</strong><br/>
            <span style="font-size:8.5pt; color:#475569;">${escapeHtml(r.schoolName)}</span><br/>
            <span style="font-size:8.5pt; color:#0f766e;">${escapeHtml(src)}</span>
          </td>
          <td style="border:1px solid #cbd5e1; padding:6px;">
            <strong>${senderLabel}</strong><br/>
            <span style="font-size:8.5pt; color:#334155;">${escapeHtml(cat)}</span><br/>
            <span style="font-size:8.5pt; color:#0369a1;">Skor: ${r.averageScore.toFixed(2)} / 5.00</span>
          </td>
          <td style="border:1px solid #cbd5e1; padding:6px;">
            <p style="margin:0 0 4px 0;">"${escapeHtml(r.message)}"</p>
            ${
              r.specificMoment
                ? `<div style="font-size:8.5pt; color:#64748b;"><em>Momen: ${escapeHtml(r.specificMoment)}</em></div>`
                : ''
            }
          </td>
          <td style="border:1px solid #cbd5e1; padding:6px;">
            <div style="font-size:8.5pt; font-weight:bold; color:#0f172a; margin-bottom:3px;">[${statusText}]</div>
            ${
              r.supervisorReflection
                ? `<div style="font-size:9pt; margin-bottom:4px;"><strong>Hikmah:</strong> ${escapeHtml(r.supervisorReflection)}</div>`
                : '<div style="font-size:8.5pt; color:#64748b;"><em>Menunggu catatan refleksi pengawas</em></div>'
            }
            ${
              r.supervisorCommitment
                ? `<div style="font-size:9pt; color:#065f46;"><strong>Komitmen:</strong> ${escapeHtml(r.supervisorCommitment)}</div>`
                : ''
            }
          </td>
        </tr>
      `;
    })
    .join('');

  const aiHtml = aiSynthesis
    ? `
      <div style="background-color:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0f766e; padding:10px 12px; margin-bottom:16px; font-size:9.5pt;">
        <div style="font-weight:bold; text-transform:uppercase; color:#0f766e; margin-bottom:6px;">
          RINGKASAN CERMIN REFLEKSI ETIS &amp; KUALITATIF PENGAWAS
        </div>
        <p style="margin:0 0 6px 0;">${escapeHtml(aiSynthesis.overallTone)}</p>
        <p style="margin:4px 0;"><strong>Hal Baik yang Patut Dijaga:</strong></p>
        <ul style="margin:0 0 6px 18px;">
          ${aiSynthesis.keyStrengthsToKeep.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
        <p style="margin:4px 0;"><strong>Titik Buta (Blind Spot) untuk Diperbaiki:</strong></p>
        <ul style="margin:0 0 6px 18px;">
          ${aiSynthesis.blindSpotsToWatch.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
        <p style="margin:4px 0;"><strong>Komitmen Penyesuaian Sikap Pengawas:</strong></p>
        <ul style="margin:0 0 6px 18px;">
          ${aiSynthesis.personalCommitments.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
        </ul>
        <p style="margin:6px 0 0 0; font-style:italic; color:#334155;">"${escapeHtml(aiSynthesis.closingReflection)}"</p>
      </div>
    `
    : '';

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Jurnal Refleksi 360 dan Pesan Moral Pengawas</title>
      <style>
        body { font-family: 'Calibri', 'Times New Roman', sans-serif; font-size: 10.5pt; line-height: 1.35; color: #0f172a; margin: 20px; }
        .title-doc { text-align: center; margin: 14px 0; }
        .title-doc h2 { margin: 0; font-size: 13.5pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 9.5pt; font-weight: bold; color: #334155; }
        .baro-table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 9.5pt; }
        .baro-table th, .baro-table td { border: 1px solid #94a3b8; padding: 6px; text-align: center; }
        .baro-table th { background-color: #f1f5f9; }
        .main-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-bottom: 16px; }
        .main-table th { background-color: #0f172a; color: #ffffff; border: 1px solid #334155; padding: 6px; text-align: left; }
      </style>
    </head>
    <body>
      <table style="width:100%; border-bottom:3px double #000000; padding-bottom:10px; margin-bottom:12px; border-collapse:collapse;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">${agency.toUpperCase()}</div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG</div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)</div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>JURNAL REFLEKSI 360° &amp; PESAN MORAL PENGAWAS SEKOLAH</h2>
        <p>INSTRUMEN KUALITAS LAYANAN PENDAMPINGAN BERBASIS SUARA HATI GURU &amp; KEPALA SEKOLAH</p>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:12px; font-size:10pt;">
        <tr>
          <td style="width:22%;"><strong>Nama Pengawas Pembina</strong></td>
          <td style="width:2%;">:</td>
          <td style="width:42%;">${supervisorName}</td>
          <td style="width:16%;"><strong>Tanggal Cetak</strong></td>
          <td style="width:2%;">:</td>
          <td>${todayStr}</td>
        </tr>
        <tr>
          <td><strong>NIP / Pangkat Golongan</strong></td>
          <td>:</td>
          <td>${supervisorNip} (${supervisorRank})</td>
          <td><strong>Jumlah Suara Hati</strong></td>
          <td>:</td>
          <td>${records.length} Pesan Terekam</td>
        </tr>
      </table>

      <table class="baro-table">
        <thead>
          <tr>
            <th>Menenangkan &amp; Aman Psikologis</th>
            <th>Mau Mendengarkan Sebelum Menilai</th>
            <th>Solutif Tanpa Beban Tambahan</th>
            <th>Memuliakan Profesi Pendidik</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>${avgMenenangkan} / 5.00</strong></td>
            <td><strong>${avgMendengarkan} / 5.00</strong></td>
            <td><strong>${avgSolutif} / 5.00</strong></td>
            <td><strong>${avgMemuliakan} / 5.00</strong></td>
          </tr>
        </tbody>
      </table>

      ${aiHtml}

      <table class="main-table">
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:18%;">Tanggal &amp; Kanal</th>
            <th style="width:18%;">Pengirim &amp; Kategori</th>
            <th style="width:32%;">Pesan Moral / Suara Hati</th>
            <th style="width:27%;">Refleksi Hati &amp; Komitmen Pengawas</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml || '<tr><td colspan="5" style="text-align:center; padding:12px;">Belum ada pesan moral tercatat.</td></tr>'}
        </tbody>
      </table>

      <table class="signature-table" style="width:100%; margin-top:28px; border-collapse:collapse; border:none;">
        <tr style="border:none;">
          <td style="width:50%; border:none;">&nbsp;</td>
          <td style="width:50%; text-align:center; vertical-align:top; border:none; padding:4px;">
            ${schoolCity}, ${todayStr}<br/>
            <strong>${supervisorRole}</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${supervisorName}</u></strong><br/>
            NIP. ${supervisorNip}<br/>
            <span style="font-size:9pt; color:#475569;">Pangkat/Gol: ${supervisorRank}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Refleksi_360_Pesan_Moral_Pengawas_${todayStr}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ========================================================================
// 21. INTERPRETASI TEMUAN, KONTRIBUSI & SINTESIS TERPADU
// ========================================================================

export function getSynthesisContributionRecords(): SynthesisContributionRecord[] {
  const records = safeParse<SynthesisContributionRecord[]>(SYNTHESIS_CONTRIBUTION_KEY, []);
  if (records.length === 0) {
    saveSynthesisContributionRecords(SEED_SYNTHESIS_CONTRIBUTION_RECORDS);
    return SEED_SYNTHESIS_CONTRIBUTION_RECORDS;
  }
  return records;
}

export function saveSynthesisContributionRecords(records: SynthesisContributionRecord[]): void {
  try {
    localStorage.setItem(SYNTHESIS_CONTRIBUTION_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving synthesis contribution records:', e);
  }
}

export function saveSynthesisContributionRecord(record: SynthesisContributionRecord): void {
  const current = getSynthesisContributionRecords();
  const idx = current.findIndex((r) => r.id === record.id);
  const now = new Date().toISOString();
  let updated: SynthesisContributionRecord[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...record, updatedAt: now };
  } else {
    updated = [{ ...record, createdAt: record.createdAt || now, updatedAt: now }, ...current];
  }
  saveSynthesisContributionRecords(updated);
}

export function deleteSynthesisContributionRecord(id: string): boolean {
  const current = getSynthesisContributionRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveSynthesisContributionRecords(filtered);
  return true;
}

export function exportSynthesisContributionToWord(
  record: SynthesisContributionRecord,
  settings: AppSettings
): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Pangkajene Sidenreng';
  const supervisorName = record.supervisorName || settings.supervisorName || 'HERIANSYAH, S.Si., S.Pd., M.Pd';
  const supervisorNip = record.supervisorNip || settings.supervisorNip || '19830819 201001 1 002';
  const supervisorRole = record.supervisorRole || settings.supervisorRole || 'Pengawas Sekolah Pembina';
  const supervisorRank = record.supervisorRank || settings.supervisorRank || 'Penata Tk. I / III.d';
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

  const esc = (str?: string) =>
    (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const interpRows = record.interpretations
    .map(
      (item, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">
          <strong>${esc(item.findingTitle)}</strong><br/>
          <span style="font-size:8.5pt; color:#1e40af;">${esc(item.domain)} · Prioritas: ${esc(item.priority)}</span>
        </td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">${esc(item.empiricalData)}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">
          <div><strong>Interpretasi:</strong> ${esc(item.interpretation)}</div>
          <div style="margin-top:4px; color:#475569;"><strong>Faktor Akar:</strong> ${esc(item.rootCauseOrFactor)}</div>
          <div style="margin-top:4px; color:#0f766e;"><strong>Implikasi:</strong> ${esc(item.implication)}</div>
        </td>
      </tr>
    `
    )
    .join('');

  const contribRows = record.contributions
    .map(
      (item, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">
          <strong>${esc(item.title)}</strong><br/>
          <span style="font-size:8.5pt; color:#047857;">Penerima: ${esc(item.recipient)}</span>
        </td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">
          <div><strong>Kondisi Awal:</strong> ${esc(item.beforeState)}</div>
          <div style="margin-top:4px;"><strong>Kontribusi Nyata:</strong> ${esc(item.concreteContribution)}</div>
        </td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">
          <div><strong>Dampak Terukur:</strong> ${esc(item.measuredImpact)}</div>
          <div style="margin-top:4px; color:#475569;"><strong>Bukti Dukung:</strong> ${esc(item.supportingEvidence)}</div>
        </td>
      </tr>
    `
    )
    .join('');

  const synthRows = record.syntheses
    .map(
      (item, idx) => `
      <tr>
        <td style="border:1px solid #cbd5e1; padding:6px; text-align:center;">${idx + 1}</td>
        <td style="border:1px solid #cbd5e1; padding:6px;">
          <strong>${esc(item.theme)}</strong><br/>
          <span style="font-size:8.5pt; color:#4338ca;">Jalur Data: ${esc(item.crossModuleThread)}</span>
        </td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">${esc(item.synthesisStatement)}</td>
        <td style="border:1px solid #cbd5e1; padding:6px; font-size:9pt;">
          <div>${esc(item.strategicRecommendation)}</div>
          <div style="margin-top:4px; font-size:8.5pt; color:#475569;"><strong>PIC/Linimasa:</strong> ${esc(item.picAndHorizon)}</div>
        </td>
      </tr>
    `
    )
    .join('');

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>${esc(record.title)}</title>
      <style>
        body { font-family: 'Calibri', 'Times New Roman', sans-serif; font-size: 10.5pt; line-height: 1.4; color: #0f172a; margin: 20px; }
        .title-doc { text-align: center; margin: 14px 0; }
        .title-doc h2 { margin: 0; font-size: 13pt; text-transform: uppercase; text-decoration: underline; font-weight: bold; }
        .title-doc p { margin: 4px 0 0 0; font-size: 9.5pt; font-weight: bold; color: #334155; }
        .section-title { font-size: 11pt; font-weight: bold; text-transform: uppercase; color: #0f172a; margin: 16px 0 6px 0; border-bottom: 1.5px solid #cbd5e1; padding-bottom: 3px; }
        .data-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-bottom: 12px; }
        .data-table th { background-color: #0f172a; color: #ffffff; border: 1px solid #334155; padding: 6px; text-align: left; }
      </style>
    </head>
    <body>
      <table style="width:100%; border-bottom:3px double #000000; padding-bottom:10px; margin-bottom:12px; border-collapse:collapse;">
        <tr>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-right:8px;">
            <img src="${logoLeft}" width="70" height="75" style="object-fit:contain;" alt="Logo Kabupaten Sidenreng Rappang" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none; padding:0 8px;">
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase; margin:0; line-height:1.2;">${esc(agency.toUpperCase())}</div>
            <div style="font-size:13.5pt; font-weight:bold; text-transform:uppercase; margin:2px 0; line-height:1.2;">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase; margin:0; color:#1e293b; line-height:1.2;">PENGAWAS SEKOLAH PEMBINA KABUPATEN SIDENRENG RAPPANG</div>
            <div style="font-size:8.5pt; font-style:italic; margin-top:3px; color:#333333; line-height:1.2;">Alamat: Kompleks SKPD Jl. Harapan Baru No. 1, Pangkajene, Kab. Sidenreng Rappang, Sulawesi Selatan (91611)</div>
          </td>
          <td style="width:75px; text-align:center; vertical-align:middle; border:none; padding-left:8px;">
            <img src="${logoRight}" width="70" height="75" style="object-fit:contain;" alt="Logo Tut Wuri Handayani" />
          </td>
        </tr>
      </table>

      <div class="title-doc">
        <h2>DOSSIER INTERPRETASI TEMUAN, KONTRIBUSI &amp; SINTESIS TERPADU</h2>
        <p>${esc(record.title)}</p>
      </div>

      <table style="width:100%; border-collapse:collapse; margin-bottom:12px; font-size:10pt;">
        <tr>
          <td style="width:20%;"><strong>Cakupan Binaan</strong></td>
          <td style="width:2%;">:</td>
          <td style="width:44%;">${esc(record.scopeLabel)}</td>
          <td style="width:16%;"><strong>Tahun / Semester</strong></td>
          <td style="width:2%;">:</td>
          <td>${esc(record.academicYear)} (${esc(record.semester)})</td>
        </tr>
        <tr>
          <td><strong>Pengawas Pembina</strong></td>
          <td>:</td>
          <td>${esc(supervisorName)} (NIP. ${esc(supervisorNip)})</td>
          <td><strong>Tanggal Susun</strong></td>
          <td>:</td>
          <td>${esc(record.date)}</td>
        </tr>
      </table>

      <div style="background-color:#f8fafc; border:1px solid #cbd5e1; padding:8px 12px; margin-bottom:12px; font-size:9.5pt;">
        <strong>Ringkasan Eksekutif Lintas Instrumen:</strong><br/>
        ${esc(record.executiveSummary)}
      </div>

      <div class="section-title">A. Interpretasi Temuan Lintas Modul</div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:24%;">Judul Temuan &amp; Domain</th>
            <th style="width:31%;">Data Empiris Lapangan</th>
            <th style="width:40%;">Interpretasi, Faktor Akar &amp; Implikasi</th>
          </tr>
        </thead>
        <tbody>${interpRows}</tbody>
      </table>

      <div class="section-title">B. Kontribusi Nyata Pendampingan &amp; Aplikasi INSPIRO</div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:24%;">Judul &amp; Penerima Manfaat</th>
            <th style="width:36%;">Kondisi Awal &amp; Kontribusi Konkret</th>
            <th style="width:35%;">Dampak Terukur &amp; Bukti Dukung</th>
          </tr>
        </thead>
        <tbody>${contribRows}</tbody>
      </table>

      <div class="section-title">C. Sintesis Strategis &amp; Rekomendasi Lintas Siklus</div>
      <table class="data-table">
        <thead>
          <tr>
            <th style="width:5%;">No</th>
            <th style="width:25%;">Tema &amp; Benang Merah Modul</th>
            <th style="width:36%;">Pernyataan Sintesis</th>
            <th style="width:34%;">Rekomendasi &amp; Linimasa</th>
          </tr>
        </thead>
        <tbody>${synthRows}</tbody>
      </table>

      <div style="background-color:#f0fdf4; border:1px solid #86efac; padding:10px 12px; margin-top:10px; font-size:9.5pt;">
        <strong>Proposisi Sintesis Puncak Pengawas:</strong><br/>
        ${esc(record.grandSynthesisStatement)}
        <div style="margin-top:6px; font-style:italic; color:#334155;">"${esc(record.closingReflection)}"</div>
      </div>

      <table style="width:100%; margin-top:28px; border-collapse:collapse; border:none;">
        <tr style="border:none;">
          <td style="width:50%; border:none;">&nbsp;</td>
          <td style="width:50%; text-align:center; vertical-align:top; border:none; padding:4px;">
            ${esc(schoolCity)}, ${esc(record.date)}<br/>
            <strong>${esc(supervisorRole)}</strong>
            <div style="height:70px; line-height:70px;">&nbsp;</div>
            <strong><u>${esc(supervisorName)}</u></strong><br/>
            NIP. ${esc(supervisorNip)}<br/>
            <span style="font-size:9pt; color:#475569;">Pangkat/Gol: ${esc(supervisorRank)}</span>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = (record.scopeLabel || 'Sidrap').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 40);
  a.download = `Interpretasi_Kontribusi_Sintesis_${safeTitle}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =========================================================================
// TELAAH MODUL AJAR / RPP KURIKULUM MERDEKA STORAGE & WORD EXPORT
// =========================================================================

export function getRppReviewRecords(): RppReviewRecord[] {
  const stored = safeParse<RppReviewRecord[]>(RPP_REVIEW_KEY, []);
  if (stored.length === 0) {
    saveRppReviewRecords(SEED_RPP_REVIEW_RECORDS);
    return SEED_RPP_REVIEW_RECORDS;
  }
  return stored;
}

export function saveRppReviewRecords(records: RppReviewRecord[]): void {
  try {
    localStorage.setItem(RPP_REVIEW_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving RPP review records:', e);
  }
}

export function saveRppReviewRecord(record: RppReviewRecord): void {
  const current = getRppReviewRecords();
  const idx = current.findIndex((r) => r.id === record.id);
  const now = new Date().toISOString();
  let updated: RppReviewRecord[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...record, updatedAt: now };
  } else {
    updated = [{ ...record, createdAt: record.createdAt || now, updatedAt: now }, ...current];
  }
  saveRppReviewRecords(updated);
}

export function deleteRppReviewRecord(id: string): boolean {
  const current = getRppReviewRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveRppReviewRecords(filtered);
  return true;
}

export function exportRppReviewToWord(record: RppReviewRecord, settings: AppSettings): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const schoolCity = settings.schoolCity || 'Pangkajene Sidenreng';
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

  const esc = (str?: string) =>
    (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const tableRows = RPP_REVIEW_SECTIONS.map((sec) => {
    const headerRow = `
      <tr style="background-color:#e2e8f0; font-weight:bold;">
        <td style="border:1px solid #334155; padding:5px; text-align:center;">${sec.code}</td>
        <td style="border:1px solid #334155; padding:5px;" colspan="5">${esc(sec.title)}</td>
      </tr>
    `;
    const itemRows = sec.indicatorIds
      .map((indId) => {
        const ind = RPP_REVIEW_INDICATORS.find((i) => i.id === indId);
        if (!ind) return '';
        const sc = record.scores[ind.id];
        const note = record.notes[ind.id] || '';
        return `
          <tr>
            <td style="border:1px solid #334155; padding:5px; text-align:center; vertical-align:top;">${ind.id}</td>
            <td style="border:1px solid #334155; padding:5px; vertical-align:top;">${esc(ind.text)}</td>
            <td style="border:1px solid #334155; padding:5px; text-align:center; font-size:12pt;">${sc === 0 ? '&#10003;' : ''}</td>
            <td style="border:1px solid #334155; padding:5px; text-align:center; font-size:12pt;">${sc === 1 ? '&#10003;' : ''}</td>
            <td style="border:1px solid #334155; padding:5px; text-align:center; font-size:12pt;">${sc === 2 ? '&#10003;' : ''}</td>
            <td style="border:1px solid #334155; padding:5px; vertical-align:top; font-size:9pt;">${esc(note)}</td>
          </tr>
        `;
      })
      .join('');
    return headerRow + itemRows;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Instrumen Telaah Modul Ajar - ${esc(record.namaGuru)}</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 9.5pt; line-height: 1.3; color: #0f172a; margin: 18px; }
        .doc-title { text-align: center; margin: 12px 0 14px 0; }
        .doc-title h2 { margin: 0; font-size: 12pt; text-transform: uppercase; font-weight: bold; text-decoration: underline; }
        .doc-title p { margin: 3px 0 0 0; font-size: 9.5pt; font-style: italic; color: #334155; }
        h3 { font-size: 10pt; margin: 12px 0 5px 0; color: #0f172a; }
        table { width: 100%; border-collapse: collapse; }
        .identity-td { padding: 2.5px 4px; vertical-align: top; }
        .rubric-th { background-color: #1e293b; color: #ffffff; border: 1px solid #334155; padding: 6px; font-size: 9pt; }
      </style>
    </head>
    <body>
      <table style="border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:10px;">
        <tr>
          <td style="width:70px; text-align:center; vertical-align:middle; border:none;">
            <img src="${logoLeft}" width="64" height="68" alt="Logo Daerah" />
          </td>
          <td style="text-align:center; vertical-align:middle; border:none;">
            <div style="font-size:11pt; font-weight:bold; text-transform:uppercase;">${esc(agency.toUpperCase())}</div>
            <div style="font-size:12.5pt; font-weight:bold; text-transform:uppercase;">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>
            <div style="font-size:10pt; font-weight:bold; text-transform:uppercase;">${esc((record.satuanPendidikan || settings.schoolName || '').toUpperCase())}</div>
            <div style="font-size:8pt; font-style:italic; color:#334155;">${esc(settings.schoolAddress || '')}</div>
          </td>
          <td style="width:70px; text-align:center; vertical-align:middle; border:none;">
            <img src="${logoRight}" width="64" height="68" alt="Logo Tut Wuri" />
          </td>
        </tr>
      </table>

      <div class="doc-title">
        <h2>INSTRUMEN TELAAH MODUL AJAR / RPP KURIKULUM MERDEKA</h2>
        <p>(Terintegrasi Pembelajaran Mendalam / Deep Learning &amp; Keselarasan Konstruktif)</p>
      </div>

      <h3>A. Identitas Dokumen &amp; Guru</h3>
      <table style="margin-bottom:8px; font-size:9.5pt;">
        <tr><td class="identity-td" style="width:32%;">• Nama Satuan Pendidikan</td><td class="identity-td" style="width:2%;">:</td><td class="identity-td">${esc(record.satuanPendidikan)}</td></tr>
        <tr><td class="identity-td">• Nama Guru</td><td class="identity-td">:</td><td class="identity-td"><strong>${esc(record.namaGuru)}</strong></td></tr>
        <tr><td class="identity-td">• NIP</td><td class="identity-td">:</td><td class="identity-td">${esc(record.nipGuru || '-')}</td></tr>
        <tr><td class="identity-td">• Mata Pelajaran / Fase / Kelas</td><td class="identity-td">:</td><td class="identity-td">${esc(record.mapelFaseKelas)}</td></tr>
        <tr><td class="identity-td">• Topik / Materi Pokok</td><td class="identity-td">:</td><td class="identity-td">${esc(record.topikMateri)}</td></tr>
        <tr><td class="identity-td">• Alokasi Waktu</td><td class="identity-td">:</td><td class="identity-td">${esc(record.alokasiWaktu || '-')}</td></tr>
        <tr><td class="identity-td">• Hari / Tanggal Telaah</td><td class="identity-td">:</td><td class="identity-td">${esc(record.tanggalTelaah)}</td></tr>
      </table>

      <h3>B. Petunjuk Pengisian</h3>
      <p style="margin:2px 0 6px 0; font-size:9pt;">
        Berilah tanda centang (&#10003;) pada kolom skor sesuai kondisi dokumen Modul Ajar / RPP yang ditelaah:<br/>
        • <strong>Skor 0 (Tidak Ada):</strong> Komponen tidak tercantum dalam dokumen.<br/>
        • <strong>Skor 1 (Kurang Sesuai):</strong> Komponen tercantum namun belum sesuai prinsip Kurikulum Merdeka / Pembelajaran Mendalam atau belum selaras antarbagian.<br/>
        • <strong>Skor 2 (Sesuai / Lengkap):</strong> Komponen tercantum lengkap, jelas, mendalam, dan selaras dari awal hingga akhir.
      </p>

      <h3>C. Aspek yang Ditelaah</h3>
      <table style="font-size:8.8pt; margin-bottom:10px;">
        <thead>
          <tr>
            <th class="rubric-th" style="width:5%;">No</th>
            <th class="rubric-th" style="width:50%; text-align:left;">Komponen &amp; Indikator Telaah</th>
            <th class="rubric-th" style="width:5%;">0</th>
            <th class="rubric-th" style="width:5%;">1</th>
            <th class="rubric-th" style="width:5%;">2</th>
            <th class="rubric-th" style="width:30%; text-align:left;">Catatan / Saran Perbaikan</th>
          </tr>
        </thead>
        <tbody>
          ${tableRows}
          <tr style="background-color:#f8fafc; font-weight:bold;">
            <td colspan="2" style="border:1px solid #334155; padding:6px; text-align:right;">Total Skor Perolehan (Maksimal ${RPP_REVIEW_MAX_SCORE})</td>
            <td colspan="3" style="border:1px solid #334155; padding:6px; text-align:center; font-size:10pt;">${record.totalScore}</td>
            <td style="border:1px solid #334155; padding:6px;">Nilai Akhir: <strong>${record.finalScore}</strong> (${esc(record.category)})</td>
          </tr>
        </tbody>
      </table>

      <h3>D. Rekapitulasi Nilai &amp; Predikat</h3>
      <div style="border:1px solid #334155; padding:8px 10px; background-color:#f8fafc; margin-bottom:10px; font-size:9.5pt;">
        <div><strong>Nilai Akhir</strong> = (Total Skor Perolehan / ${RPP_REVIEW_MAX_SCORE}) &times; 100 = (${record.totalScore} / ${RPP_REVIEW_MAX_SCORE}) &times; 100 = <strong>${record.finalScore}</strong></div>
        <div style="margin-top:4px;"><strong>Predikat:</strong> <strong>${esc(record.category)}</strong> — ${esc(record.categoryDescription)}</div>
        <div style="margin-top:6px; font-size:8.5pt; color:#334155;">
          Kategori Ketercapaian: 91–100 Amat Baik (Sangat Layak digunakan tanpa revisi) &middot; 81–90 Baik (Layak digunakan dengan catatan kecil) &middot; 71–80 Cukup (Perlu perbaikan pada beberapa komponen inti/keselarasan) &middot; &le;70 Kurang (Perlu pendampingan/coaching dan revisi menyeluruh)
        </div>
      </div>

      <h3>E. Catatan Umum &amp; Kesepakatan Tindak Lanjut Supervisor</h3>
      <div style="font-size:9.5pt; line-height:1.45;">
        <p style="margin:4px 0;"><strong>1. Hal yang sudah baik / kekuatan dokumen:</strong><br/>${esc(record.strengthsNote || '-')}</p>
        <p style="margin:6px 0;"><strong>2. Hal yang perlu ditingkatkan / direvisi:</strong><br/>${esc(record.improvementsNote || '-')}</p>
        <p style="margin:6px 0;"><strong>3. Rekomendasi tindak lanjut (Coaching / Mentoring / IHT / KKG-MGMP):</strong><br/>${esc(record.followUpRecommendation || '-')}</p>
      </div>

      <table style="width:100%; margin-top:26px; border:none;">
        <tr>
          <td style="width:50%; text-align:center; vertical-align:top; border:none;">
            Mengetahui,<br/>
            <strong>${esc(record.reviewerRole)}</strong>
            <div style="height:68px;">&nbsp;</div>
            <strong><u>${esc(record.reviewerName)}</u></strong><br/>
            NIP. ${esc(record.reviewerNip || '-')}
          </td>
          <td style="width:50%; text-align:center; vertical-align:top; border:none;">
            ${esc(schoolCity)}, ${esc(record.tanggalTelaah)}<br/>
            <strong>Guru yang Disupervisi</strong>
            <div style="height:68px;">&nbsp;</div>
            <strong><u>${esc(record.namaGuru)}</u></strong><br/>
            NIP. ${esc(record.nipGuru || '-')}
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (record.namaGuru || 'Guru').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35);
  a.download = `Telaah_Modul_Ajar_${safeName}_${record.tanggalTelaah}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// =========================================================================
// TRIANGULASI DATA & ANALISIS CONSTRUCTIVE ALIGNMENT (5 LAMPIRAN LENGKAP)
// =========================================================================

export function getConstructiveAlignmentRecords(): ConstructiveAlignmentRecord[] {
  const stored = safeParse<ConstructiveAlignmentRecord[]>(CONSTRUCTIVE_ALIGNMENT_KEY, []);
  if (stored.length === 0) {
    saveConstructiveAlignmentRecords(SEED_CONSTRUCTIVE_ALIGNMENT_RECORDS);
    return SEED_CONSTRUCTIVE_ALIGNMENT_RECORDS;
  }
  return stored;
}

export function saveConstructiveAlignmentRecords(records: ConstructiveAlignmentRecord[]): void {
  try {
    localStorage.setItem(CONSTRUCTIVE_ALIGNMENT_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving constructive alignment records:', e);
  }
}

export function saveConstructiveAlignmentRecord(record: ConstructiveAlignmentRecord): void {
  const current = getConstructiveAlignmentRecords();
  const idx = current.findIndex((r) => r.id === record.id);
  const now = new Date().toISOString();
  let updated: ConstructiveAlignmentRecord[];
  if (idx >= 0) {
    updated = [...current];
    updated[idx] = { ...record, updatedAt: now };
  } else {
    updated = [{ ...record, createdAt: record.createdAt || now, updatedAt: now }, ...current];
  }
  saveConstructiveAlignmentRecords(updated);
}

export function deleteConstructiveAlignmentRecord(id: string): boolean {
  const current = getConstructiveAlignmentRecords();
  const filtered = current.filter((r) => r.id !== id);
  if (filtered.length === current.length) return false;
  saveConstructiveAlignmentRecords(filtered);
  return true;
}

export function exportConstructiveAlignmentToWord(
  record: ConstructiveAlignmentRecord,
  settings: AppSettings
): void {
  const agency = settings.governmentAgency || 'PEMERINTAH KABUPATEN SIDENRENG RAPPANG';
  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;

  const esc = (str?: string) =>
    (str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const checklistText = (Object.keys(DOC_ALIGNMENT_CHECKLIST_LABELS) as Array<keyof typeof DOC_ALIGNMENT_CHECKLIST_LABELS>)
    .map((k) => `${record.kelengkapanBerkas[k] ? '[&#10003;]' : '[&nbsp;]'} ${DOC_ALIGNMENT_CHECKLIST_LABELS[k]}`)
    .join(' &nbsp;&nbsp; ');

  const lamp1Rows = TRIANGULATION_BLUEPRINT.map(
    (f) => `
      <tr>
        <td style="border:1px solid #334155; padding:5px; text-align:center; vertical-align:top;">${f.no}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;"><strong>${esc(f.focusTitle)}</strong></td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;">${esc(f.aspect)}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;">
          ${f.operationalIndicators.map((ind, idx) => `${idx + 1}. ${esc(ind)}`).join('<br/>')}
        </td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top; font-size:8.5pt;">${esc(f.codeSummary)}</td>
      </tr>
    `
  ).join('');

  const lamp2Rows = DOCUMENT_ALIGNMENT_ITEMS.map((item) => {
    const sc = record.docScores[item.code];
    const nt = record.docNotes[item.code] || '';
    return `
      <tr>
        <td style="border:1px solid #334155; padding:5px; text-align:center; font-weight:bold; vertical-align:top;">${item.code}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;"><strong>${esc(item.title)}:</strong> ${esc(item.indicator)}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top; font-size:8pt;">
          3: ${esc(item.criteria3)}<br/>2: ${esc(item.criteria2)}<br/>1: ${esc(item.criteria1)}
        </td>
        <td style="border:1px solid #334155; padding:5px; text-align:center; font-weight:bold; font-size:10pt;">${sc ?? '-'}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top; font-size:8.5pt;">${esc(nt)}</td>
      </tr>
    `;
  }).join('');

  const lamp3Rows = DEEP_LEARNING_OBS_ITEMS.map((item) => {
    const sc = record.obsScores[item.code];
    const nt = record.obsNotes[item.code] || '';
    return `
      <tr>
        <td style="border:1px solid #334155; padding:5px; text-align:center; font-weight:bold; vertical-align:top;">${item.code}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;"><strong>${esc(item.dimension)}</strong></td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;">${esc(item.indicator)}</td>
        <td style="border:1px solid #334155; padding:5px; text-align:center; font-weight:bold; font-size:10pt;">${sc ?? '-'}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top; font-size:8.5pt;">${esc(nt)}</td>
      </tr>
    `;
  }).join('');

  const lamp4Teacher = TEACHER_INTERVIEW_ITEMS.map(
    (q, idx) => `
      <div style="margin-bottom:8px; page-break-inside:avoid;">
        <p style="margin:0 0 2px 0;"><strong>${idx + 1}. [${q.code}] ${esc(q.topic)}</strong>${q.note ? ` <em>(${esc(q.note)})</em>` : ''}: &ldquo;${esc(q.question)}&rdquo;</p>
        <div style="border:1px solid #94a3b8; background:#f8fafc; padding:6px; min-height:28px; font-size:9pt;">${esc(record.teacherInterviewAnswers[q.code] || '-')}</div>
      </div>
    `
  ).join('');

  const lamp4Principal = PRINCIPAL_INTERVIEW_ITEMS.map(
    (q, idx) => `
      <div style="margin-bottom:8px; page-break-inside:avoid;">
        <p style="margin:0 0 2px 0;"><strong>${idx + 1}. [${q.code}] ${esc(q.topic)}:</strong> &ldquo;${esc(q.question)}&rdquo;</p>
        <div style="border:1px solid #94a3b8; background:#f8fafc; padding:6px; min-height:28px; font-size:9pt;">${esc(record.principalInterviewAnswers[q.code] || '-')}</div>
      </div>
    `
  ).join('');

  const lamp5Rows = EXPERT_VALIDATION_ITEMS.map((item) => {
    const sc = record.validationScores[item.id];
    return `
      <tr>
        <td style="border:1px solid #334155; padding:5px; text-align:center; vertical-align:top;">${item.id}</td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;"><strong>${esc(item.aspect)}</strong></td>
        <td style="border:1px solid #334155; padding:5px; vertical-align:top;">${esc(item.indicator)}</td>
        <td style="border:1px solid #334155; padding:5px; text-align:center;">${sc === 1 ? '&#10003;' : ''}</td>
        <td style="border:1px solid #334155; padding:5px; text-align:center;">${sc === 2 ? '&#10003;' : ''}</td>
        <td style="border:1px solid #334155; padding:5px; text-align:center;">${sc === 3 ? '&#10003;' : ''}</td>
        <td style="border:1px solid #334155; padding:5px; text-align:center;">${sc === 4 ? '&#10003;' : ''}</td>
      </tr>
    `;
  }).join('');

  const html = `
    <!DOCTYPE html>
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset="utf-8">
      <title>Instrumen Triangulasi Constructive Alignment - ${esc(record.namaGuru)}</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; font-size: 9.5pt; line-height: 1.35; color: #0f172a; margin: 18px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        th { background-color: #1e293b; color: #ffffff; border: 1px solid #334155; padding: 5px; font-size: 8.8pt; text-align: left; }
        h2 { font-size: 11.5pt; text-transform: uppercase; margin: 14px 0 6px 0; border-bottom: 1.5px solid #0f172a; padding-bottom: 2px; }
        h3 { font-size: 9.8pt; margin: 8px 0 4px 0; }
        .page-break { page-break-before: always; }
      </style>
    </head>
    <body>
      <table style="border-bottom:3px double #000000; padding-bottom:8px; margin-bottom:12px;">
        <tr>
          <td style="width:70px; text-align:center; border:none;"><img src="${logoLeft}" width="60" height="64" alt="Logo Daerah" /></td>
          <td style="text-align:center; border:none;">
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase;">${esc(agency.toUpperCase())}</div>
            <div style="font-size:12pt; font-weight:bold; text-transform:uppercase;">DINAS PENDIDIKAN DAN KEBUDAYAAN</div>
            <div style="font-size:9.5pt; font-weight:bold; text-transform:uppercase;">${esc((record.satuanPendidikan || settings.schoolName || '').toUpperCase())}</div>
          </td>
          <td style="width:70px; text-align:center; border:none;"><img src="${logoRight}" width="60" height="64" alt="Logo Tut Wuri" /></td>
        </tr>
      </table>

      <div style="text-align:center; margin-bottom:12px;">
        <div style="font-size:11.5pt; font-weight:bold; text-decoration:underline; text-transform:uppercase;">LAMPIRAN INSTRUMEN PENELITIAN &amp; TRIANGULASI DATA</div>
        <div style="font-size:9.5pt; font-style:italic; margin-top:3px;">${esc(CONSTRUCTIVE_ALIGNMENT_TITLE)}</div>
      </div>

      <h2>LAMPIRAN 1: KISI-KISI INDUK TRIANGULASI INSTRUMEN PENELITIAN</h2>
      <table style="font-size:8.6pt;">
        <thead>
          <tr>
            <th style="width:4%; text-align:center;">No</th>
            <th style="width:24%;">Rumusan Masalah / Fokus Kajian</th>
            <th style="width:18%;">Aspek yang Diukur</th>
            <th style="width:31%;">Indikator Operasional</th>
            <th style="width:23%;">Kode Instrumen &amp; Teknik</th>
          </tr>
        </thead>
        <tbody>${lamp1Rows}</tbody>
      </table>

      <h2 class="page-break">LAMPIRAN 2: INSTRUMEN ANALISIS DOKUMEN (CONSTRUCTIVE ALIGNMENT MATRIX)</h2>
      <p style="font-size:9pt; margin:3px 0;">
        • Nama Satuan Pendidikan: <strong>${esc(record.satuanPendidikan)}</strong> &nbsp;|&nbsp;
        Kode Informan / Guru Kelas: <strong>${esc(record.kodeInforman || '-')}</strong> (${esc(record.namaGuru)})<br/>
        • Fase / Kelas / Mata Pelajaran: <strong>${esc(record.faseKelasMapel)}</strong> &nbsp;|&nbsp;
        Tanggal Analisis: <strong>${esc(record.tanggalAnalisis)}</strong><br/>
        • Kelengkapan Berkas: ${checklistText}
      </p>
      <p style="font-size:8.4pt; color:#334155; margin:4px 0;">
        <strong>Rubrik Skor:</strong> 3 = Sangat Selaras (Fully Aligned) &middot; 2 = Selaras Sebagian (Partially Aligned) &middot; 1 = Tidak Selaras (Misaligned)
      </p>
      <table style="font-size:8.6pt;">
        <thead>
          <tr>
            <th style="width:6%; text-align:center;">Kode</th>
            <th style="width:32%;">Aspek &amp; Indikator Penilaian</th>
            <th style="width:28%;">Deskripsi Kriteria Skor 1–3</th>
            <th style="width:8%; text-align:center;">Skor</th>
            <th style="width:26%;">Bukti Dokumen &amp; Catatan Peneliti</th>
          </tr>
        </thead>
        <tbody>
          ${lamp2Rows}
          <tr style="background:#f8fafc; font-weight:bold;">
            <td colspan="3" style="border:1px solid #334155; padding:6px; text-align:right;">TOTAL SKOR PEROLEHAN (Skor Maksimal = ${CA_DOC_MAX_SCORE})</td>
            <td style="border:1px solid #334155; padding:6px; text-align:center;">${record.docTotalScore} / ${CA_DOC_MAX_SCORE}</td>
            <td style="border:1px solid #334155; padding:6px;">Persentase: ${record.docPercentage}%</td>
          </tr>
        </tbody>
      </table>

      <h2 class="page-break">LAMPIRAN 3: LEMBAR OBSERVASI PEMBELAJARAN MENDALAM (DEEP LEARNING)</h2>
      <p style="font-size:9pt; margin:3px 0;">
        • Nama Sekolah / Kelas / Fase: <strong>${esc(record.obsSekolahKelasFase || record.satuanPendidikan)}</strong> &nbsp;|&nbsp;
        Kode Guru / Mapel: <strong>${esc(record.obsKodeGuruMapel || record.kodeInforman)}</strong><br/>
        • Topik / Materi Esensial: <strong>${esc(record.obsTopikMateri || '-')}</strong> &nbsp;|&nbsp;
        Hari, Tanggal &amp; Jam Ke-: <strong>${esc(record.obsHariTanggalJam || '-')}</strong>
      </p>
      <p style="font-size:8.4pt; color:#334155; margin:4px 0;">
        <strong>Rubrik Skor:</strong> 2 = Ya / Terlaksana Konsisten &middot; 1 = Sebagian / Transisi &middot; 0 = Tidak Teramati
      </p>
      <table style="font-size:8.6pt;">
        <thead>
          <tr>
            <th style="width:6%; text-align:center;">Kode</th>
            <th style="width:22%;">Dimensi Pembelajaran Mendalam</th>
            <th style="width:36%;">Indikator yang Diamati di Kelas</th>
            <th style="width:8%; text-align:center;">Skor</th>
            <th style="width:28%;">Catatan Fakta Lapangan (Field Notes)</th>
          </tr>
        </thead>
        <tbody>
          ${lamp3Rows}
          <tr style="background:#f8fafc; font-weight:bold;">
            <td colspan="3" style="border:1px solid #334155; padding:6px; text-align:right;">TOTAL SKOR OBSERVASI (Skor Maksimal = ${CA_OBS_MAX_SCORE})</td>
            <td style="border:1px solid #334155; padding:6px; text-align:center;">${record.obsTotalScore} / ${CA_OBS_MAX_SCORE}</td>
            <td style="border:1px solid #334155; padding:6px;">Persentase: ${record.obsPercentage}%</td>
          </tr>
        </tbody>
      </table>

      <div style="border:1px solid #0f172a; padding:8px 10px; background:#eff6ff; font-size:9pt; margin-top:10px;">
        <strong>SINTESIS TRIANGULASI DATA (DOKUMEN vs OBSERVASI vs WAWANCARA):</strong><br/>
        ${esc(record.triangulationSynthesis || '-')}
      </div>

      <h2 class="page-break">LAMPIRAN 4: PEDOMAN WAWANCARA MENDALAM (SEMI-STRUCTURED INTERVIEW)</h2>
      <h3>A. Pedoman Wawancara Guru Kelas (Informan Utama)</h3>
      ${lamp4Teacher}
      <h3>B. Pedoman Wawancara Kepala Sekolah (Triangulasi Sumber)</h3>
      ${lamp4Principal}

      <h2 class="page-break">LAMPIRAN 5: LEMBAR VALIDASI AHLI (EXPERT JUDGMENT)</h2>
      <p style="font-size:8.5pt; margin:2px 0 6px 0;">
        Petunjuk: 1 = Tidak Layak &middot; 2 = Kurang Layak &middot; 3 = Layak dengan Revisi &middot; 4 = Sangat Layak
      </p>
      <table style="font-size:8.7pt;">
        <thead>
          <tr>
            <th style="width:5%; text-align:center;">No</th>
            <th style="width:24%;">Aspek yang Divalidasi</th>
            <th style="width:51%;">Indikator Kelayakan Instrumen</th>
            <th style="width:5%; text-align:center;">1</th>
            <th style="width:5%; text-align:center;">2</th>
            <th style="width:5%; text-align:center;">3</th>
            <th style="width:5%; text-align:center;">4</th>
          </tr>
        </thead>
        <tbody>${lamp5Rows}</tbody>
      </table>
      <p style="font-size:9pt;"><strong>Catatan &amp; Saran Perbaikan Validator:</strong><br/>${esc(record.validationNotes || '-')}</p>
      <p style="font-size:9pt;">
        <strong>Kesimpulan Kelayakan:</strong><br/>
        ${record.validationConclusion === 'Layak digunakan tanpa revisi' ? '[&#10003;]' : '[&nbsp;]'} Layak digunakan tanpa revisi<br/>
        ${record.validationConclusion === 'Layak digunakan dengan revisi sesuai saran' ? '[&#10003;]' : '[&nbsp;]'} Layak digunakan dengan revisi sesuai saran<br/>
        ${record.validationConclusion === 'Tidak layak digunakan' ? '[&#10003;]' : '[&nbsp;]'} Tidak layak digunakan
      </p>
      <table style="border:none; margin-top:24px;">
        <tr>
          <td style="width:55%; border:none;">&nbsp;</td>
          <td style="width:45%; text-align:center; border:none;">
            ${esc(record.validationCityDate || '........................, 2026')}<br/>
            <strong>Validator Ahli,</strong>
            <div style="height:64px;">&nbsp;</div>
            <strong><u>${esc(record.validatorName || '(....................................................)')}</u></strong><br/>
            NIP/NIDN. ${esc(record.validatorNipNidn || '-')}
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (record.namaGuru || 'Instrumen').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35);
  a.download = `Triangulasi_Constructive_Alignment_${safeName}_${record.tanggalAnalisis}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// MASDA: RUMUS MASTER ARTIKULASI PENGAWAS SEKOLAH
// ==========================================

const MASDA_ARTICULATIONS_KEY = 'inspiro_masda_articulations_v1';

export function getMasdaArticulationRecords(): MasdaArticulationRecord[] {
  try {
    const raw = localStorage.getItem(MASDA_ARTICULATIONS_KEY);
    if (!raw) {
      localStorage.setItem(MASDA_ARTICULATIONS_KEY, JSON.stringify(SEED_MASDA_ARTICULATIONS));
      return SEED_MASDA_ARTICULATIONS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return SEED_MASDA_ARTICULATIONS;
  } catch (err) {
    console.error('Error reading MASDA articulation records:', err);
    return SEED_MASDA_ARTICULATIONS;
  }
}

export function saveMasdaArticulationRecords(records: MasdaArticulationRecord[]): void {
  try {
    localStorage.setItem(MASDA_ARTICULATIONS_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Error saving MASDA articulation records:', err);
  }
}

export function saveMasdaArticulationRecord(record: MasdaArticulationRecord): void {
  const existing = getMasdaArticulationRecords();
  const idx = existing.findIndex((r) => r.id === record.id);
  const updated: MasdaArticulationRecord = {
    ...record,
    updatedAt: new Date().toISOString()
  };
  if (idx >= 0) {
    existing[idx] = updated;
  } else {
    existing.unshift(updated);
  }
  saveMasdaArticulationRecords(existing);
}

export function deleteMasdaArticulationRecord(id: string): void {
  const existing = getMasdaArticulationRecords();
  saveMasdaArticulationRecords(existing.filter((r) => r.id !== id));
}

export function exportMasdaArticulationToWord(
  record: MasdaArticulationRecord,
  settings: AppSettings
): void {
  const esc = (s?: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const narrative = buildMasdaFullNarrative(record);
  const reasonLabel = record.alasanStatus === 'terkonfirmasi' ? 'Terkonfirmasi' : 'Masih Dugaan';
  const evidenceText =
    record.evidenceSources && record.evidenceSources.length > 0
      ? record.evidenceSources.join(', ')
      : '-';

  const formattedDate = (() => {
    try {
      return new Date(`${record.date}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return record.date;
    }
  })();

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <title>Artikulasi MASDA - ${esc(record.title)}</title>
      <style>
        @page { size: A4; margin: 1.8cm 1.8cm 1.8cm 1.8cm; }
        body { font-family: 'Times New Roman', serif; color: #0f172a; font-size: 10.5pt; line-height: 1.45; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #334155; padding: 6px 8px; vertical-align: top; }
        th { background: #f1f5f9; font-weight: bold; text-align: left; }
        h1 { font-size: 13pt; margin: 6px 0 2px 0; text-align: center; text-transform: uppercase; }
        h2 { font-size: 11pt; margin: 14px 0 6px 0; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; padding-bottom: 3px; }
        .kop td { border: none; padding: 2px; }
        .sub { text-align: center; font-size: 9.5pt; color: #334155; margin: 0 0 10px 0; }
        .box { border: 1px solid #334155; background: #f8fafc; padding: 8px 10px; margin-bottom: 8px; }
      </style>
    </head>
    <body>
      <table class="kop" style="border-bottom: 2.5px double #0f172a; margin-bottom: 12px; padding-bottom: 6px;">
        <tr>
          <td style="width: 14%; text-align: left;"><img src="${logoLeft}" width="58" height="58" /></td>
          <td style="width: 72%; text-align: center;">
            <div style="font-size: 11pt; font-weight: bold; text-transform: uppercase;">${esc(settings.governmentAgency || 'DINAS PENDIDIKAN DAN KEBUDAYAAN')}</div>
            <div style="font-size: 13pt; font-weight: bold; text-transform: uppercase;">PENGAWAS SEKOLAH PEMBINA</div>
            <div style="font-size: 9pt; color: #334155;">${esc(settings.schoolAddress || settings.schoolCity || '')}</div>
          </td>
          <td style="width: 14%; text-align: right;"><img src="${logoRight}" width="58" height="58" /></td>
        </tr>
      </table>

      <h1>Naskah Artikulasi Profesional Pengawas Sekolah (MASDA)</h1>
      <p class="sub">Masalah &middot; Alasan &middot; Sumber Bukti &middot; Dampak &middot; Aksi</p>

      <table style="margin-bottom: 12px; font-size: 9.5pt;">
        <tr>
          <td style="width: 24%; background: #f8fafc; font-weight: bold;">Judul Naskah</td>
          <td style="width: 76%;">${esc(record.title)}</td>
        </tr>
        <tr>
          <td style="background: #f8fafc; font-weight: bold;">Konteks Penggunaan</td>
          <td>${esc(record.context)}</td>
        </tr>
        <tr>
          <td style="background: #f8fafc; font-weight: bold;">Satuan Pendidikan</td>
          <td>${esc(record.schoolName)}</td>
        </tr>
        <tr>
          <td style="background: #f8fafc; font-weight: bold;">Sasaran Komunikasi</td>
          <td>${esc(record.targetName)} (${esc(record.targetRole)})</td>
        </tr>
        <tr>
          <td style="background: #f8fafc; font-weight: bold;">Mapel / Fokus Bahasan</td>
          <td>${esc(record.subjectOrFocus || '-')}</td>
        </tr>
        <tr>
          <td style="background: #f8fafc; font-weight: bold;">Tanggal</td>
          <td>${esc(formattedDate)}</td>
        </tr>
      </table>

      <h2>A. Matriks Penerapan Rumus MASDA</h2>
      <table style="font-size: 9.5pt;">
        <thead>
          <tr>
            <th style="width: 22%;">Unsur MASDA</th>
            <th style="width: 48%;">Isi Argumentasi</th>
            <th style="width: 30%;">Panduan Intonasi &amp; Penekanan</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>M &mdash; Masalah</strong><br/><span style="font-size:8.5pt;color:#475569;">Apa persoalan utamanya?</span></td>
            <td>${esc(record.masalah || '-')}</td>
            <td style="font-size:8.8pt;">${esc(record.masalahIntonation || '-')}<br/><em>Tekankan: ${esc(record.masalahEmphasis || '-')}</em></td>
          </tr>
          <tr>
            <td><strong>A &mdash; Alasan</strong><br/><span style="font-size:8.5pt;color:#475569;">Status: ${esc(reasonLabel)}</span></td>
            <td>${esc(record.alasan || '-')}</td>
            <td style="font-size:8.8pt;">${esc(record.alasanIntonation || '-')}<br/><em>Tekankan: ${esc(record.alasanEmphasis || '-')}</em></td>
          </tr>
          <tr>
            <td><strong>S &mdash; Sumber Bukti</strong><br/><span style="font-size:8.5pt;color:#475569;">Jenis: ${esc(evidenceText)}</span></td>
            <td>${esc(record.sumberBukti || '-')}</td>
            <td style="font-size:8.8pt;">${esc(record.sumberBuktiIntonation || '-')}<br/><em>Tekankan: ${esc(record.sumberBuktiEmphasis || '-')}</em></td>
          </tr>
          <tr>
            <td><strong>D &mdash; Dampak</strong><br/><span style="font-size:8.5pt;color:#475569;">Urgensi perbaikan</span></td>
            <td>${esc(record.dampak || '-')}</td>
            <td style="font-size:8.8pt;">${esc(record.dampakIntonation || '-')}<br/><em>Tekankan: ${esc(record.dampakEmphasis || '-')}</em></td>
          </tr>
          <tr>
            <td><strong>A &mdash; Aksi</strong><br/><span style="font-size:8.5pt;color:#475569;">Langkah perbaikan nyata</span></td>
            <td>${esc(record.aksi || '-')}</td>
            <td style="font-size:8.8pt;">${esc(record.aksiIntonation || '-')}<br/><em>Tekankan: ${esc(record.aksiEmphasis || '-')}</em></td>
          </tr>
        </tbody>
      </table>

      <h2>B. Rincian Rencana Aksi (4 Pertanyaan Wajib)</h2>
      <table style="font-size: 9.5pt;">
        <tr><td style="width: 28%; background: #f8fafc; font-weight: bold;">Apa yang dilakukan?</td><td>${esc(record.aksiApa || '-')}</td></tr>
        <tr><td style="background: #f8fafc; font-weight: bold;">Siapa yang melakukan?</td><td>${esc(record.aksiSiapa || '-')}</td></tr>
        <tr><td style="background: #f8fafc; font-weight: bold;">Kapan dilaksanakan?</td><td>${esc(record.aksiKapan || '-')}</td></tr>
        <tr><td style="background: #f8fafc; font-weight: bold;">Bagaimana keberhasilan diukur?</td><td>${esc(record.aksiUkuranKeberhasilan || '-')}</td></tr>
        <tr><td style="background: #f8fafc; font-weight: bold;">Tindak lanjut berikutnya</td><td>${esc(record.aksiTindakLanjut || '-')}</td></tr>
      </table>

      <h2>C. Narasi Profesional Lengkap</h2>
      <div class="box"><strong>M &mdash; Masalah</strong><br/>${esc(narrative.mText)}</div>
      <div class="box"><strong>A &mdash; Alasan (${esc(reasonLabel)})</strong><br/>${esc(narrative.aReasonText)}</div>
      <div class="box"><strong>S &mdash; Sumber Bukti</strong><br/>${esc(narrative.sText)}</div>
      <div class="box"><strong>D &mdash; Dampak</strong><br/>${esc(narrative.dText)}</div>
      <div class="box"><strong>A &mdash; Aksi</strong><br/>${esc(narrative.aActionText)}</div>

      <table class="kop" style="margin-top: 28px;">
        <tr>
          <td style="width: 55%;">&nbsp;</td>
          <td style="width: 45%; text-align: center;">
            ${esc(settings.schoolCity || 'Pangkajene')}, ${esc(formattedDate)}<br/>
            <strong>${esc(record.supervisorRole || 'Pengawas Sekolah')},</strong>
            <div style="height: 60px;">&nbsp;</div>
            <strong><u>${esc(record.supervisorName || settings.supervisorName || '................................')}</u></strong><br/>
            NIP. ${esc(record.supervisorNip || settings.supervisorNip || '-')}
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (record.title || 'MASDA').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35);
  a.download = `Artikulasi_MASDA_${safeName}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// EMPAT WAJAH GURU
// ==========================================

const EMPAT_WAJAH_GURU_KEY = 'inspiro_empat_wajah_guru_v1';

export function getEmpatWajahGuruRecords(): EmpatWajahGuruRecord[] {
  try {
    const raw = localStorage.getItem(EMPAT_WAJAH_GURU_KEY);
    if (!raw) {
      localStorage.setItem(EMPAT_WAJAH_GURU_KEY, JSON.stringify(SEED_EMPAT_WAJAH_GURU));
      return SEED_EMPAT_WAJAH_GURU;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return SEED_EMPAT_WAJAH_GURU;
  } catch (err) {
    console.error('Error reading Empat Wajah Guru records:', err);
    return SEED_EMPAT_WAJAH_GURU;
  }
}

export function saveEmpatWajahGuruRecords(records: EmpatWajahGuruRecord[]): void {
  try {
    localStorage.setItem(EMPAT_WAJAH_GURU_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Error saving Empat Wajah Guru records:', err);
  }
}

export function saveEmpatWajahGuruRecord(record: EmpatWajahGuruRecord): void {
  const existing = getEmpatWajahGuruRecords();
  const idx = existing.findIndex((r) => r.id === record.id);
  const updated: EmpatWajahGuruRecord = {
    ...record,
    updatedAt: new Date().toISOString()
  };
  if (idx >= 0) existing[idx] = updated;
  else existing.unshift(updated);
  saveEmpatWajahGuruRecords(existing);
}

export function deleteEmpatWajahGuruRecord(id: string): void {
  const existing = getEmpatWajahGuruRecords();
  saveEmpatWajahGuruRecords(existing.filter((r) => r.id !== id));
}

export function exportEmpatWajahGuruToWord(
  record: EmpatWajahGuruRecord,
  settings: AppSettings
): void {
  const esc = (s?: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const meta = EMPAT_WAJAH_DEFINITIONS[record.verifiedTendency];
  const suggestedMeta = EMPAT_WAJAH_DEFINITIONS[record.suggestedTendency];

  const formattedDate = (() => {
    try {
      return new Date(`${record.date}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return record.date;
    }
  })();

  const obsRows = EMPAT_WAJAH_OBS_ITEMS.map(
    (item) => `
      <tr>
        <td style="text-align:center;">${esc(item.code)}</td>
        <td>${esc(item.dimension)}</td>
        <td>${esc(item.statement)}</td>
        <td style="text-align:center; font-weight:bold;">${record.obsScores[item.code] || 0} / 4</td>
        <td>${esc(record.obsEvidenceNotes[item.code] || '-')}</td>
      </tr>`
  ).join('');

  const rootRows = EMPAT_WAJAH_ROOT_CAUSE_FACTORS.map(
    (f) => `
      <tr>
        <td style="font-weight:bold;">${esc(f.label)}</td>
        <td style="text-align:center;">${record.rootCauseScores[f.key] || 0} / 4</td>
        <td>${esc(record.rootCauseNotes[f.key] || '-')}</td>
      </tr>`
  ).join('');

  const monRows =
    record.monitoringLogs && record.monitoringLogs.length > 0
      ? record.monitoringLogs
          .map(
            (m) => `
          <tr>
            <td>${esc(m.cycleLabel)}</td>
            <td>${esc(m.date)}</td>
            <td style="text-align:center;">${m.inisiatifScore.toFixed(2)}</td>
            <td style="text-align:center;">${m.reflektifScore.toFixed(2)}</td>
            <td>${esc(EMPAT_WAJAH_DEFINITIONS[m.tendency]?.label || m.tendency)}</td>
            <td>${esc(m.evidenceNote)}<br/><em>Refleksi: ${esc(m.reflectionNote || '-')}</em></td>
          </tr>`
          )
          .join('')
      : `<tr><td colspan="6" style="text-align:center; color:#64748b;">Belum ada catatan monitoring siklus.</td></tr>`;

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <title>Empat Wajah Guru - ${esc(record.teacherName)}</title>
      <style>
        @page { size: A4; margin: 1.6cm; }
        body { font-family: 'Times New Roman', serif; color: #0f172a; font-size: 10pt; line-height: 1.4; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 10px; }
        th, td { border: 1px solid #334155; padding: 5px 7px; vertical-align: top; }
        th { background: #f1f5f9; font-weight: bold; text-align: left; }
        h1 { font-size: 13pt; margin: 6px 0 2px 0; text-align: center; text-transform: uppercase; }
        h2 { font-size: 10.5pt; margin: 12px 0 5px 0; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; padding-bottom: 2px; }
        .kop td { border: none; padding: 2px; }
        .note { border: 1px solid #d97706; background: #fffbeb; padding: 7px 9px; font-size: 8.8pt; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <table class="kop" style="border-bottom: 2.5px double #0f172a; margin-bottom: 10px;">
        <tr>
          <td style="width:14%;"><img src="${logoLeft}" width="56" height="56"/></td>
          <td style="width:72%; text-align:center;">
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase;">${esc(settings.governmentAgency || 'DINAS PENDIDIKAN DAN KEBUDAYAAN')}</div>
            <div style="font-size:12.5pt; font-weight:bold; text-transform:uppercase;">PENGAWAS SEKOLAH PEMBINA</div>
            <div style="font-size:8.8pt; color:#334155;">${esc(settings.schoolAddress || settings.schoolCity || '')}</div>
          </td>
          <td style="width:14%; text-align:right;"><img src="${logoRight}" width="56" height="56"/></td>
        </tr>
      </table>

      <h1>Empat Wajah Guru</h1>
      <p style="text-align:center; font-size:9.3pt; color:#334155; margin:0 0 8px 0;">
        Pemetaan Kecenderungan Profesional dan Strategi Pendampingan Guru
      </p>
      <div class="note"><strong>Catatan Etis:</strong> ${esc(EMPAT_WAJAH_ETHICAL_NOTE)}</div>

      <table style="font-size:9.3pt;">
        <tr><td style="width:24%; background:#f8fafc; font-weight:bold;">Nama Guru</td><td>${esc(record.teacherName)} (NIP. ${esc(record.teacherNip || '-')})</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Satuan Pendidikan</td><td>${esc(record.schoolName)}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Mapel / Kelas</td><td>${esc(record.subjectAndGrade || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Tanggal Pemetaan</td><td>${esc(formattedDate)} &middot; Tahun Ajaran ${esc(record.academicYear)}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Indikasi Awal / Terverifikasi</td><td>Indikasi awal: ${esc(suggestedMeta.label)} &middot; Fokus pendampingan: <strong>${esc(meta.label)}</strong> (${record.verificationStatus === 'terverifikasi_dialog' ? 'Diverifikasi melalui Dialog' : 'Indikasi Sementara'})</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Indeks Sumbu</td><td>Inisiatif &amp; Keterlibatan (Y): <strong>${record.inisiatifIndex.toFixed(2)} / 4</strong> &nbsp;|&nbsp; Reflektivitas &amp; Keterbukaan (X): <strong>${record.reflektifIndex.toFixed(2)} / 4</strong></td></tr>
      </table>

      <h2>1. Observasi Perilaku Profesional (Berbasis Bukti)</h2>
      <table style="font-size:8.7pt;">
        <thead><tr><th style="width:9%;">Kode</th><th style="width:20%;">Dimensi</th><th style="width:37%;">Indikator</th><th style="width:10%; text-align:center;">Skor</th><th style="width:24%;">Bukti Lapangan</th></tr></thead>
        <tbody>${obsRows}</tbody>
      </table>
      <p style="font-size:9pt;"><strong>Ringkasan Bukti Observasi:</strong> ${esc(record.obsSummaryEvidence || '-')}</p>

      <h2>2. Refleksi Mandiri Guru</h2>
      <table style="font-size:9pt;">
        <tr><td style="width:30%; background:#f8fafc; font-weight:bold;">Kekuatan Praktik</td><td>${esc(record.refStrength || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Tantangan Utama</td><td>${esc(record.refChallenge || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Kebiasaan Sulit Diubah</td><td>${esc(record.refHabitHardToChange || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Dukungan yang Dibutuhkan</td><td>${esc(record.refSupportNeeded || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Perubahan Kecil Pilihan</td><td>${esc(record.refSmallExperiment || '-')}</td></tr>
      </table>

      <h2>3. Verifikasi Dialog Profesional</h2>
      <p style="font-size:9pt;"><strong>Kesepakatan Guru:</strong> ${esc(record.teacherAgreement === 'sepakat' ? 'Sepakat dengan fokus pendampingan' : record.teacherAgreement === 'perlu_penyesuaian' ? 'Perlu penyesuaian konteks' : 'Belum dilakukan dialog verifikasi')}<br/>
      <strong>Catatan Dialog:</strong> ${esc(record.dialogNote || '-')}</p>

      <h2>4. Diagnosis Akar Masalah (4 Faktor Sistemik)</h2>
      <table style="font-size:9pt;">
        <thead><tr><th style="width:22%;">Faktor</th><th style="width:14%; text-align:center;">Kondisi (1–4)</th><th style="width:64%;">Catatan &amp; Bukti Pendukung</th></tr></thead>
        <tbody>${rootRows}</tbody>
      </table>

      <h2>5. Rekomendasi Strategi Pendampingan</h2>
      <table style="font-size:9pt;">
        <tr><td style="width:28%; background:#f8fafc; font-weight:bold;">Strategi Pendampingan</td><td>${esc(record.mentoringStrategy || meta.mentoringStrategy)}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Rencana Aktivitas Nyata</td><td>${esc(record.actionPlan || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Pihak Pendukung</td><td>${esc(record.supportParties || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Linimasa</td><td>${esc(record.timeline || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Target Bukti Perubahan</td><td>${esc(record.successEvidence || '-')}</td></tr>
      </table>

      <h2>6. Monitoring Transformasi Berbasis Bukti</h2>
      <table style="font-size:8.6pt;">
        <thead><tr><th style="width:14%;">Siklus</th><th style="width:13%;">Tanggal</th><th style="width:10%; text-align:center;">Inisiatif</th><th style="width:10%; text-align:center;">Reflektif</th><th style="width:18%;">Kecenderungan</th><th style="width:35%;">Bukti Perubahan &amp; Refleksi</th></tr></thead>
        <tbody>${monRows}</tbody>
      </table>

      <table class="kop" style="margin-top:24px;">
        <tr>
          <td style="width:55%;">&nbsp;</td>
          <td style="width:45%; text-align:center;">
            ${esc(settings.schoolCity || 'Pangkajene')}, ${esc(formattedDate)}<br/>
            <strong>${esc(record.supervisorRole || 'Pengawas Sekolah')},</strong>
            <div style="height:56px;">&nbsp;</div>
            <strong><u>${esc(record.supervisorName || settings.supervisorName || '................................')}</u></strong><br/>
            NIP. ${esc(record.supervisorNip || settings.supervisorNip || '-')}
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (record.teacherName || 'Guru').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35);
  a.download = `Empat_Wajah_Guru_${safeName}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ==========================================
// KOMPAS BATAS PROFESIONAL
// ==========================================

const PROFESSIONAL_BOUNDARIES_KEY = 'inspiro_professional_boundaries_v1';

export function getProfessionalBoundaryRecords(): ProfessionalBoundaryRecord[] {
  try {
    const raw = localStorage.getItem(PROFESSIONAL_BOUNDARIES_KEY);
    if (!raw) {
      localStorage.setItem(PROFESSIONAL_BOUNDARIES_KEY, JSON.stringify(SEED_PROFESSIONAL_BOUNDARIES));
      return SEED_PROFESSIONAL_BOUNDARIES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return SEED_PROFESSIONAL_BOUNDARIES;
  } catch (err) {
    console.error('Error reading professional boundary records:', err);
    return SEED_PROFESSIONAL_BOUNDARIES;
  }
}

export function saveProfessionalBoundaryRecords(records: ProfessionalBoundaryRecord[]): void {
  try {
    localStorage.setItem(PROFESSIONAL_BOUNDARIES_KEY, JSON.stringify(records));
  } catch (err) {
    console.error('Error saving professional boundary records:', err);
  }
}

export function saveProfessionalBoundaryRecord(record: ProfessionalBoundaryRecord): void {
  const existing = getProfessionalBoundaryRecords();
  const idx = existing.findIndex((r) => r.id === record.id);
  const updated: ProfessionalBoundaryRecord = {
    ...record,
    updatedAt: new Date().toISOString()
  };
  if (idx >= 0) existing[idx] = updated;
  else existing.unshift(updated);
  saveProfessionalBoundaryRecords(existing);
}

export function deleteProfessionalBoundaryRecord(id: string): void {
  const existing = getProfessionalBoundaryRecords();
  saveProfessionalBoundaryRecords(existing.filter((r) => r.id !== id));
}

export function exportProfessionalBoundaryToWord(
  record: ProfessionalBoundaryRecord,
  settings: AppSettings
): void {
  const esc = (s?: string) =>
    (s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

  const logoLeft = settings.logoUrl || DEFAULT_SIDRAP_LOGO;
  const logoRight = settings.logoRightUrl || DEFAULT_TUTWURI_LOGO;
  const qMeta = BOUNDARY_QUADRANT_META[record.quadrant];

  const formattedDate = (() => {
    try {
      return new Date(`${record.date}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return record.date;
    }
  })();

  const itemRows = BOUNDARY_REFLECTION_ITEMS.map(
    (item) => `
      <tr>
        <td style="text-align:center;">${esc(item.code)}</td>
        <td>${item.axis === 'x_warmth' ? 'Kehangatan Relasi' : 'Ketegasan Batas'}</td>
        <td><strong>${esc(item.label)}:</strong> ${esc(item.statement)}</td>
        <td style="text-align:center; font-weight:bold;">${record.scores[item.code] || 0} / 4</td>
      </tr>`
  ).join('');

  const biasRows = BOUNDARY_BIAS_SIGNALS.map(
    (sig) => `
      <tr>
        <td>${esc(sig.question)}</td>
        <td style="text-align:center; font-weight:bold;">${record.biasSignals[sig.key] ? 'YA (Waspada)' : 'Tidak'}</td>
      </tr>`
  ).join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8"/>
      <title>Kompas Batas Profesional - ${esc(record.schoolName)}</title>
      <style>
        @page { size: A4; margin: 1.6cm; }
        body { font-family: 'Times New Roman', serif; color: #0f172a; font-size: 10pt; line-height: 1.45; }
        table { border-collapse: collapse; width: 100%; margin-bottom: 10px; }
        th, td { border: 1px solid #334155; padding: 5px 8px; vertical-align: top; }
        th { background: #f1f5f9; font-weight: bold; text-align: left; }
        h1 { font-size: 13pt; margin: 6px 0 2px 0; text-align: center; text-transform: uppercase; }
        h2 { font-size: 10.5pt; margin: 12px 0 5px 0; text-transform: uppercase; border-bottom: 1.5px solid #0f172a; padding-bottom: 2px; }
        .kop td { border: none; padding: 2px; }
        .note { border: 1px solid #d97706; background: #fffbeb; padding: 7px 9px; font-size: 8.8pt; margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <table class="kop" style="border-bottom: 2.5px double #0f172a; margin-bottom: 10px;">
        <tr>
          <td style="width:14%;"><img src="${logoLeft}" width="56" height="56"/></td>
          <td style="width:72%; text-align:center;">
            <div style="font-size:10.5pt; font-weight:bold; text-transform:uppercase;">${esc(settings.governmentAgency || 'DINAS PENDIDIKAN DAN KEBUDAYAAN')}</div>
            <div style="font-size:12.5pt; font-weight:bold; text-transform:uppercase;">PENGAWAS SEKOLAH PEMBINA</div>
            <div style="font-size:8.8pt; color:#334155;">${esc(settings.schoolAddress || settings.schoolCity || '')}</div>
          </td>
          <td style="width:14%; text-align:right;"><img src="${logoRight}" width="56" height="56"/></td>
        </tr>
      </table>

      <h1>Kompas Batas Profesional</h1>
      <p style="text-align:center; font-size:9.3pt; color:#334155; margin:0 0 8px 0;">
        Refleksi Keseimbangan Keakraban dan Wibawa Pengawas (Warmth with Boundaries)
      </p>
      <div class="note"><strong>Landasan Refleksi:</strong> ${esc(BOUNDARY_PRINCIPLE_NOTE)}</div>

      <table style="font-size:9.3pt;">
        <tr><td style="width:28%; background:#f8fafc; font-weight:bold;">Satuan Pendidikan</td><td>${esc(record.schoolName)}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Mitra Relasi</td><td>${esc(record.targetName)} (${esc(record.targetRole)})</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Intensitas Kedekatan</td><td>${esc(record.visitFrequencyNote || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Tanggal Refleksi</td><td>${esc(formattedDate)}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Posisi Kuadran Relasi</td><td><strong>${esc(qMeta.label)}</strong> &nbsp;|&nbsp; Kehangatan: ${record.warmthIndex.toFixed(2)}/4 &middot; Batas: ${record.boundaryIndex.toFixed(2)}/4</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Tingkat Risiko Bias Keakraban</td><td><strong>${record.biasLevel.toUpperCase()}</strong> (${record.biasScore}/3 sinyal terdeteksi)</td></tr>
      </table>

      <h2>1. Ceklis Refleksi Diri Pengawas (12 Indikator: W-1 s.d. W-6 &amp; B-1 s.d. B-6)</h2>
      <table style="font-size:8.8pt;">
        <thead><tr><th style="width:9%; text-align:center;">Kode</th><th style="width:20%;">Dimensi</th><th style="width:60%;">Indikator Refleksi</th><th style="width:11%; text-align:center;">Skor</th></tr></thead>
        <tbody>
          ${itemRows}
          <tr style="background:#ecfdf5; font-weight:bold;">
            <td colspan="3">Rata-rata Kehangatan &amp; Kedekatan Relasi (W-1 s.d. W-6)</td>
            <td style="text-align:center;">${record.warmthIndex.toFixed(2)} / 4</td>
          </tr>
          <tr style="background:#eff6ff; font-weight:bold;">
            <td colspan="3">Rata-rata Ketegasan Batas &amp; Standar (B-1 s.d. B-6)</td>
            <td style="text-align:center;">${record.boundaryIndex.toFixed(2)} / 4</td>
          </tr>
        </tbody>
      </table>

      <h2>2. Detektor Sinyal Bias Keakraban (Familiarity Breeds Contempt)</h2>
      <table style="font-size:9pt;">
        <thead><tr><th style="width:76%;">Pertanyaan Deteksi Dini</th><th style="width:24%; text-align:center;">Jawaban</th></tr></thead>
        <tbody>${biasRows}</tbody>
      </table>

      <h2>3. Refleksi Pribadi &amp; Penyesuaian Batas Profesional</h2>
      <table style="font-size:9.2pt;">
        <tr><td style="width:28%; background:#f8fafc; font-weight:bold;">Refleksi Pribadi</td><td>${esc(record.personalReflection || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Rencana Penyesuaian</td><td>${esc(record.boundaryAdjustmentPlan || '-')}</td></tr>
        <tr><td style="background:#f8fafc; font-weight:bold;">Komitmen Kunjungan Berikutnya</td><td>${esc(record.nextVisitCommitment || '-')}</td></tr>
      </table>

      <table class="kop" style="margin-top:26px;">
        <tr>
          <td style="width:55%;">&nbsp;</td>
          <td style="width:45%; text-align:center;">
            ${esc(settings.schoolCity || 'Pangkajene')}, ${esc(formattedDate)}<br/>
            <strong>Pengawas Sekolah,</strong>
            <div style="height:56px;">&nbsp;</div>
            <strong><u>${esc(record.supervisorName || settings.supervisorName || '................................')}</u></strong><br/>
            NIP. ${esc(record.supervisorNip || settings.supervisorNip || '-')}
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeName = (record.schoolName || 'Refleksi').replace(/[^a-zA-Z0-9]/g, '_').slice(0, 35);
  a.download = `Kompas_Batas_Profesional_${safeName}_${record.date}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}






