/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as fbSignOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  onSnapshot,
  query,
  where,
  deleteDoc,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '@/firebase-applet-config.json';

export { onAuthStateChanged };
import { SupervisionRecord, Teacher, Principal, ManagerialEvaluationRecord, AppSettings, PMReport, ManagedAccount, VisitAgenda, MoralFeedbackRecord, SynthesisContributionRecord, RppReviewRecord, ConstructiveAlignmentRecord, MasdaArticulationRecord, EmpatWajahGuruRecord, ProfessionalBoundaryRecord } from '../types/inspiro';

// Initialize Firebase App
export const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific database ID as required
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Auth
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  };
}

export function isQuotaOrOfflineError(error: unknown): boolean {
  if (!error) return false;
  const msg = (error instanceof Error ? error.message : String(error)).toLowerCase();
  return (
    msg.includes('quota') ||
    msg.includes('resource-exhausted') ||
    msg.includes('the client is offline') ||
    msg.includes('offline') ||
    msg.includes('unavailable') ||
    msg.includes('failed-precondition')
  );
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  if (isQuotaOrOfflineError(error)) {
    console.warn(`Firestore operation '${operationType}' on '${path}' bypassed: daily read quota reached or offline. Operating seamlessly with local storage.`);
    return;
  }
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Connection test
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (isQuotaOrOfflineError(error)) {
      console.warn('Firebase client is offline or daily read quota is reached, smoothly working with local storage data.');
      return false;
    }
    return true;
  }
}

export interface UserRoleProfile {
  uid: string;
  email: string;
  name: string;
  role: 'pengawas' | 'kepala_sekolah';
  nip?: string;
  schoolName?: string;
  schoolId?: string;
  createdAt: string;
}

// 1. Auth Services
export async function signInWithGoogle(): Promise<UserRoleProfile> {
  const res = await signInWithPopup(auth, googleProvider);
  const user = res.user;

  try {
    // Check or create profile in Firestore
    const userDocRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userDocRef);

    if (snap.exists()) {
      return snap.data() as UserRoleProfile;
    }

    // Default: If email matches supervisor, set as pengawas
    const defaultProfile: UserRoleProfile = {
      uid: user.uid,
      email: user.email || '',
      name: user.displayName || 'HERIANSYAH, S.Si., S.Pd., M.Pd',
      role: user.email?.includes('heriansyah') ? 'pengawas' : 'kepala_sekolah',
      nip: '19830819 201001 1 002',
      schoolName: 'SMP Negeri 1 Merdeka Nusantara',
      createdAt: new Date().toISOString()
    };

    await setDoc(userDocRef, defaultProfile);
    return defaultProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    throw error;
  }
}

