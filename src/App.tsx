/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { NavTab, Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { TeacherList } from './components/TeacherList';
import { TeacherModal } from './components/TeacherModal';
import { ProfileModal } from './components/ProfileModal';
import { AuthModal } from './components/AuthModal';
import { WizardContainer } from './components/SupervisionWizard/WizardContainer';
import { SupervisionDetail } from './components/SupervisionDetail';
import { ReportList } from './components/ReportList';
import { OfficialReportPrint } from './components/OfficialReportPrint';
import { SettingsView } from './components/SettingsView';
import { ToastContainer, ToastMessage } from './components/Toast';
import { ConfirmModal } from './components/ConfirmModal';
import { LoginView } from './components/LoginView';
import { ManagePrincipalsModal } from './components/ManagePrincipalsModal';
import { PMManagementView } from './components/PMManagementView';
import { PMLearningEnvView } from './components/PMLearningEnvView';
import { PMDigitalView } from './components/PMDigitalView';
import { PMLearningPartnershipView } from './components/PMLearningPartnershipView';
import { SchoolQualityMapView } from './components/SchoolQualityMapView';
import { GrowthTrackerView } from './components/GrowthTrackerView';
import { SupervisionCalendarView } from './components/SupervisionCalendarView';
import { TirtaCoachingView } from './components/TirtaCoachingView';
import { TeacherQuadrantView } from './components/TeacherQuadrantView';
import { ContextualProblemView } from './components/ContextualProblemView';
import { SOARAnalysisView } from './components/SOARAnalysisView';
import { SWOTAnalysisView } from './components/SWOTAnalysisView';
import { AcademicProContraView } from './components/AcademicProContraView';
import { RPBView } from './components/RPBView';
import { QuickWinsView } from './components/QuickWinsView';
import { PrincipalMaturityView } from './components/PrincipalMaturityView';
import { PrincipalList } from './components/PrincipalList';
import { MoralFeedbackView } from './components/MoralFeedbackView';
import { PublicMoralFeedbackModal } from './components/PublicMoralFeedbackModal';
import { SynthesisContributionView } from './components/SynthesisContributionView';
import { RppReviewView } from './components/RppReviewView';
import { ConstructiveAlignmentView } from './components/ConstructiveAlignmentView';
import { MasdaArticulationView } from './components/MasdaArticulationView';
import { EmpatWajahGuruView } from './components/EmpatWajahGuruView';
import { ProfessionalBoundaryView } from './components/ProfessionalBoundaryView';
import {
  AppSettings,
  SupervisionRecord,
  Teacher,
  Principal,
  ManagerialEvaluationRecord,
  PMReport,
  ManagedAccount,
  PMLearningEnvRecord,
  PMDigitalRecord,
  ContextualProblemRecord,
  PMLearningPartnershipRecord,
  SOARAnalysisRecord,
  SWOTAnalysisRecord,
  AcademicProContraRecord,
  RPBRecord,
  ManagerialMaturityRecord,
  QuickWinsRecord,
  MoralFeedbackRecord,
  SynthesisContributionRecord,
  RppReviewRecord,
  ConstructiveAlignmentRecord,
  MasdaArticulationRecord,
  EmpatWajahGuruRecord,
  ProfessionalBoundaryRecord
} from './types/inspiro';
import {
  addTeacher,
  deleteSupervisionRecord,
  deleteTeacher,
  getSettings,
  getSupervisionById,
  getSupervisions,
  getTeachers,
  getPrincipals,
  savePrincipals,
  addPrincipal,
  updatePrincipal,
  deletePrincipal,
  getManagerialEvaluations,
  saveManagerialEvaluations,
  resetToDemoData,
  saveSettings,
  saveSupervisionRecord,
  saveSupervisions,
  saveTeachers,
  updateTeacher,
  getPMReports,
  savePMReport,
  savePMReports,
  deletePMReport,
  getManagedAccounts,
  saveManagedAccounts,
  getCoachingRecords,
  getLearningEnvRecords,
  saveLearningEnvRecord,
  deleteLearningEnvRecord,
  getDigitalPMRecords,
  saveDigitalPMRecord,
  deleteDigitalPMRecord,
  getContextualProblems,
  saveContextualProblem,
  deleteContextualProblem,
  getPartnershipPMRecords,
  savePartnershipPMRecord,
  deletePartnershipPMRecord,
  getSOARRecords,
  saveSOARRecord,
  deleteSOARRecord,
  getSWOTRecords,
  saveSWOTRecord,
  deleteSWOTRecord,
  getAcademicProContraRecords,
  saveAcademicProContraRecord,
  deleteAcademicProContraRecord,
  getRPBRecords,
  saveRPBRecord,
  deleteRPBRecord,
  getQuickWinsRecords,
  saveQuickWinsRecord,
  deleteQuickWinsRecord,
  getPrincipalMaturityRecords,
  savePrincipalMaturityRecord,
  deletePrincipalMaturityRecord,
  getMoralFeedbackRecords,
  saveMoralFeedbackRecord,
  saveMoralFeedbackRecords,
  deleteMoralFeedbackRecord,
  getSynthesisContributionRecords,
  saveSynthesisContributionRecord,
  saveSynthesisContributionRecords,
  deleteSynthesisContributionRecord,
  getRppReviewRecords,
  saveRppReviewRecord,
  saveRppReviewRecords,
  deleteRppReviewRecord,
  getConstructiveAlignmentRecords,
  saveConstructiveAlignmentRecord,
  saveConstructiveAlignmentRecords,
  deleteConstructiveAlignmentRecord,
  getMasdaArticulationRecords,
  saveMasdaArticulationRecord,
  saveMasdaArticulationRecords,
  deleteMasdaArticulationRecord,
  getEmpatWajahGuruRecords,
  saveEmpatWajahGuruRecord,
  saveEmpatWajahGuruRecords,
  deleteEmpatWajahGuruRecord,
  getProfessionalBoundaryRecords,
  saveProfessionalBoundaryRecord,
  saveProfessionalBoundaryRecords,
  deleteProfessionalBoundaryRecord
} from './utils/storage';
import {
  auth,
  onAuthStateChanged,
  testConnection,
  logOut,
  syncSupervisionToCloud,
  deleteSupervisionFromCloud,
  syncTeacherToCloud,
  deleteTeacherFromCloud,
  syncPrincipalToCloud,
  deletePrincipalFromCloud,
  fetchCloudPrincipals,
  fetchCloudManagerialEvaluations,
  fetchCloudSupervisions,
  fetchCloudTeachers,
  syncPMReportToCloud,
  fetchCloudPMReports,
  deletePMReportFromCloud,
  syncSettingsToCloud,
  fetchCloudSettings,
  fetchCloudManagedAccounts,
  syncMoralFeedbackToCloud,
  deleteMoralFeedbackFromCloud,
  fetchCloudMoralFeedbacks,
  syncSynthesisRecordToCloud,
  deleteSynthesisRecordFromCloud,
  fetchCloudSynthesisRecords,
  syncRppReviewToCloud,
  deleteRppReviewFromCloud,
  fetchCloudRppReviews,
  syncConstructiveAlignmentToCloud,
  deleteConstructiveAlignmentFromCloud,
  fetchCloudConstructiveAlignments,
  syncMasdaArticulationToCloud,
  deleteMasdaArticulationFromCloud,
  fetchCloudMasdaArticulations,
  syncEmpatWajahGuruToCloud,
  deleteEmpatWajahGuruFromCloud,
  fetchCloudEmpatWajahGuru,
  syncProfessionalBoundaryToCloud,
  deleteProfessionalBoundaryFromCloud,
  fetchCloudProfessionalBoundaries,
  UserRoleProfile
} from './services/firebase';

export default function App() {
  // Navigation & View State
  const [currentTab, setCurrentTab] = useState<NavTab>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });

  // Data State from Local Storage
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [principals, setPrincipals] = useState<Principal[]>(() => getPrincipals());
  const [supervisions, setSupervisions] = useState<SupervisionRecord[]>([]);
  const [pmReports, setPmReports] = useState<PMReport[]>([]);
  const [learningEnvRecords, setLearningEnvRecords] = useState<PMLearningEnvRecord[]>(getLearningEnvRecords());
  const [digitalPMRecords, setDigitalPMRecords] = useState<PMDigitalRecord[]>(getDigitalPMRecords());
  const [partnershipPMRecords, setPartnershipPMRecords] = useState<PMLearningPartnershipRecord[]>(getPartnershipPMRecords());
  const [contextualProblems, setContextualProblems] = useState<ContextualProblemRecord[]>(getContextualProblems());
  const [soarRecords, setSoarRecords] = useState<SOARAnalysisRecord[]>(getSOARRecords());
  const [swotRecords, setSwotRecords] = useState<SWOTAnalysisRecord[]>(() => getSWOTRecords());
  const [proContraRecords, setProContraRecords] = useState<AcademicProContraRecord[]>(() => getAcademicProContraRecords());
  const [rpbRecords, setRpbRecords] = useState<RPBRecord[]>(() => getRPBRecords());
  const [quickWinsRecords, setQuickWinsRecords] = useState<QuickWinsRecord[]>(() => getQuickWinsRecords());
  const [maturityRecords, setMaturityRecords] = useState<ManagerialMaturityRecord[]>(() => getPrincipalMaturityRecords());
  const [moralFeedbacks, setMoralFeedbacks] = useState<MoralFeedbackRecord[]>(() => getMoralFeedbackRecords());
  const [synthesisRecords, setSynthesisRecords] = useState<SynthesisContributionRecord[]>(() =>
    getSynthesisContributionRecords()
  );
  const [rppReviews, setRppReviews] = useState<RppReviewRecord[]>(() => getRppReviewRecords());
  const [constructiveAlignments, setConstructiveAlignments] = useState<ConstructiveAlignmentRecord[]>(() =>
    getConstructiveAlignmentRecords()
  );
  const [masdaRecords, setMasdaRecords] = useState<MasdaArticulationRecord[]>(() =>
    getMasdaArticulationRecords()
  );
  const [empatWajahRecords, setEmpatWajahRecords] = useState<EmpatWajahGuruRecord[]>(() =>
    getEmpatWajahGuruRecords()
  );
  const [boundaryRecords, setBoundaryRecords] = useState<ProfessionalBoundaryRecord[]>(() =>
    getProfessionalBoundaryRecords()
  );
  const [selectedSwotPrincipalId, setSelectedSwotPrincipalId] = useState<string | undefined>(undefined);
  const [settings, setSettings] = useState<AppSettings>(getSettings());

  // Active item contexts
  const [selectedSupervisionId, setSelectedSupervisionId] = useState<string | null>(null);
  const [printSupervisionId, setPrintSupervisionId] = useState<string | null>(null);
  const [wizardSupervision, setWizardSupervision] = useState<SupervisionRecord | null>(null);
  const [wizardPreselectedTeacherId, setWizardPreselectedTeacherId] = useState<string | null>(null);
  const [presetManagerialPrincipal, setPresetManagerialPrincipal] = useState<Principal | null>(null);

  // Modals & Feedback
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isManagePrincipalsOpen, setIsManagePrincipalsOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserRoleProfile | null>(() => {
    const saved = localStorage.getItem('inspiro_active_session');
    if (saved) {
      try {
        return JSON.parse(saved) as UserRoleProfile;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return !!localStorage.getItem('inspiro_active_session');
  });
  const [isPublicMoralRoute, setIsPublicMoralRoute] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('pintu') === 'suara-hati';
    }
    return false;
  });
  const [teacherToEdit, setTeacherToEdit] = useState<Teacher | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Load initial data from local storage
  const refreshData = useCallback(() => {
    setTeachers(getTeachers());
    setPrincipals(getPrincipals());
    setSupervisions(getSupervisions());
    setPmReports(getPMReports());
    setLearningEnvRecords(getLearningEnvRecords());
    setDigitalPMRecords(getDigitalPMRecords());
    setPartnershipPMRecords(getPartnershipPMRecords());
    setContextualProblems(getContextualProblems());
    setSoarRecords(getSOARRecords());
    setSwotRecords(getSWOTRecords());
    setProContraRecords(getAcademicProContraRecords());
    setRpbRecords(getRPBRecords());
    setQuickWinsRecords(getQuickWinsRecords());
    setMaturityRecords(getPrincipalMaturityRecords());
    setMoralFeedbacks(getMoralFeedbackRecords());
    setSynthesisRecords(getSynthesisContributionRecords());
    setRppReviews(getRppReviewRecords());
    setConstructiveAlignments(getConstructiveAlignmentRecords());
    setMasdaRecords(getMasdaArticulationRecords());
    setEmpatWajahRecords(getEmpatWajahGuruRecords());
    setBoundaryRecords(getProfessionalBoundaryRecords());
    setSettings(getSettings());
  }, []);

  // Bi-directional Google Cloud Firestore Sync
  const syncAllWithCloud = useCallback(async () => {
    try {
      const isOnline = await testConnection();
      if (!isOnline) return;

      // 1. Sync Settings from Cloud
      const cloudSettings = await fetchCloudSettings();
      if (cloudSettings) {
        if (
          !cloudSettings.supervisorName ||
          cloudSettings.supervisorName.toLowerCase().includes('rustina') ||
          cloudSettings.supervisorName.toLowerCase().includes('suryanto') ||
          cloudSettings.supervisorName.includes('Heriansyah.') ||
          cloudSettings.supervisorName.includes('HERIANSYAH.') ||
          cloudSettings.supervisorName === 'Heriansyah, S.Si., S.Pd., M.Pd' ||
          cloudSettings.supervisorNip?.replace(/\s+/g, '') === '196812311995122017' ||
          cloudSettings.supervisorNip?.includes('19820415')
        ) {
          cloudSettings.supervisorName = 'HERIANSYAH, S.Si., S.Pd., M.Pd';
          cloudSettings.supervisorNip = '19830819 201001 1 002';
          cloudSettings.supervisorRole = 'Pengawas Sekolah Pembina';
          cloudSettings.supervisorRank = 'Penata Tk. I / III.d';
          syncSettingsToCloud(cloudSettings).catch(() => {});
        }
        if (!cloudSettings.supervisorRank) {
          cloudSettings.supervisorRank = 'Penata Tk. I / III.d';
        }
        setSettings(cloudSettings);
        saveSettings(cloudSettings);
      }

      // 2. Sync Managed Accounts (Pengawas & Kepala Sekolah)
      const cloudAccounts = await fetchCloudManagedAccounts();
      if (cloudAccounts && cloudAccounts.length > 0) {
        const localAccounts = getManagedAccounts();
        const map = new Map<string, ManagedAccount>();
        localAccounts.forEach((a) => map.set(a.id, a));
        cloudAccounts.forEach((a) => map.set(a.id, a));
        saveManagedAccounts(Array.from(map.values()));
      }

      // 3. Sync Teachers from Cloud
      const cloudTeachers = await fetchCloudTeachers();
      if (cloudTeachers && cloudTeachers.length > 0) {
        setTeachers((prev) => {
          const map = new Map<string, Teacher>();
          prev.forEach((t) => map.set(t.id, t));
          cloudTeachers.forEach((t) => map.set(t.id, t));
          const merged = Array.from(map.values());
          saveTeachers(merged);
          return merged;
        });
      }

      // 4. Sync Supervisions from Cloud
      const cloudSups = await fetchCloudSupervisions();
      if (cloudSups && cloudSups.length > 0) {
        setSupervisions((prev) => {
          const map = new Map<string, SupervisionRecord>();
          prev.forEach((s) => map.set(s.id, s));
          cloudSups.forEach((s) => map.set(s.id, s));
          const merged = Array.from(map.values());
          saveSupervisions(merged);
          return merged;
        });
      }

      // 5. Sync PM Reports from Cloud
      const cloudPM = await fetchCloudPMReports();
      if (cloudPM && cloudPM.length > 0) {
        setPmReports((prev) => {
          const map = new Map<string, PMReport>();
          prev.forEach((r) => map.set(r.id, r));
          cloudPM.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          savePMReports(merged);
          return merged;
        });
      }

      // 6. Sync Principals from Cloud
      const cloudPrincipals = await fetchCloudPrincipals();
      if (cloudPrincipals && cloudPrincipals.length > 0) {
        setPrincipals((prev) => {
          const map = new Map<string, Principal>();
          prev.forEach((p) => map.set(p.id, p));
          cloudPrincipals.forEach((p) => map.set(p.id, p));
          const merged = Array.from(map.values());
          savePrincipals(merged);
          return merged;
        });
      }

      // 7. Sync Managerial Evaluations from Cloud
      const cloudManagerialEvals = await fetchCloudManagerialEvaluations();
      if (cloudManagerialEvals && cloudManagerialEvals.length > 0) {
        const localEvals = getManagerialEvaluations();
        const map = new Map<string, ManagerialEvaluationRecord>();
        localEvals.forEach((e) => map.set(e.id, e));
        cloudManagerialEvals.forEach((e) => map.set(e.id, e));
        saveManagerialEvaluations(Array.from(map.values()));
      }

      // 8. Sync Moral Feedbacks & 360 Reflections from Cloud
      const cloudMoralFeedbacks = await fetchCloudMoralFeedbacks();
      if (cloudMoralFeedbacks && cloudMoralFeedbacks.length > 0) {
        setMoralFeedbacks((prev) => {
          const map = new Map<string, MoralFeedbackRecord>();
          prev.forEach((m) => map.set(m.id, m));
          cloudMoralFeedbacks.forEach((m) => map.set(m.id, m));
          const merged = Array.from(map.values());
          saveMoralFeedbackRecords(merged);
          return merged;
        });
      }

      // 9. Sync Synthesis, Interpretation & Contribution Dossiers from Cloud
      const cloudSynthesis = await fetchCloudSynthesisRecords();
      if (cloudSynthesis && cloudSynthesis.length > 0) {
        setSynthesisRecords((prev) => {
          const map = new Map<string, SynthesisContributionRecord>();
          prev.forEach((s) => map.set(s.id, s));
          cloudSynthesis.forEach((s) => map.set(s.id, s));
          const merged = Array.from(map.values());
          saveSynthesisContributionRecords(merged);
          return merged;
        });
      }

      // 10. Sync Telaah Modul Ajar / RPP Reviews from Cloud
      const cloudRppReviews = await fetchCloudRppReviews();
      if (cloudRppReviews && cloudRppReviews.length > 0) {
        setRppReviews((prev) => {
          const map = new Map<string, RppReviewRecord>();
          prev.forEach((r) => map.set(r.id, r));
          cloudRppReviews.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          saveRppReviewRecords(merged);
          return merged;
        });
      }

      // 11. Sync Constructive Alignment & Triangulation Records from Cloud
      const cloudConstructiveAlignments = await fetchCloudConstructiveAlignments();
      if (cloudConstructiveAlignments && cloudConstructiveAlignments.length > 0) {
        setConstructiveAlignments((prev) => {
          const map = new Map<string, ConstructiveAlignmentRecord>();
          prev.forEach((r) => map.set(r.id, r));
          cloudConstructiveAlignments.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          saveConstructiveAlignmentRecords(merged);
          return merged;
        });
      }

      // 12. Sync MASDA Articulation Records from Cloud
      const cloudMasda = await fetchCloudMasdaArticulations();
      if (cloudMasda && cloudMasda.length > 0) {
        setMasdaRecords((prev) => {
          const map = new Map<string, MasdaArticulationRecord>();
          prev.forEach((r) => map.set(r.id, r));
          cloudMasda.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          saveMasdaArticulationRecords(merged);
          return merged;
        });
      }

      // 13. Sync Empat Wajah Guru Records from Cloud
      const cloudEmpatWajah = await fetchCloudEmpatWajahGuru();
      if (cloudEmpatWajah && cloudEmpatWajah.length > 0) {
        setEmpatWajahRecords((prev) => {
          const map = new Map<string, EmpatWajahGuruRecord>();
          prev.forEach((r) => map.set(r.id, r));
          cloudEmpatWajah.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          saveEmpatWajahGuruRecords(merged);
          return merged;
        });
      }

      // 14. Sync Professional Boundaries (Kompas Batas Profesional) from Cloud
      const cloudBoundaries = await fetchCloudProfessionalBoundaries();
      if (cloudBoundaries && cloudBoundaries.length > 0) {
        setBoundaryRecords((prev) => {
          const map = new Map<string, ProfessionalBoundaryRecord>();
          prev.forEach((r) => map.set(r.id, r));
          cloudBoundaries.forEach((r) => map.set(r.id, r));
          const merged = Array.from(map.values());
          saveProfessionalBoundaryRecords(merged);
          return merged;
        });
      }
    } catch (err) {
      console.warn('Initial cloud sync:', err);
    }
  }, []);

  useEffect(() => {
    refreshData();
    syncAllWithCloud();

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const profile: UserRoleProfile = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          name: fbUser.displayName || (fbUser.email?.includes('heriansyah') ? 'HERIANSYAH, S.Si., S.Pd., M.Pd' : 'Kepala Sekolah Binaan'),
          role: fbUser.email?.includes('heriansyah') ? 'pengawas' : 'kepala_sekolah',
          schoolName: 'SMP Negeri 1 Merdeka Nusantara',
          createdAt: new Date().toISOString()
        };
        setCurrentUser(profile);
      }
    });

    return () => unsub();
  }, [refreshData, syncAllWithCloud]);

  // Toast Helper
  const showToast = useCallback(
    (title: string, description?: string, type: 'success' | 'warning' | 'error' | 'info' = 'success') => {
      const newToast: ToastMessage = {
        id: `toast-${Date.now()}-${Math.random()}`,
        type,
        title,
        description
      };
      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Handlers: Supervision Wizard Navigation
  const handleStartNewSupervision = (teacherId?: string) => {
    setWizardSupervision(null);
    setWizardPreselectedTeacherId(teacherId || null);
    setCurrentTab('supervision');
    setPrintSupervisionId(null);
  };

  const handleEditSupervision = (id: string) => {
    const record = getSupervisionById(id);
    if (record) {
      setWizardSupervision(record);
      setWizardPreselectedTeacherId(record.teacherId);
      setCurrentTab('supervision');
      setPrintSupervisionId(null);
    }
  };

  const handleSaveDraft = (record: SupervisionRecord) => {
    saveSupervisionRecord(record);
    syncSupervisionToCloud(record).catch((err) => console.warn('Cloud sync draft:', err));
    refreshData();
    showToast('Draf Tersimpan', `Supervisi ${record.identity.namaGuru} berhasil disimpan dan disinkronkan ke Cloud.`, 'info');
  };

  const handleCompleteSupervision = (record: SupervisionRecord) => {
    saveSupervisionRecord(record);
    syncSupervisionToCloud(record).catch((err) => console.warn('Cloud sync complete:', err));
    refreshData();
    setSelectedSupervisionId(record.id);
    setCurrentTab('results');
    setPrintSupervisionId(null);
    showToast(
      'Supervisi Selesai!',
      `Nilai Akhir: ${record.finalScore} (${record.category}). Dokumen siap dicetak dan tersimpan di Cloud.`,
      'success'
    );
  };

  const handleCancelWizard = () => {
    setCurrentTab('dashboard');
  };

  // Handlers: View Results & Print
  const handleViewResult = (id: string) => {
    setSelectedSupervisionId(id);
    setCurrentTab('results');
    setPrintSupervisionId(null);
  };

  const handlePrintReport = (id: string) => {
    setPrintSupervisionId(id);
  };

  const handleClosePrint = () => {
    setPrintSupervisionId(null);
  };

  // Handlers: Delete Supervision
  const handleDeleteSupervision = (item: SupervisionRecord) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Laporan Supervisi?',
      message: `Apakah Anda yakin ingin menghapus laporan supervisi untuk ${item.identity.namaGuru} (${item.identity.hariTanggal})? Tindakan ini tidak dapat dibatalkan.`,
      onConfirm: () => {
        deleteSupervisionRecord(item.id);
        deleteSupervisionFromCloud(item.id).catch((err) => console.warn('Cloud delete supervision:', err));
        refreshData();
        setConfirmModal(null);
        showToast('Laporan Dihapus', 'Data supervisi berhasil dihapus dari sistem dan Cloud.', 'info');
      }
    });
  };

  // Handlers: Teachers CRUD
  const handleAddTeacher = () => {
    setTeacherToEdit(null);
    setIsTeacherModalOpen(true);
  };

  const handleEditTeacher = (teacher: Teacher) => {
    setTeacherToEdit(teacher);
    setIsTeacherModalOpen(true);
  };

  const handleSaveTeacher = (teacherData: Omit<Teacher, 'id' | 'createdAt'>) => {
    if (teacherToEdit) {
      updateTeacher(teacherToEdit.id, teacherData);
      const updatedTeacher = { ...teacherData, id: teacherToEdit.id, createdAt: teacherToEdit.createdAt };
      syncTeacherToCloud(updatedTeacher).catch(console.warn);
      showToast('Data Guru Diperbarui', `Identitas ${teacherData.nama} berhasil disimpan dan disinkronkan ke Cloud.`, 'success');
    } else {
      const created = addTeacher(teacherData);
      syncTeacherToCloud(created).catch(console.warn);
      showToast('Guru Ditambahkan', `${teacherData.nama} berhasil didaftarkan dan tersimpan di Cloud.`, 'success');
    }
    refreshData();
    setIsTeacherModalOpen(false);
    setTeacherToEdit(null);
  };

  const handleLogout = async () => {
    try {
      await logOut();
    } catch (e) {
      console.warn('Logout error:', e);
    }
    localStorage.removeItem('inspiro_active_session');
    setCurrentUser(null);
    setIsAuthenticated(false);
    showToast('Berhasil Keluar', 'Anda telah keluar dari aplikasi INSPIRO dan kembali ke halaman login.', 'info');
  };

  const handleDeleteTeacher = (teacher: Teacher) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Data Guru?',
      message: `Hapus data ${teacher.nama} (${teacher.mapel})? Riwayat supervisi yang telah selesai akan tetap tersimpan di arsip.`,
      onConfirm: () => {
        deleteTeacher(teacher.id);
        deleteTeacherFromCloud(teacher.id).catch(console.warn);
        refreshData();
        setConfirmModal(null);
        showToast('Guru Dihapus', `Data ${teacher.nama} berhasil dihapus dari sistem dan Cloud.`, 'info');
      }
    });
  };

  // Handlers: Principals CRUD (Supervisi Manajerial)
  const handleAddPrincipal = (pData: Omit<Principal, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newPrincipal = addPrincipal(pData);
    setPrincipals(getPrincipals());
    syncPrincipalToCloud(newPrincipal).catch((e) => console.warn('Cloud principal save failed', e));
    showToast('Kepala Sekolah Ditambahkan', `Data ${pData.nama} berhasil didaftarkan dan tersimpan.`, 'success');
  };

  const handleEditPrincipal = (id: string, updates: Partial<Principal>) => {
    updatePrincipal(id, updates);
    setPrincipals(getPrincipals());
    const updated = getPrincipals().find((p) => p.id === id);
    if (updated) {
      syncPrincipalToCloud(updated).catch((e) => console.warn('Cloud principal update failed', e));
    }
    showToast('Data Diperbarui', 'Data Kepala Sekolah berhasil disimpan ke sistem dan Cloud.', 'success');
  };

  const handleDeletePrincipal = (id: string) => {
    const p = principals.find((item) => item.id === id);
    if (!p) return;
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Data Kepala Sekolah?',
      message: `Apakah Anda yakin ingin menghapus data Kepala Sekolah ${p.nama} (${p.satuanPendidikan})? Tindakan ini tidak dapat dibatalkan.`,
      onConfirm: () => {
        deletePrincipal(id);
        deletePrincipalFromCloud(id).catch((e) => console.warn('Cloud principal delete failed', e));
        setPrincipals(getPrincipals());
        setConfirmModal(null);
        showToast('Data Dihapus', `Data ${p.nama} berhasil dihapus dari sistem.`, 'info');
      }
    });
  };

  const handleScheduleManagerialSupervision = (principal: Principal) => {
    setPresetManagerialPrincipal(principal);
    setCurrentTab('calendar');
    showToast('Jadwal Supervisi Manajerial', `Membuka kalender untuk ${principal.nama} (${principal.satuanPendidikan})`, 'info');
  };

  // Handlers: Settings & Reset
  const handleSaveSettings = (newSettings: AppSettings) => {
    saveSettings(newSettings);
    syncSettingsToCloud(newSettings).catch((err) => console.warn('Cloud sync settings:', err));
    refreshData();
    showToast('Pengaturan Disimpan', 'Identitas sekolah dan profil pengawas berhasil disimpan dan disinkronkan ke Cloud.', 'success');
  };

  const handleResetDemoData = () => {
    setConfirmModal({
      isOpen: true,
      title: 'Reset ke Data Contoh Demo?',
      message: 'Perhatian: Seluruh data guru dan supervisi saat ini akan diganti dengan data contoh Kurikulum Merdeka INSPIRO.',
      onConfirm: () => {
        resetToDemoData();
        refreshData();
        setConfirmModal(null);
        showToast('Data Direset', 'Database berhasil dikembalikan ke contoh awal Kurikulum Merdeka.', 'success');
      }
    });
  };

  // Handlers: PM Reports (Praktik Pedagogis)
  const handleSavePMReport = (report: PMReport) => {
    savePMReport(report);
    syncPMReportToCloud(report).catch((err) => console.warn('Cloud sync PM report:', err));
    refreshData();
  };

  const handleDeletePMReport = (id: string) => {
    deletePMReport(id);
    deletePMReportFromCloud(id).catch((err) => console.warn('Cloud delete PM report:', err));
    refreshData();
  };

  // Handlers: PM Learning Environment (Iklim Psikologis & Efisiensi Waktu)
  const handleSaveLearningEnvRecord = (record: PMLearningEnvRecord) => {
    saveLearningEnvRecord(record);
    refreshData();
  };

  const handleDeleteLearningEnvRecord = (id: string) => {
    deleteLearningEnvRecord(id);
    refreshData();
  };

  // Handlers: PM Digital Utilization (SAMR & AI Literacy)
  const handleSaveDigitalPMRecord = (record: PMDigitalRecord) => {
    saveDigitalPMRecord(record);
    refreshData();
  };

  const handleDeleteDigitalPMRecord = (id: string) => {
    deleteDigitalPMRecord(id);
    refreshData();
  };

  // Handlers: Contextual Baseline Problems & Root-Cause Diagnosis
  const handleSaveContextualProblem = (record: ContextualProblemRecord) => {
    saveContextualProblem(record);
    refreshData();
    showToast('Data Awal & Akar Masalah Disimpan', `Rekam masalah "${record.problemTitle}" berhasil diperbarui`, 'success');
  };

  const handleDeleteContextualProblem = (id: string) => {
    deleteContextualProblem(id);
    refreshData();
    showToast('Data Dihapus', 'Rekam data awal & akar masalah kontekstual telah dihapus', 'info');
  };

  // Handlers: PM Learning Partnerships (Murid-Guru, Antarmurid, Orang Tua, Komunitas)
  const handleSavePartnershipPMRecord = (record: PMLearningPartnershipRecord) => {
    savePartnershipPMRecord(record);
    refreshData();
    showToast('Evaluasi Kemitraan Disimpan', `Rekam kemitraan pembelajaran ${record.teacherName} berhasil disimpan`, 'success');
  };

  const handleDeletePartnershipPMRecord = (id: string) => {
    deletePartnershipPMRecord(id);
    refreshData();
    showToast('Data Dihapus', 'Rekam evaluasi kemitraan pembelajaran telah dihapus', 'info');
  };

  // Handlers: SOAR Strategic Analysis (4 Pilar PM)
  const handleSaveSOARRecord = (record: SOARAnalysisRecord) => {
    saveSOARRecord(record);
    refreshData();
    showToast('Analisis SOAR Disimpan', `Analisis SOAR untuk ${record.schoolName} berhasil disimpan.`, 'success');
  };

  const handleDeleteSOARRecord = (id: string) => {
    deleteSOARRecord(id);
    refreshData();
    showToast('Analisis SOAR Dihapus', 'Dokumen analisis SOAR telah dihapus dari sistem.', 'info');
  };

  // Handlers: SWOT-TOWS Strategic Analysis for Principals
  const handleSaveSWOTRecord = (record: SWOTAnalysisRecord) => {
    saveSWOTRecord(record);
    refreshData();
    showToast('Analisis SWOT-TOWS Disimpan', `Analisis SWOT-TOWS untuk ${record.schoolName} (${record.headmasterName}) berhasil disimpan.`, 'success');
  };

  const handleDeleteSWOTRecord = (id: string) => {
    deleteSWOTRecord(id);
    refreshData();
    showToast('Analisis SWOT-TOWS Dihapus', 'Dokumen analisis SWOT-TOWS manajerial telah dihapus dari sistem.', 'info');
  };

  const handleNavigateToSWOT = (principalId?: string) => {
    setSelectedSwotPrincipalId(principalId);
    setCurrentTab('swot-tows');
  };

  // Handlers: Academic Pro-Contra Matrix (Dialektika Inovasi Supervisi)
  const handleSaveProContraRecord = (record: AcademicProContraRecord) => {
    saveAcademicProContraRecord(record);
    refreshData();
    showToast('Matriks Pro-Kontra Disimpan', `Matriks dialektika supervisi untuk ${record.schoolName} (${record.title}) berhasil disimpan.`, 'success');
  };

  const handleDeleteProContraRecord = (id: string) => {
    deleteAcademicProContraRecord(id);
    refreshData();
    showToast('Matriks Pro-Kontra Dihapus', 'Dokumen matriks analisis pro-kontra telah dihapus dari sistem.', 'info');
  };

  // Handlers: Rencana Pendampingan Berdiferensiasi (RPB - Perdirjen GTK 4831/2023)
  const handleSaveRPBRecord = (record: RPBRecord) => {
    saveRPBRecord(record);
    refreshData();
    showToast('RPB Disimpan', `Rencana Pendampingan Berdiferensiasi untuk ${record.schoolName} (${record.strategy}) berhasil disimpan.`, 'success');
  };

  const handleDeleteRPBRecord = (id: string) => {
    deleteRPBRecord(id);
    refreshData();
    showToast('RPB Dihapus', 'Dokumen Rencana Pendampingan Berdiferensiasi telah dihapus dari sistem.', 'info');
  };

  // Handlers: Peta Langkah Nyata 30-60-90 Hari (Quick Wins Impact Tracker)
  const handleSaveQuickWinsRecord = (record: QuickWinsRecord) => {
    saveQuickWinsRecord(record);
    refreshData();
    showToast(
      'Peta Langkah Disimpan',
      `Peta Langkah Nyata 30-60-90 Hari untuk ${record.schoolName} (${record.targetPillar}) berhasil disimpan.`,
      'success'
    );
  };

  const handleDeleteQuickWinsRecord = (id: string) => {
    deleteQuickWinsRecord(id);
    refreshData();
    showToast(
      'Peta Langkah Dihapus',
      'Dokumen Peta Langkah Nyata 30-60-90 Hari telah dihapus dari sistem.',
      'info'
    );
  };

  // Handlers: Posisi Mana Saya Sekarang (Diagnosis Kedewasaan Manajerial Kepala Sekolah)
  const handleSaveMaturityRecord = (record: ManagerialMaturityRecord) => {
    savePrincipalMaturityRecord(record);
    refreshData();
    showToast(
      'Diagnosis Disimpan',
      `Hasil diagnosis kedewasaan manajerial ${record.schoolName} (${record.overallLevelLabel}) berhasil disimpan.`,
      'success'
    );
  };

  const handleDeleteMaturityRecord = (id: string) => {
    deletePrincipalMaturityRecord(id);
    refreshData();
    showToast(
      'Diagnosis Dihapus',
      'Data diagnosis kedewasaan manajerial telah dihapus dari sistem.',
      'info'
    );
  };

  // Handlers: Refleksi 360° & Pesan Moral Pengawas (2 Pintu Mandiri + 1 Catatan Lapangan)
  const handleSaveMoralFeedback = async (record: MoralFeedbackRecord) => {
    saveMoralFeedbackRecord(record);
    refreshData();
    await syncMoralFeedbackToCloud(record).catch((err) =>
      console.warn('Cloud sync moral feedback:', err)
    );
  };

  const handleDeleteMoralFeedback = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Pesan Moral?',
      message: 'Apakah Anda yakin ingin menghapus catatan suara hati / pesan moral ini dari arsip?',
      onConfirm: () => {
        deleteMoralFeedbackRecord(id);
        deleteMoralFeedbackFromCloud(id).catch((err) =>
          console.warn('Cloud delete moral feedback:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Catatan Dihapus', 'Pesan moral berhasil dihapus dari sistem dan Cloud.', 'info');
      }
    });
  };

  // Handlers: Interpretasi Temuan, Kontribusi & Sintesis Terpadu
  const handleSaveSynthesisRecord = async (record: SynthesisContributionRecord) => {
    saveSynthesisContributionRecord(record);
    refreshData();
    await syncSynthesisRecordToCloud(record).catch((err) =>
      console.warn('Cloud sync synthesis record:', err)
    );
  };

  const handleDeleteSynthesisRecord = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Dossier Sintesis?',
      message: 'Apakah Anda yakin ingin menghapus dossier Interpretasi Temuan, Kontribusi & Sintesis ini?',
      onConfirm: () => {
        deleteSynthesisContributionRecord(id);
        deleteSynthesisRecordFromCloud(id).catch((err) =>
          console.warn('Cloud delete synthesis record:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Dossier Dihapus', 'Dossier sintesis berhasil dihapus dari sistem dan Cloud.', 'info');
      }
    });
  };

  // Handlers: Telaah Modul Ajar / RPP Kurikulum Merdeka
  const handleSaveRppReview = async (record: RppReviewRecord) => {
    saveRppReviewRecord(record);
    refreshData();
    await syncRppReviewToCloud(record).catch((err) =>
      console.warn('Cloud sync rpp review:', err)
    );
  };

  const handleDeleteRppReview = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Instrumen Telaah?',
      message: 'Apakah Anda yakin ingin menghapus dokumen Telaah Modul Ajar / RPP ini dari arsip dan Cloud?',
      onConfirm: () => {
        deleteRppReviewRecord(id);
        deleteRppReviewFromCloud(id).catch((err) =>
          console.warn('Cloud delete rpp review:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Dokumen Dihapus', 'Instrumen telaah Modul Ajar berhasil dihapus.', 'info');
      }
    });
  };

  // Handlers: Triangulasi Data & Constructive Alignment (5 Lampiran)
  const handleSaveConstructiveAlignment = async (record: ConstructiveAlignmentRecord) => {
    saveConstructiveAlignmentRecord(record);
    refreshData();
    await syncConstructiveAlignmentToCloud(record).catch((err) =>
      console.warn('Cloud sync constructive alignment:', err)
    );
  };

  const handleDeleteConstructiveAlignment = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Instrumen Triangulasi?',
      message: 'Apakah Anda yakin ingin menghapus dokumen Triangulasi Data & Constructive Alignment ini dari arsip dan Cloud?',
      onConfirm: () => {
        deleteConstructiveAlignmentRecord(id);
        deleteConstructiveAlignmentFromCloud(id).catch((err) =>
          console.warn('Cloud delete constructive alignment:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Dokumen Dihapus', 'Instrumen Triangulasi CP-TP-ATP berhasil dihapus.', 'info');
      }
    });
  };

  // Handlers: MASDA (Rumus Master Artikulasi Pengawas Sekolah)
  const handleSaveMasdaRecord = async (record: MasdaArticulationRecord) => {
    saveMasdaArticulationRecord(record);
    refreshData();
    await syncMasdaArticulationToCloud(record).catch((err) =>
      console.warn('Cloud sync MASDA articulation:', err)
    );
  };

  const handleDeleteMasdaRecord = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Naskah MASDA?',
      message: 'Apakah Anda yakin ingin menghapus naskah Artikulasi MASDA ini dari arsip dan Cloud?',
      onConfirm: () => {
        deleteMasdaArticulationRecord(id);
        deleteMasdaArticulationFromCloud(id).catch((err) =>
          console.warn('Cloud delete MASDA articulation:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Naskah Dihapus', 'Naskah Artikulasi MASDA berhasil dihapus.', 'info');
      }
    });
  };

  // Handlers: Empat Wajah Guru
  const handleSaveEmpatWajahGuru = async (record: EmpatWajahGuruRecord) => {
    saveEmpatWajahGuruRecord(record);
    refreshData();
    await syncEmpatWajahGuruToCloud(record).catch((err) =>
      console.warn('Cloud sync Empat Wajah Guru:', err)
    );
  };

  const handleDeleteEmpatWajahGuru = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Pemetaan Empat Wajah Guru?',
      message: 'Apakah Anda yakin ingin menghapus catatan pemetaan reflektif ini dari arsip dan Cloud?',
      onConfirm: () => {
        deleteEmpatWajahGuruRecord(id);
        deleteEmpatWajahGuruFromCloud(id).catch((err) =>
          console.warn('Cloud delete Empat Wajah Guru:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Pemetaan Dihapus', 'Catatan Empat Wajah Guru berhasil dihapus.', 'info');
      }
    });
  };

  // Handlers: Kompas Batas Profesional (Warmth with Boundaries)
  const handleSaveProfessionalBoundary = async (record: ProfessionalBoundaryRecord) => {
    saveProfessionalBoundaryRecord(record);
    refreshData();
    await syncProfessionalBoundaryToCloud(record).catch((err) =>
      console.warn('Cloud sync professional boundary:', err)
    );
  };

  const handleDeleteProfessionalBoundary = (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Refleksi Batas Profesional?',
      message: 'Apakah Anda yakin ingin menghapus catatan Kompas Batas Profesional ini dari arsip dan Cloud?',
      onConfirm: () => {
        deleteProfessionalBoundaryRecord(id);
        deleteProfessionalBoundaryFromCloud(id).catch((err) =>
          console.warn('Cloud delete professional boundary:', err)
        );
        refreshData();
        setConfirmModal(null);
        showToast('Catatan Dihapus', 'Refleksi Kompas Batas Profesional berhasil dihapus.', 'info');
      }
    });
  };

  // Active Record for detail view
  const activeRecord =
    supervisions.find((s) => s.id === selectedSupervisionId) || supervisions[0];

  // Active Record for print view
  const printRecord =
    printSupervisionId ? supervisions.find((s) => s.id === printSupervisionId) : null;

  // PUBLIC DOOR 1 (?pintu=suara-hati): Dedicated no-login page even if device had a prior session
  if (isPublicMoralRoute) {
    return (
      <div className="min-h-screen bg-slate-900">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <PublicMoralFeedbackModal
          isOpen={true}
          inlinePage={true}
          onClose={() => {}}
          mode="public_guru"
          principals={principals}
          settings={settings}
          onNavigateToLogin={() => {
            if (typeof window !== 'undefined') {
              const url = new URL(window.location.href);
              url.searchParams.delete('pintu');
              window.history.replaceState({}, '', url.toString());
            }
            setIsPublicMoralRoute(false);
          }}
          onSubmit={async (record) => {
            await handleSaveMoralFeedback(record);
            showToast(
              'Suara Hati Terkirim',
              'Terima kasih. Pesan moral Anda telah disimpan aman untuk Pengawas Pembina.',
              'success'
            );
          }}
        />
      </div>
    );
  }

  // INITIAL SCREEN: If not authenticated, render LoginView as the initial screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <LoginView
          principals={principals}
          settings={settings}
          onSubmitPublicFeedback={handleSaveMoralFeedback}
          onLoginSuccess={(profile) => {
            setCurrentUser(profile);
            setIsAuthenticated(true);
            if (profile.name) {
              setSettings((prev) => ({
                ...prev,
                supervisorName: profile.name,
                supervisorRole: profile.role === 'pengawas' ? 'Pengawas Sekolah' : 'Kepala Sekolah',
                schoolName: profile.schoolName || prev.schoolName
              }));
            }
          }}
          showToast={showToast}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Toast notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Confirmation Dialog */}
      {confirmModal && (
        <ConfirmModal
          isOpen={confirmModal.isOpen}
          title={confirmModal.title}
          message={confirmModal.message}
          onConfirm={confirmModal.onConfirm}
          onCancel={() => setConfirmModal(null)}
        />
      )}

      {/* Teacher Form Modal */}
      <TeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        onSave={handleSaveTeacher}
        initialData={teacherToEdit}
        defaultSchoolName={settings.schoolName}
      />

      {/* Supervisor Profile Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        settings={settings}
        currentUser={currentUser}
        onSave={(updated) => {
          handleSaveSettings(updated);
          showToast('Profil Diperbarui', `Identitas supervisor diubah menjadi ${updated.supervisorName}`, 'success');
        }}
      />

      {/* Cloud Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentUser={currentUser}
        onSuccess={(profile) => {
          setCurrentUser(profile);
          if (profile.name) {
            setSettings((prev) => ({
              ...prev,
              supervisorName: profile.name,
              supervisorRole: profile.role === 'pengawas' ? 'Pengawas Sekolah' : 'Kepala Sekolah',
              schoolName: profile.schoolName || prev.schoolName
            }));
          }
        }}
        showToast={showToast}
      />

      {/* Manage Principals Modal (For Pengawas) */}
      <ManagePrincipalsModal
        isOpen={isManagePrincipalsOpen}
        onClose={() => setIsManagePrincipalsOpen(false)}
        showToast={showToast}
      />

      {/* Left Sidebar (Desktop collapsible, Mobile drawer) */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setPrintSupervisionId(null);
        }}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        teacherCount={teachers.length}
        principalCount={principals.length}
        supervisionCount={supervisions.length}
        pmReportCount={pmReports.length}
        supervisions={supervisions}
        pmReports={pmReports}
        isSupervisor={currentUser?.role === 'pengawas'}
        onOpenManagePrincipals={() => setIsManagePrincipalsOpen(true)}
      />

      {/* Main Workspace */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out ${
          isSidebarOpen ? 'lg:pl-64' : 'lg:pl-0'
        }`}
      >
        {/* Top Navbar */}
        <Navbar
          currentTab={currentTab}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          onOpenMobileSidebar={() => setIsSidebarOpen(true)}
          onStartNewSupervision={() => handleStartNewSupervision()}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
          onOpenAuthModal={() => setIsAuthModalOpen(true)}
          onOpenManagePrincipals={() => setIsManagePrincipalsOpen(true)}
          onLogout={handleLogout}
          currentUser={currentUser}
          settings={settings}
        />

        {/* Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {/* Official Document Print Mode */}
          {printRecord ? (
            <OfficialReportPrint
              supervision={printRecord}
              allSupervisions={supervisions}
              settings={settings}
              onBack={handleClosePrint}
              onUpdateSettings={handleSaveSettings}
            />
          ) : (
            <>
              {/* Tab 1: Dashboard */}
              {currentTab === 'dashboard' && (
                <Dashboard
                  teachers={teachers}
                  supervisions={supervisions}
                  principalsCount={principals.length}
                  onStartSupervision={handleStartNewSupervision}
                  onViewResult={handleViewResult}
                  onPrintReport={handlePrintReport}
                  onNavigateToTeachers={() => setCurrentTab('teachers')}
                  onNavigateToPrincipals={() => setCurrentTab('principals')}
                  onNavigateToReports={() => setCurrentTab('reports')}
                  onNavigateToContextualProblems={() => setCurrentTab('contextual-problems')}
                  onNavigateToPM={() => setCurrentTab('pm-reports')}
                  onNavigateToQualityMap={() => setCurrentTab('quality-map')}
                  onNavigateToGrowthTracker={() => setCurrentTab('growth-tracker')}
                  onNavigateToCalendar={() => setCurrentTab('calendar')}
                  onNavigateToCoaching={() => setCurrentTab('coaching')}
                  onNavigateToQuadrant={() => setCurrentTab('teacher-quadrant')}
                  onNavigateToSOAR={() => setCurrentTab('soar-analysis')}
                  onOpenManagePrincipals={() => setIsManagePrincipalsOpen(true)}
                  isSupervisor={currentUser?.role === 'pengawas'}
                />
              )}

              {/* Tab: Kalender Supervisi & Agenda Kunjungan Sekolah */}
              {currentTab === 'calendar' && (
                <SupervisionCalendarView
                  teachers={teachers}
                  principals={principals}
                  supervisions={supervisions}
                  settings={settings}
                  presetManagerialPrincipal={presetManagerialPrincipal}
                  onClearPresetPrincipal={() => setPresetManagerialPrincipal(null)}
                  onStartSupervision={(teacherId) => handleStartNewSupervision(teacherId)}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab: Data Kepala Sekolah (Supervisi Manajerial) */}
              {currentTab === 'principals' && (
                <PrincipalList
                  principals={principals}
                  settings={settings}
                  onAddPrincipal={handleAddPrincipal}
                  onEditPrincipal={handleEditPrincipal}
                  onDeletePrincipal={handleDeletePrincipal}
                  onScheduleManagerialSupervision={handleScheduleManagerialSupervision}
                  onNavigateToCalendar={() => setCurrentTab('calendar')}
                  onNavigateToSWOT={handleNavigateToSWOT}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab: Posisi Mana Saya Sekarang? (Diagnosis Kedewasaan Manajerial KS) */}
              {currentTab === 'principal-maturity' && (
                <PrincipalMaturityView
                  records={maturityRecords}
                  principals={principals}
                  settings={settings}
                  onSaveRecord={handleSaveMaturityRecord}
                  onDeleteRecord={handleDeleteMaturityRecord}
                  showToast={(msg, type) => showToast('Posisi Manajerial', msg, type)}
                />
              )}

              {/* Tab: Rencana Pendampingan Berdiferensiasi (RPB - Perdirjen GTK 4831/2023) */}
              {currentTab === 'rpb' && (
                <RPBView
                  records={rpbRecords}
                  principals={principals}
                  settings={settings}
                  onSaveRecord={handleSaveRPBRecord}
                  onDeleteRecord={handleDeleteRPBRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab: Peta Langkah Nyata (30-60-90 Hari - Quick Wins) */}
              {currentTab === 'quick-wins' && (
                <QuickWinsView
                  records={quickWinsRecords}
                  principals={principals}
                  settings={settings}
                  onSaveRecord={handleSaveQuickWinsRecord}
                  onDeleteRecord={handleDeleteQuickWinsRecord}
                  showToast={(msg, type) => showToast('Peta Langkah Nyata', msg, type)}
                />
              )}

              {/* Tab 2: Data Guru */}
              {currentTab === 'teachers' && (
                <TeacherList
                  teachers={teachers}
                  supervisions={supervisions}
                  onAddTeacher={handleAddTeacher}
                  onEditTeacher={handleEditTeacher}
                  onDeleteTeacher={handleDeleteTeacher}
                  onStartSupervision={handleStartNewSupervision}
                  onViewTeacherSupervisions={(id) => {
                    const sup = supervisions.find((s) => s.teacherId === id);
                    if (sup) handleViewResult(sup.id);
                  }}
                />
              )}

              {/* Tab: Data Awal & Akar Masalah Kontekstual */}
              {currentTab === 'contextual-problems' && (
                <ContextualProblemView
                  records={contextualProblems}
                  teachers={teachers}
                  settings={settings}
                  currentUser={currentUser}
                  onSaveRecord={handleSaveContextualProblem}
                  onDeleteRecord={handleDeleteContextualProblem}
                  onStartSupervision={(teacherId) => handleStartNewSupervision(teacherId)}
                  onNavigateToCoaching={(teacherId) => setCurrentTab('coaching')}
                  onNavigateToLearningEnv={() => setCurrentTab('pm-learning-env')}
                  onNavigateToDigitalPM={() => setCurrentTab('pm-digital')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Telaah Modul Ajar / RPP Kurikulum Merdeka */}
              {currentTab === 'rpp-review' && (
                <RppReviewView
                  records={rppReviews}
                  teachers={teachers}
                  principals={principals}
                  settings={settings}
                  onSaveRecord={handleSaveRppReview}
                  onDeleteRecord={handleDeleteRppReview}
                  showToast={showToast}
                />
              )}

              {/* Tab: Triangulasi Data & Constructive Alignment (5 Lampiran) */}
              {currentTab === 'constructive-alignment' && (
                <ConstructiveAlignmentView
                  records={constructiveAlignments}
                  teachers={teachers}
                  settings={settings}
                  onSaveRecord={handleSaveConstructiveAlignment}
                  onDeleteRecord={handleDeleteConstructiveAlignment}
                  showToast={showToast}
                />
              )}

              {/* Tab 3: Supervisi Akademik (Wizard 5 Step) */}
              {currentTab === 'supervision' && (
                <WizardContainer
                  key={wizardSupervision ? wizardSupervision.id : `new-${wizardPreselectedTeacherId || 'blank'}`}
                  initialSupervision={wizardSupervision}
                  selectedTeacherId={wizardPreselectedTeacherId}
                  teachers={teachers}
                  settings={settings}
                  onSaveDraft={handleSaveDraft}
                  onCompleteSupervision={handleCompleteSupervision}
                  onCancel={handleCancelWizard}
                />
              )}

              {/* Tab: Jurnal Coaching Dialogis Alur TIRTA */}
              {currentTab === 'coaching' && (
                <TirtaCoachingView
                  teachers={teachers}
                  supervisions={supervisions}
                  settings={settings}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab: Artikulasi MASDA (Rumus Master Artikulasi Pengawas Sekolah) */}
              {currentTab === 'masda-articulation' && (
                <MasdaArticulationView
                  records={masdaRecords}
                  teachers={teachers}
                  principals={principals}
                  supervisions={supervisions}
                  settings={settings}
                  onSaveRecord={handleSaveMasdaRecord}
                  onDeleteRecord={handleDeleteMasdaRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab: Matriks 4 Kuadran Guru (Supervisi Perkembangan Carl Glickman) */}
              {currentTab === 'teacher-quadrant' && (
                <TeacherQuadrantView
                  teachers={teachers}
                  supervisions={supervisions}
                  coachingRecords={getCoachingRecords()}
                  settings={settings}
                  onStartSupervision={(teacherId) => handleStartNewSupervision(teacherId)}
                  onNavigateToCoaching={() => setCurrentTab('coaching')}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab: Empat Wajah Guru (Pemetaan Kecenderungan Profesional & Pendampingan Reflektif) */}
              {currentTab === 'empat-wajah-guru' && (
                <EmpatWajahGuruView
                  records={empatWajahRecords}
                  teachers={teachers}
                  supervisions={supervisions}
                  settings={settings}
                  onSaveRecord={handleSaveEmpatWajahGuru}
                  onDeleteRecord={handleDeleteEmpatWajahGuru}
                  onNavigateToCoaching={() => setCurrentTab('coaching')}
                  onNavigateToMasda={() => setCurrentTab('masda-articulation')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Matriks Analisis Pro-Kontra Supervisi Akademik (Dialektika Inovasi) */}
              {currentTab === 'academic-pro-contra' && (
                <AcademicProContraView
                  records={proContraRecords}
                  principals={principals}
                  teachers={teachers}
                  settings={settings}
                  onSaveRecord={handleSaveProContraRecord}
                  onDeleteRecord={handleDeleteProContraRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab 4: Hasil Supervisi */}
              {currentTab === 'results' && (
                activeRecord ? (
                  <SupervisionDetail
                    supervision={activeRecord}
                    allSupervisions={supervisions}
                    settings={settings}
                    onBack={() => setCurrentTab('reports')}
                    onEdit={() => handleEditSupervision(activeRecord.id)}
                    onPrint={() => handlePrintReport(activeRecord.id)}
                  />
                ) : (
                  <div className="bg-white p-12 text-center rounded-xl border border-slate-200">
                    <p className="text-sm font-semibold text-slate-700">Belum ada hasil supervisi yang dipilih</p>
                    <button
                      onClick={() => handleStartNewSupervision()}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold"
                    >
                      Mulai Supervisi Baru
                    </button>
                  </div>
                )
              )}

              {/* Tab 5: Laporan Supervisi */}
              {currentTab === 'reports' && (
                <ReportList
                  supervisions={supervisions}
                  settings={settings}
                  onViewDetail={handleViewResult}
                  onEditSupervision={handleEditSupervision}
                  onPrintReport={handlePrintReport}
                  onDeleteSupervision={handleDeleteSupervision}
                  onStartNewSupervision={() => handleStartNewSupervision()}
                />
              )}

              {/* Tab 6: Laporan Pengelolaan PM di Sekolah (Praktik Pedagogis) */}
              {currentTab === 'pm-reports' && (
                <PMManagementView
                  pmReports={pmReports}
                  supervisions={supervisions}
                  settings={settings}
                  currentUser={currentUser}
                  onSavePMReport={handleSavePMReport}
                  onDeletePMReport={handleDeletePMReport}
                  onNavigateToLearningEnv={() => setCurrentTab('pm-learning-env')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Program Pengelolaan PM - Elemen Lingkungan Pembelajaran (Iklim Psikologis & Efisiensi Waktu) */}
              {currentTab === 'pm-learning-env' && (
                <PMLearningEnvView
                  records={learningEnvRecords}
                  teachers={teachers}
                  principals={principals}
                  settings={settings}
                  currentUser={currentUser}
                  onSaveRecord={handleSaveLearningEnvRecord}
                  onDeleteRecord={handleDeleteLearningEnvRecord}
                  onNavigateToPedagogicalPM={() => setCurrentTab('pm-reports')}
                  onNavigateToDigitalPM={() => setCurrentTab('pm-digital')}
                  onNavigateToPartnershipPM={() => setCurrentTab('pm-partnership')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Program Pengelolaan PM - Elemen Pemanfaatan Digital (SAMR & AI Literacy) */}
              {currentTab === 'pm-digital' && (
                <PMDigitalView
                  records={digitalPMRecords}
                  teachers={teachers}
                  principals={principals}
                  settings={settings}
                  currentUser={currentUser}
                  onSaveRecord={handleSaveDigitalPMRecord}
                  onDeleteRecord={handleDeleteDigitalPMRecord}
                  onNavigateToPedagogicalPM={() => setCurrentTab('pm-reports')}
                  onNavigateToLearningEnv={() => setCurrentTab('pm-learning-env')}
                  onNavigateToPartnershipPM={() => setCurrentTab('pm-partnership')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Program Pengelolaan PM - Elemen Kemitraan Pembelajaran (Aliansi Murid-Guru, Antarmurid, Orang Tua, & Komunitas) */}
              {currentTab === 'pm-partnership' && (
                <PMLearningPartnershipView
                  records={partnershipPMRecords}
                  teachers={teachers}
                  principals={principals}
                  settings={settings}
                  currentUser={currentUser}
                  onSaveRecord={handleSavePartnershipPMRecord}
                  onDeleteRecord={handleDeletePartnershipPMRecord}
                  onNavigateToPedagogicalPM={() => setCurrentTab('pm-reports')}
                  onNavigateToLearningEnv={() => setCurrentTab('pm-learning-env')}
                  onNavigateToDigitalPM={() => setCurrentTab('pm-digital')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Analisis Strategis SOAR & 4 Kerangka Pembelajaran Mendalam */}
              {currentTab === 'soar-analysis' && (
                <SOARAnalysisView
                  records={soarRecords}
                  settings={settings}
                  onSaveRecord={handleSaveSOARRecord}
                  onDeleteRecord={handleDeleteSOARRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab: Analisis Strategis SWOT-TOWS Manajerial Kepala Sekolah */}
              {currentTab === 'swot-tows' && (
                <SWOTAnalysisView
                  records={swotRecords}
                  principals={principals}
                  settings={settings}
                  initialPrincipalId={selectedSwotPrincipalId}
                  onSaveRecord={handleSaveSWOTRecord}
                  onDeleteRecord={handleDeleteSWOTRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab 7: Peta Mutu & Komparasi Antar-Sekolah Binaan */}
              {currentTab === 'quality-map' && (
                <SchoolQualityMapView
                  supervisions={supervisions}
                  teachers={teachers}
                  pmReports={pmReports}
                  settings={settings}
                  onNavigateToSupervision={(school) => handleStartNewSupervision()}
                  onNavigateToPM={() => setCurrentTab('pm-reports')}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab 8: Growth Tracker: Komparasi Siklus I vs Siklus II */}
              {currentTab === 'growth-tracker' && (
                <GrowthTrackerView
                  supervisions={supervisions}
                  teachers={teachers}
                  settings={settings}
                  onNavigateToSupervision={(teacherId) => handleStartNewSupervision(teacherId)}
                  onUpdateSettings={handleSaveSettings}
                  showToast={showToast}
                />
              )}

              {/* Tab: Refleksi 360° & Pesan Moral Pengawas (2 Pintu Mandiri + 1 Catatan Lapangan) */}
              {currentTab === 'moral-feedback' && (
                <MoralFeedbackView
                  records={moralFeedbacks}
                  principals={principals}
                  settings={settings}
                  currentUser={currentUser}
                  onSaveRecord={(rec) => {
                    handleSaveMoralFeedback(rec);
                  }}
                  onDeleteRecord={handleDeleteMoralFeedback}
                  showToast={showToast}
                />
              )}

              {/* Tab: Kompas Batas Profesional (Warmth with Boundaries) */}
              {currentTab === 'professional-boundaries' && (
                <ProfessionalBoundaryView
                  records={boundaryRecords}
                  principals={principals}
                  settings={settings}
                  onSaveRecord={handleSaveProfessionalBoundary}
                  onDeleteRecord={handleDeleteProfessionalBoundary}
                  onNavigateToMasda={() => setCurrentTab('masda-articulation')}
                  onNavigateToMoralFeedback={() => setCurrentTab('moral-feedback')}
                  showToast={showToast}
                />
              )}

              {/* Tab: Interpretasi Temuan, Kontribusi & Sintesis Terpadu */}
              {currentTab === 'synthesis-contribution' && (
                <SynthesisContributionView
                  records={synthesisRecords}
                  teachers={teachers}
                  principals={principals}
                  supervisions={supervisions}
                  pmReports={pmReports}
                  learningEnvRecords={learningEnvRecords}
                  digitalPMRecords={digitalPMRecords}
                  partnershipPMRecords={partnershipPMRecords}
                  contextualProblems={contextualProblems}
                  soarRecords={soarRecords}
                  swotRecords={swotRecords}
                  rpbRecords={rpbRecords}
                  quickWinsRecords={quickWinsRecords}
                  maturityRecords={maturityRecords}
                  moralFeedbacks={moralFeedbacks}
                  settings={settings}
                  onSaveRecord={handleSaveSynthesisRecord}
                  onDeleteRecord={handleDeleteSynthesisRecord}
                  showToast={showToast}
                />
              )}

              {/* Tab 9: Pengaturan */}
              {currentTab === 'settings' && (
                <SettingsView
                  settings={settings}
                  currentUser={currentUser}
                  onSaveSettings={handleSaveSettings}
                  onResetDemoData={handleResetDemoData}
                  onDataImported={refreshData}
                  onOpenManagePrincipals={() => setIsManagePrincipalsOpen(true)}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
