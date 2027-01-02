/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  Users,
  School,
  ClipboardCheck,
  BarChart3,
  FileText,
  Settings,
  X,
  GraduationCap,
  Sparkles,
  ChevronRight,
  BookOpenCheck,
  KeyRound,
  Compass,
  TrendingUp,
  Calendar,
  HeartHandshake,
  Grid2X2,
  ShieldCheck,
  Laptop,
  FileSearch,
  Handshake,
  Target,
  Scale,
  Workflow,
  MessageSquareHeart,
  Layers,
  FileCheck2,
  GitCompareArrows,
  Megaphone,
  Shapes,
  Anchor
} from 'lucide-react';
import { SupervisionRecord, PMReport } from '../types/inspiro';
import { RadarChartWidget } from './RadarChartWidget';

export type NavTab =
  | 'dashboard'
  | 'calendar'
  | 'principals'
  | 'principal-maturity'
  | 'rpb'
  | 'quick-wins'
  | 'teachers'
  | 'contextual-problems'
  | 'rpp-review'
  | 'constructive-alignment'
  | 'supervision'
  | 'coaching'
  | 'masda-articulation'
  | 'teacher-quadrant'
  | 'empat-wajah-guru'
  | 'academic-pro-contra'
  | 'results'
  | 'reports'
  | 'pm-reports'
  | 'pm-learning-env'
  | 'pm-digital'
  | 'pm-partnership'
  | 'soar-analysis'
  | 'swot-tows'
  | 'quality-map'
  | 'growth-tracker'
  | 'moral-feedback'
  | 'professional-boundaries'
  | 'synthesis-contribution'
  | 'settings';

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  isOpen?: boolean;
  onClose?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  teacherCount: number;
  principalCount?: number;
  supervisionCount: number;
  pmReportCount?: number;
  supervisions?: SupervisionRecord[];
  pmReports?: PMReport[];
  isSupervisor?: boolean;
  onOpenManagePrincipals?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isOpen,
  onClose,
  isOpenMobile,
  onCloseMobile,
  teacherCount,
  principalCount = 0,
  supervisionCount,
  pmReportCount = 0,
  supervisions = [],
  pmReports = [],
  isSupervisor = false,
  onOpenManagePrincipals
}) => {
  const isSidebarVisible = isOpen !== undefined ? isOpen : (isOpenMobile ?? true);
  const handleClose = onClose || onCloseMobile;

  const menuItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: undefined
    },
    {
      id: 'calendar' as NavTab,
      label: 'Kalender & Agenda',
      icon: Calendar,
      badge: 'Jadwal Kunjungan'
    },
    {
      id: 'principals' as NavTab,
      label: 'Data Kepala Sekolah',
      icon: School,
      badge: principalCount > 0 ? `${principalCount} Kepsek` : 'Manajerial'
    },
    {
      id: 'principal-maturity' as NavTab,
      label: 'Posisi Mana Saya Sekarang?',
      icon: Compass,
      badge: 'Kedewasaan KS'
    },
    {
      id: 'rpb' as NavTab,
      label: 'Rencana Pendampingan (RPB)',
      icon: Workflow,
      badge: 'Perdirjen 4831'
    },
    {
      id: 'quick-wins' as NavTab,
      label: 'Langkah Nyata (30-60-90)',
      icon: Target,
      badge: 'Quick Wins'
    },
    {
      id: 'teachers' as NavTab,
      label: 'Data Guru',
      icon: Users,
      badge: teacherCount > 0 ? teacherCount : undefined
    },
    {
      id: 'contextual-problems' as NavTab,
      label: 'Data Awal & Akar Masalah',
      icon: FileSearch,
      badge: 'Kontekstual'
    },
    {
      id: 'rpp-review' as NavTab,
      label: 'Telaah Modul Ajar / RPP',
      icon: FileCheck2,
      badge: '21 Butir'
    },
    {
      id: 'constructive-alignment' as NavTab,
      label: 'Triangulasi CP-TP-ATP',
      icon: GitCompareArrows,
      badge: '5 Lampiran'
    },
    {
      id: 'supervision' as NavTab,
      label: 'Supervisi Akademik',
      icon: ClipboardCheck,
      badge: 'Baru'
    },
    {
      id: 'coaching' as NavTab,
      label: 'Coaching Alur TIRTA',
      icon: HeartHandshake,
      badge: 'Refleksi Klinis'
    },
    {
      id: 'masda-articulation' as NavTab,
      label: 'Artikulasi MASDA',
      icon: Megaphone,
      badge: 'M-A-S-D-A'
    },
    {
      id: 'teacher-quadrant' as NavTab,
      label: '4 Kuadran Guru',
      icon: Grid2X2,
      badge: 'Matriks Glickman'
    },
    {
      id: 'empat-wajah-guru' as NavTab,
      label: 'Empat Wajah Guru',
      icon: Shapes,
      badge: 'Reflektif'
    },
    {
      id: 'academic-pro-contra' as NavTab,
      label: 'Matriks Pro-Kontra Supervisi',
      icon: Scale,
      badge: 'Dialektika'
    },
    {
      id: 'results' as NavTab,
      label: 'Hasil Supervisi',
      icon: BarChart3,
      badge: undefined
    },
    {
      id: 'reports' as NavTab,
      label: 'Laporan Supervisi',
      icon: FileText,
      badge: supervisionCount > 0 ? supervisionCount : undefined
    },
    {
      id: 'pm-reports' as NavTab,
      label: 'Pengelolaan PM',
      icon: BookOpenCheck,
      badge: pmReportCount > 0 ? pmReportCount : 'Praktik Pedagogis'
    },
    {
      id: 'pm-learning-env' as NavTab,
      label: 'PM: Lingkungan Belajar',
      icon: ShieldCheck,
      badge: 'Keamanan & Waktu'
    },
    {
      id: 'pm-digital' as NavTab,
      label: 'PM: Pemanfaatan Digital',
      icon: Laptop,
      badge: 'SAMR & AI'
    },
    {
      id: 'pm-partnership' as NavTab,
      label: 'PM: Kemitraan Belajar',
      icon: Handshake,
      badge: 'Aliansi & Komunitas'
    },
    {
      id: 'soar-analysis' as NavTab,
      label: 'Analisis SOAR (4 Pilar)',
      icon: Sparkles,
      badge: 'Kepemimpinan'
    },
    {
      id: 'swot-tows' as NavTab,
      label: 'Analisis SWOT-TOWS',
      icon: Target,
      badge: 'Manajerial'
    },
    {
      id: 'quality-map' as NavTab,
      label: 'Peta Mutu & Komparasi',
      icon: Compass,
      badge: 'Unggulan'
    },
    {
      id: 'growth-tracker' as NavTab,
      label: 'Growth Tracker Siklus',
      icon: TrendingUp,
      badge: 'Siklus I & II'
    },
    {
      id: 'moral-feedback' as NavTab,
      label: 'Refleksi 360° & Pesan Moral',
      icon: MessageSquareHeart,
      badge: 'Suara Hati'
    },
    {
      id: 'professional-boundaries' as NavTab,
      label: 'Kompas Batas Profesional',
      icon: Anchor,
      badge: 'Wibawa'
    },
    {
      id: 'synthesis-contribution' as NavTab,
      label: 'Interpretasi, Kontribusi & Sintesis',
      icon: Layers,
      badge: 'Terpadu'
    },
    {
      id: 'settings' as NavTab,
      label: 'Pengaturan',
      icon: Settings,
      badge: undefined
    }
  ];

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      handleClose?.();
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isSidebarVisible && (
        <div
          onClick={handleClose}
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-gradient-to-b from-[#091124] via-[#0f1c3f] to-[#0a1024] text-slate-200 border-r border-indigo-950/60 shadow-2xl flex flex-col transition-all duration-300 ease-in-out ${
          isSidebarVisible ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 sm:px-5 border-b border-indigo-900/40 flex items-center justify-between bg-black/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 via-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold shadow-md shadow-blue-500/25 ring-2 ring-white/10">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-white tracking-wide text-lg">INSPIRO</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-700/50">
                  Merdeka
                </span>
              </div>
              <p className="text-[11px] text-blue-200/70 font-medium truncate max-w-[140px]">
                Supervisi Akademik
              </p>
            </div>
          </div>

          {/* Close 'X' Button - Visible and accessible on laptop/desktop and mobile */}
          <button
            onClick={handleClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer group"
            title="Tutup Sidebar (Tampilan Layar Penuh)"
            aria-label="Tutup menu navigasi sidebar"
          >
            <X className="w-5 h-5 group-hover:scale-110 transition-transform" />
          </button>
        </div>

        {/* Kurikulum Merdeka Badge Info */}
        <div className="mx-3 mt-4 mb-2 p-3 rounded-xl bg-gradient-to-br from-indigo-950/60 to-blue-950/40 border border-indigo-700/30 text-xs shadow-inner">
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Instrumen Standar Nasional</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            12 Indikator Observasi Kelas dengan Skala 1–4, Wawancara Pra-Observasi & RTL.
          </p>
        </div>

        {/* Navigation Links and Radar Chart Widget */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-3">
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all group cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500 text-white shadow-lg shadow-indigo-600/30 ring-1 ring-white/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 transition-colors ${
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-cyan-300'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-indigo-950/80 text-cyan-300 border border-indigo-800/60'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                    {isActive && <ChevronRight className="w-3.5 h-3.5 text-cyan-200" />}
                  </div>
                </button>
              );
            })}

            {/* Special Pengawas Action: Kelola Akun Kepala Sekolah Binaan */}
            {isSupervisor && onOpenManagePrincipals && (
              <button
                type="button"
                onClick={() => {
                  onOpenManagePrincipals();
                  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                    handleClose?.();
                  }
                }}
                className="w-full mt-2 flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all bg-gradient-to-r from-amber-500/20 via-amber-600/30 to-amber-500/20 hover:from-amber-500/30 hover:to-amber-600/40 border border-amber-500/40 text-amber-200 hover:text-white group cursor-pointer shadow-sm shadow-amber-500/10"
                title="Kelola User & Password Kepala Sekolah Binaan"
              >
                <div className="flex items-center gap-3">
                  <KeyRound className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span>Akun Kepsek Binaan</span>
                </div>
                <span className="text-[9px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1.5 py-0.5 rounded font-bold uppercase">
                  Wewenang
                </span>
              </button>
            )}
          </nav>

          {/* Radar Chart: Visualisasi Pencapaian Menuju Ideal (Cita-cita 100%) */}
          <RadarChartWidget
            supervisions={supervisions}
            pmReports={pmReports}
          />
        </div>

        {/* Footer Identity & Pengembang */}
        <div className="p-3 border-t border-indigo-950/60 bg-black/20 space-y-2">
          <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-800/30 flex items-center justify-between text-xs">
            <div>
              <div className="text-[11px] font-bold text-slate-200">Database Cloud & Lokal</div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block animate-pulse"></span>
                Tersinkronisasi Aktif
              </div>
            </div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/40">v1.0</span>
          </div>

          <div className="px-2 pt-1 pb-0.5 text-center text-[10px] text-slate-400">
            <span className="block text-slate-500 font-medium">Pengembang Aplikasi:</span>
            <span className="font-bold text-cyan-300">HERIANSYAH, S.Si., S.Pd., M.Pd</span>
          </div>
        </div>
      </aside>
    </>
  );
};