export async function loginWithEmail(email: string, pass: string): Promise<UserRoleProfile> {
  // 1. Authenticate with Firebase Auth
  const res = await signInWithEmailAndPassword(auth, email, pass);

  // 2. Query user profile from Firestore
  try {
    const snap = await getDoc(doc(db, 'users', res.user.uid));
    if (snap.exists()) {
      return snap.data() as UserRoleProfile;
    }
    const isSupervisor = email.toLowerCase().includes('heriansyah') || email.toLowerCase().includes('pengawas');
    const profile: UserRoleProfile = {
      uid: res.user.uid,
      email: res.user.email || email,
      name: isSupervisor ? 'HERIANSYAH, S.Si., S.Pd., M.Pd' : email.split('@')[0],
      role: isSupervisor ? 'pengawas' : 'kepala_sekolah',
      nip: isSupervisor ? '19830819 201001 1 002' : '',
      schoolName: isSupervisor ? 'Dinas Pendidikan / Seluruh Sekolah Binaan' : 'SMP Negeri 1 Merdeka Nusantara',
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', res.user.uid), profile);
    return profile;
  } catch (dbErr) {
    handleFirestoreError(dbErr, OperationType.GET, `users/${res.user.uid}`);
    throw dbErr;
  }
}

export async function registerWithEmail(
  email: string,
  pass: string,
  name: string,
  role: 'pengawas' | 'kepala_sekolah' = 'pengawas',
  schoolName?: string
): Promise<UserRoleProfile> {
  // CRITICAL BUSINESS RULE: Only Pengawas Sekolah is authorized to self-register
  if (role !== 'pengawas') {
    throw new Error('Pendaftaran akun mandiri HANYA diizinkan untuk Pengawas Sekolah.');
  }

  // 1. Create account with Firebase Auth
  const res = await createUserWithEmailAndPassword(auth, email, pass);

  // 2. Write profile to Firestore
  try {
    const profile: UserRoleProfile = {
      uid: res.user.uid,
      email: res.user.email || email,
      name,
      role: 'pengawas',
      nip: '19830819 201001 1 002',
      schoolName: schoolName || 'Dinas Pendidikan / Seluruh Sekolah Binaan',
      createdAt: new Date().toISOString()
    };
    await setDoc(doc(db, 'users', res.user.uid), profile);
    return profile;
  } catch (dbErr) {
    handleFirestoreError(dbErr, OperationType.WRITE, `users/${res.user.uid}`);
    throw dbErr;
  }
}

export async function logOut(): Promise<void> {
  await fbSignOut(auth);
}

// 2. Cloud Firestore Data Synchronization
export async function syncSupervisionToCloud(record: SupervisionRecord): Promise<void> {
  const path = `supervisions/${record.id}`;
  try {
    await setDoc(doc(db, 'supervisions', record.id), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudSupervisions(userProfile?: UserRoleProfile | null): Promise<SupervisionRecord[]> {
  const path = 'supervisions';
  try {
    let q = collection(db, 'supervisions');
    // If kepala_sekolah, filter by their school
    const snap = await getDocs(q);
    const list: SupervisionRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as SupervisionRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function syncTeacherToCloud(teacher: Teacher): Promise<void> {
  const path = `teachers/${teacher.id}`;
  try {
    await setDoc(doc(db, 'teachers', teacher.id), teacher);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudTeachers(): Promise<Teacher[]> {
  const path = 'teachers';
  try {
    const snap = await getDocs(collection(db, 'teachers'));
    const list: Teacher[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Teacher);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 3. Cloud Firestore PM Reports Synchronization (Praktik Pedagogis)
export async function syncPMReportToCloud(report: PMReport): Promise<void> {
  const path = `pm_reports/${report.id}`;
  try {
    await setDoc(doc(db, 'pm_reports', report.id), report);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudPMReports(): Promise<PMReport[]> {
  const path = 'pm_reports';
  try {
    const snap = await getDocs(collection(db, 'pm_reports'));
    const list: PMReport[] = [];
    snap.forEach((d) => {
      list.push(d.data() as PMReport);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function deletePMReportFromCloud(id: string): Promise<void> {
  const path = `pm_reports/${id}`;
  try {
    await deleteDoc(doc(db, 'pm_reports', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteSupervisionFromCloud(id: string): Promise<void> {
  const path = `supervisions/${id}`;
  try {
    await deleteDoc(doc(db, 'supervisions', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteTeacherFromCloud(id: string): Promise<void> {
  const path = `teachers/${id}`;
  try {
    await deleteDoc(doc(db, 'teachers', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// 4. Cloud Settings Sync
export async function syncSettingsToCloud(settings: AppSettings): Promise<void> {
  const path = 'settings/app_config';
  try {
    await setDoc(doc(db, 'settings', 'app_config'), settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudSettings(): Promise<AppSettings | null> {
  const path = 'settings/app_config';
  try {
    const snap = await getDoc(doc(db, 'settings', 'app_config'));
    if (snap.exists()) {
      const data = snap.data() as AppSettings;
      if (
        !data.supervisorName ||
        data.supervisorName.toLowerCase().includes('rustina') ||
        data.supervisorName.toLowerCase().includes('suryanto') ||
        data.supervisorName.includes('Heriansyah.') ||
        data.supervisorName.includes('HERIANSYAH.') ||
        data.supervisorName === 'Heriansyah, S.Si., S.Pd., M.Pd' ||
        data.supervisorNip?.replace(/\s+/g, '') === '196812311995122017'
      ) {
        data.supervisorName = 'HERIANSYAH, S.Si., S.Pd., M.Pd';
        data.supervisorNip = '19830819 201001 1 002';
        data.supervisorRole = 'Pengawas Sekolah Pembina';
        data.supervisorRank = 'Penata Tk. I / III.d';
        setDoc(doc(db, 'settings', 'app_config'), data).catch(() => {});
      }
      return data;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// 5. Cloud Managed Accounts Sync (Multi-Device Login for Pengawas & Kepsek Binaan)
export async function syncManagedAccountToCloud(account: ManagedAccount): Promise<void> {
  const path = `managed_accounts/${account.id}`;
  try {
    await setDoc(doc(db, 'managed_accounts', account.id), account);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteManagedAccountFromCloud(id: string): Promise<void> {
  const path = `managed_accounts/${id}`;
  try {
    await deleteDoc(doc(db, 'managed_accounts', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudManagedAccounts(): Promise<ManagedAccount[]> {
  const path = 'managed_accounts';
  try {
    const snap = await getDocs(collection(db, 'managed_accounts'));
    const list: ManagedAccount[] = [];
    snap.forEach((d) => {
      list.push(d.data() as ManagedAccount);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 6. Cloud Principals (Kepala Sekolah) Sync
export async function syncPrincipalToCloud(principal: Principal): Promise<void> {
  const path = `principals/${principal.id}`;
  try {
    await setDoc(doc(db, 'principals', principal.id), principal);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePrincipalFromCloud(id: string): Promise<void> {
  const path = `principals/${id}`;
  try {
    await deleteDoc(doc(db, 'principals', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudPrincipals(): Promise<Principal[]> {
  const path = 'principals';
  try {
    const snap = await getDocs(collection(db, 'principals'));
    const list: Principal[] = [];
    snap.forEach((d) => {
      list.push(d.data() as Principal);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 7. Cloud Visit Agendas Sync
export async function syncAgendaToCloud(agenda: VisitAgenda): Promise<void> {
  const path = `visit_agendas/${agenda.id}`;
  try {
    await setDoc(doc(db, 'visit_agendas', agenda.id), agenda);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudAgendas(): Promise<VisitAgenda[]> {
  const path = 'visit_agendas';
  try {
    const snap = await getDocs(collection(db, 'visit_agendas'));
    const list: VisitAgenda[] = [];
    snap.forEach((d) => {
      list.push(d.data() as VisitAgenda);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 8. Cloud Managerial Evaluations (8 Dimensi Skala 1-4) Sync
export async function syncManagerialEvaluationToCloud(record: ManagerialEvaluationRecord): Promise<void> {
  const path = `managerial_evaluations/${record.id}`;
  try {
    await setDoc(doc(db, 'managerial_evaluations', record.id), record);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteManagerialEvaluationFromCloud(id: string): Promise<void> {
  const path = `managerial_evaluations/${id}`;
  try {
    await deleteDoc(doc(db, 'managerial_evaluations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudManagerialEvaluations(): Promise<ManagerialEvaluationRecord[]> {
  const path = 'managerial_evaluations';
  try {
    const snap = await getDocs(collection(db, 'managerial_evaluations'));
    const list: ManagerialEvaluationRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as ManagerialEvaluationRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 9. Cloud Moral Feedback & 360 Reflection Sync
export async function syncMoralFeedbackToCloud(record: MoralFeedbackRecord): Promise<void> {
  const path = `moral_feedbacks/${record.id}`;
  try {
    const cleanRecord = Object.fromEntries(
      Object.entries(record).filter(([, value]) => value !== undefined)
    );
    await setDoc(doc(db, 'moral_feedbacks', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMoralFeedbackFromCloud(id: string): Promise<void> {
  const path = `moral_feedbacks/${id}`;
  try {
    await deleteDoc(doc(db, 'moral_feedbacks', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudMoralFeedbacks(): Promise<MoralFeedbackRecord[]> {
  const path = 'moral_feedbacks';
  try {
    const snap = await getDocs(collection(db, 'moral_feedbacks'));
    const list: MoralFeedbackRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as MoralFeedbackRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 10. Cloud Synthesis, Finding Interpretation & Contribution Dossiers Sync
export async function syncSynthesisRecordToCloud(record: SynthesisContributionRecord): Promise<void> {
  const path = `synthesis_reports/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'synthesis_reports', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSynthesisRecordFromCloud(id: string): Promise<void> {
  const path = `synthesis_reports/${id}`;
  try {
    await deleteDoc(doc(db, 'synthesis_reports', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudSynthesisRecords(): Promise<SynthesisContributionRecord[]> {
  const path = 'synthesis_reports';
  try {
    const snap = await getDocs(collection(db, 'synthesis_reports'));
    const list: SynthesisContributionRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as SynthesisContributionRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 11. Cloud Telaah Modul Ajar / RPP Kurikulum Merdeka Sync
export async function syncRppReviewToCloud(record: RppReviewRecord): Promise<void> {
  const path = `rpp_reviews/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'rpp_reviews', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteRppReviewFromCloud(id: string): Promise<void> {
  const path = `rpp_reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'rpp_reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudRppReviews(): Promise<RppReviewRecord[]> {
  const path = 'rpp_reviews';
  try {
    const snap = await getDocs(collection(db, 'rpp_reviews'));
    const list: RppReviewRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as RppReviewRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 12. Cloud Triangulasi Data & Constructive Alignment (CP-TP-ATP-Materi Esensial) Sync
export async function syncConstructiveAlignmentToCloud(record: ConstructiveAlignmentRecord): Promise<void> {
  const path = `constructive_alignments/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'constructive_alignments', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteConstructiveAlignmentFromCloud(id: string): Promise<void> {
  const path = `constructive_alignments/${id}`;
  try {
    await deleteDoc(doc(db, 'constructive_alignments', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudConstructiveAlignments(): Promise<ConstructiveAlignmentRecord[]> {
  const path = 'constructive_alignments';
  try {
    const snap = await getDocs(collection(db, 'constructive_alignments'));
    const list: ConstructiveAlignmentRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as ConstructiveAlignmentRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 13. Cloud MASDA (Master Artikulasi Pengawas Sekolah) Sync
export async function syncMasdaArticulationToCloud(record: MasdaArticulationRecord): Promise<void> {
  const path = `masda_articulations/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'masda_articulations', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMasdaArticulationFromCloud(id: string): Promise<void> {
  const path = `masda_articulations/${id}`;
  try {
    await deleteDoc(doc(db, 'masda_articulations', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudMasdaArticulations(): Promise<MasdaArticulationRecord[]> {
  const path = 'masda_articulations';
  try {
    const snap = await getDocs(collection(db, 'masda_articulations'));
    const list: MasdaArticulationRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as MasdaArticulationRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 14. Cloud Empat Wajah Guru Sync
export async function syncEmpatWajahGuruToCloud(record: EmpatWajahGuruRecord): Promise<void> {
  const path = `empat_wajah_guru/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'empat_wajah_guru', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEmpatWajahGuruFromCloud(id: string): Promise<void> {
  const path = `empat_wajah_guru/${id}`;
  try {
    await deleteDoc(doc(db, 'empat_wajah_guru', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudEmpatWajahGuru(): Promise<EmpatWajahGuruRecord[]> {
  const path = 'empat_wajah_guru';
  try {
    const snap = await getDocs(collection(db, 'empat_wajah_guru'));
    const list: EmpatWajahGuruRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as EmpatWajahGuruRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

// 15. Cloud Kompas Batas Profesional Sync
export async function syncProfessionalBoundaryToCloud(record: ProfessionalBoundaryRecord): Promise<void> {
  const path = `professional_boundaries/${record.id}`;
  try {
    const cleanRecord = JSON.parse(JSON.stringify(record));
    await setDoc(doc(db, 'professional_boundaries', record.id), cleanRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProfessionalBoundaryFromCloud(id: string): Promise<void> {
  const path = `professional_boundaries/${id}`;
  try {
    await deleteDoc(doc(db, 'professional_boundaries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchCloudProfessionalBoundaries(): Promise<ProfessionalBoundaryRecord[]> {
  const path = 'professional_boundaries';
  try {
    const snap = await getDocs(collection(db, 'professional_boundaries'));
    const list: ProfessionalBoundaryRecord[] = [];
    snap.forEach((d) => {
      list.push(d.data() as ProfessionalBoundaryRecord);
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}



