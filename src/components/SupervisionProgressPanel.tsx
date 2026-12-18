/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  ArrowUpRight,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Target,
  Users
} from 'lucide-react';
import { OBSERVATION_INDICATORS, SupervisionRecord } from '../types/inspiro';

interface SupervisionProgressPanelProps {
  supervisions: SupervisionRecord[];
  focusTeacherId?: string;
  focusSupervisionId?: string;
  mode?: 'overview' | 'teacher' | 'print';
  onSelectSupervision?: (id: string) => void;
  title?: string;
}

const INDICATOR_SHORT_LABELS: Record<number, string> = {
  1: 'Pengondisian & Motivasi',
  2: 'Asesmen Awal',
  3: 'Tujuan & Alur Belajar',
  4: 'Penguasaan Materi',
  5: 'Pembelajaran Berdiferensiasi',
  6: 'HOTS & Kolaborasi 4C',
  7: 'Media IT / Alat Peraga',
  8: 'Manajemen & Disiplin Positif',
  9: 'KSE & Profil Pancasila',
  10: 'Refleksi & Kesimpulan',
  11: 'Asesmen Formatif Akhir',
  12: 'Umpan Balik & Tindak Lanjut'
};

const ACTIONABLE_TIPS: Record<number, { improve: string; elevate: string; sustain: string }> = {
  1: {
    improve: 'Awali 3–5 menit pertama dengan sapaan hangat, ice breaking singkat, dan 1 pertanyaan pemantik kontekstual.',
    elevate: 'Kaitkan apersepsi dengan peristiwa lokal kehidupan murid agar rasa ingin tahu langsung muncul.',
    sustain: 'Pertahankan energi awal kelas dan bagikan variasi pembukaan kelas di komunitas belajar.'
  },
  2: {
    improve: 'Terapkan cek kesiapan singkat (3 soal cepat atau kartu emosi) sebelum materi inti dimulai.',
    elevate: 'Gunakan hasil asesmen awal untuk membagi pendampingan atau tingkat kesulitan tugas hari itu.',
    sustain: 'Jadikan pemetaan awal adaptif sebagai kebiasaan rutin tiap berganti topik baru.'
  },
  3: {
    improve: 'Tuliskan tujuan belajar (TP) dan 2 kriteria keberhasilan sederhana di papan lalu baca bersama murid.',
    elevate: 'Ajak murid menyebutkan ulang target belajar dengan bahasanya sendiri serta manfaat nyatanya.',
    sustain: 'Pertahankan kejelasan alur belajar sehingga murid paham arah dari awal hingga akhir jam.'
  },
  4: {
    improve: 'Susun peta konsep inti sebelum mengajar dan siapkan 1 contoh nyata agar bebas miskonsepsi.',
    elevate: 'Hubungkan materi dengan lintas mata pelajaran atau studi kasus sederhana di lingkungan sekolah.',
    sustain: 'Bagikan rangkuman konsep esensial & contoh kontekstual kepada rekan MGMP/KKG.'
  },
  5: {
    improve: 'Sediakan minimal 2 pilihan aktivitas/bantuan (LKPD berjenjang atau bimbingan meja) sesuai kesiapan murid.',
    elevate: 'Perluas diferensiasi ke pilihan produk belajar agar murid lebih percaya diri menunjukkan pemahaman.',
    sustain: 'Dokumentasikan skenario diferensiasi berhasil sebagai praktik baik sekolah.'
  },
  6: {
    improve: 'Tambahkan 2–3 pertanyaan "Mengapa" atau "Bagaimana jika" serta diskusi berpasangan/kelompok kecil.',
    elevate: 'Tantang kelompok menyusun solusi orisinal dan saling menanggapi presentasi teman secara kritis.',
    sustain: 'Teruskan budaya bernalar kritis dan kolaborasi aktif sebagai kekuatan utama kelas.'
  },
  7: {
    improve: 'Padukan minimal 1 media visual konkret, alat peraga, atau tayangan interaktif yang disentuh langsung murid.',
    elevate: 'Ubah media dari sekadar presentasi pasif menjadi alat eksplorasi atau kuis interaktif bersama.',
    sustain: 'Pertahankan kreativitas media belajar dan berbagi template/alat peraga dengan sejawat.'
  },
  8: {
    improve: 'Ingatkan kesepakatan kelas dengan nada tenang sebelum aktivitas dan beri apresiasi perilaku positif spesifik.',
    elevate: 'Libatkan murid dalam refleksi restitutif saat terjadi pelanggaran kecil tanpa teguran negatif.',
    sustain: 'Pertahankan iklim kelas aman dan demokratis sebagai teladan manajemen kelas positif.'
  },
  9: {
    improve: 'Selipkan teknik jeda sadar (napas STOP 1 menit) atau tugas gotong royong bernilai empati di tengah sesi.',
    elevate: 'Beri umpan balik tertulis/lisan yang menyoroti sikap mandiri, peduli, dan kerja sama murid.',
    sustain: 'Pertahankan pembiasaan sosial-emosional yang sudah menyatu dalam ritme pembelajaran.'
  },
  10: {
    improve: 'Sisihkan 5 menit terakhir untuk 2–3 murid menyimpulkan materi dan menjawab "hal baru apa hari ini".',
    elevate: 'Gunakan refleksi dua arah tertulis/lisan agar seluruh murid merumuskan kebermaknaan belajarnya.',
    sustain: 'Jaga konsistensi waktu penutup agar pelajaran tidak berhenti mendadak saat bel berbunyi.'
  },
  11: {
    improve: 'Ganti pertanyaan "Sudah paham?" dengan exit ticket 1–2 soal singkat atau cek jempol berbukti.',
    elevate: 'Kelompokkan cepat hasil exit ticket (paham penuh/sebagian/belum) untuk penyesuaian pertemuan berikut.',
    sustain: 'Pertahankan asesmen formatif terukur sebagai dasar keputusan mengajar yang akurat.'
  },
  12: {
    improve: 'Berikan minimal 1 pujian spesifik dan 1 saran perbaikan konkret, plus info tugas pengayaan/remedial.',
    elevate: 'Buka jalur pengayaan bagi murid yang sudah tuntas dan jadwal pendampingan ringan bagi yang belum.',
    sustain: 'Pertahankan umpan balik memberdayakan yang menjaga motivasi belajar murid.'
  }
};

const INDONESIAN_MONTHS: Record<string, number> = {
  januari: 0, jan: 0,
  februari: 1, feb: 1,
  maret: 2, mar: 2,
  april: 3, apr: 3,
  mei: 4,
  juni: 5, jun: 5,
  juli: 6, jul: 6,
  agustus: 7, agu: 7, agt: 7,
  september: 8, sep: 8, sept: 8,
  oktober: 9, okt: 9,
  november: 10, nov: 10,
  desember: 11, des: 11
};

function parseRecordTimestamp(rec: SupervisionRecord): number {
  const rawDate = (rec.identity.hariTanggal || '').trim();
  if (rawDate) {
    // ISO YYYY-MM-DD
    const isoMatch = rawDate.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (isoMatch) {
      return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3])).getTime();
    }
    // DD/MM/YYYY or DD-MM-YYYY
    const slashMatch = rawDate.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (slashMatch) {
      return new Date(Number(slashMatch[3]), Number(slashMatch[2]) - 1, Number(slashMatch[1])).getTime();
    }
    // Indonesian text: "Senin, 12 Maret 2026"
    const idMatch = rawDate.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
    if (idMatch && idMatch[2] in INDONESIAN_MONTHS) {
      return new Date(Number(idMatch[3]), INDONESIAN_MONTHS[idMatch[2]], Number(idMatch[1])).getTime();
    }
    const parsed = Date.parse(rawDate);
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (rec.createdAt) {
    const parsed = Date.parse(rec.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

function extractCycleNumber(siklus?: string): number {
  if (!siklus) return 0;
  const m = siklus.match(/\d+/);
  if (m) return Number(m[0]);
  const upper = siklus.toUpperCase();
  if (upper.includes('III')) return 3;
  if (upper.includes('II')) return 2;
  if (upper.includes('I')) return 1;
  return 0;
}

function formatShortDate(raw?: string, fallbackCycle?: string): string {
  if (!raw) return fallbackCycle || '-';
  const clean = raw.replace(/^[a-zA-Z]+,\s*/, '').trim();
  const idMatch = clean.match(/(\d{1,2})\s+([a-zA-Z]{3,})\s+(\d{4})/);
  if (idMatch) {
    return `${idMatch[1]} ${idMatch[2].slice(0, 3)}`;
  }
  const isoMatch = clean.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (isoMatch) {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${Number(isoMatch[3])} ${monthNames[Number(isoMatch[2]) - 1] || isoMatch[2]}`;
  }
  return clean.slice(0, 10);
}

function getTeacherKey(rec: SupervisionRecord): string {
  return (rec.teacherId || rec.identity.namaGuru || rec.id).trim().toLowerCase();
}

function sortChronologically(records: SupervisionRecord[]): SupervisionRecord[] {
  return [...records].sort((a, b) => {
    const tA = parseRecordTimestamp(a);
    const tB = parseRecordTimestamp(b);
    if (tA !== tB) return tA - tB;
    const cA = extractCycleNumber(a.identity.siklus);
    const cB = extractCycleNumber(b.identity.siklus);
    if (cA !== cB) return cA - cB;
    return (a.createdAt || '').localeCompare(b.createdAt || '');
  });
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

interface IndicatorStat {
  id: number;
  number: number;
  title: string;
  shortLabel: string;
  sectionTitle: string;
  avgScore: number;
  latestScore: number;
  prevScore: number | null;
  delta: number | null;
  status: 'sustain' | 'elevate' | 'improve';
  tip: string;
}

export const SupervisionProgressPanel: React.FC<SupervisionProgressPanelProps> = ({
  supervisions,
  focusTeacherId,
  focusSupervisionId,
  mode = 'overview',
  onSelectSupervision,
  title
}) => {
  const [selectedTeacherKey, setSelectedTeacherKey] = useState<string>(
    focusTeacherId ? focusTeacherId.trim().toLowerCase() : 'all'
  );
  const [isCollapsed, setIsCollapsed] = useState(false);

  const teacherOptions = useMemo(() => {
    const map = new Map<string, { key: string; name: string; school: string; count: number }>();
    supervisions.forEach((s) => {
      const key = getTeacherKey(s);
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(key, {
          key,
          name: s.identity.namaGuru || 'Guru',
          school: s.identity.satuanPendidikan || '',
          count: 1
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
  }, [supervisions]);

  // Keep teacher selection valid when filters change in overview mode
  const effectiveTeacherKey = useMemo(() => {
    if (mode !== 'overview') return 'single';
    if (selectedTeacherKey === 'all') return 'all';
    return teacherOptions.some((t) => t.key === selectedTeacherKey) ? selectedTeacherKey : 'all';
  }, [mode, selectedTeacherKey, teacherOptions]);

  const scopedRecords = useMemo(() => {
    const base =
      mode === 'overview' && effectiveTeacherKey !== 'all'
        ? supervisions.filter((s) => getTeacherKey(s) === effectiveTeacherKey)
        : supervisions;
    return sortChronologically(base);
  }, [supervisions, mode, effectiveTeacherKey]);

  const isSingleTeacherSeries = useMemo(() => {
    if (mode === 'teacher' || mode === 'print') return true;
    if (effectiveTeacherKey !== 'all') return true;
    const uniqueTeachers = new Set(scopedRecords.map((r) => getTeacherKey(r)));
    return uniqueTeachers.size === 1;
  }, [mode, effectiveTeacherKey, scopedRecords]);

  const analytics = useMemo(() => {
    if (scopedRecords.length === 0) return null;

    const first = scopedRecords[0];
    const latest = scopedRecords[scopedRecords.length - 1];
    const previous = scopedRecords.length >= 2 ? scopedRecords[scopedRecords.length - 2] : null;
    const avgFinal = round1(
      scopedRecords.reduce((acc, r) => acc + (r.finalScore || 0), 0) / scopedRecords.length
    );

    const scoreDelta =
      isSingleTeacherSeries && scopedRecords.length >= 2
        ? round1((latest.finalScore || 0) - (first.finalScore || 0))
        : null;

    const stepDelta =
      isSingleTeacherSeries && previous
        ? round1((latest.finalScore || 0) - (previous.finalScore || 0))
        : null;

    const indicatorStats: IndicatorStat[] = OBSERVATION_INDICATORS.map((ind) => {
      const vals = scopedRecords
        .map((r) => r.scores?.[ind.id])
        .filter((v): v is number => typeof v === 'number' && v > 0);
      const avgScore = vals.length > 0 ? round1(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
      const latestScore = latest.scores?.[ind.id] || 0;
      const prevScore =
        isSingleTeacherSeries && previous ? (previous.scores?.[ind.id] || 0) : null;
      const delta =
        isSingleTeacherSeries && prevScore !== null && prevScore > 0 && latestScore > 0
          ? latestScore - prevScore
          : null;

      // Primary value used to classify for teachers:
      // Single teacher uses latest observed score; multi-teacher uses average score.
      const evalScore = isSingleTeacherSeries ? latestScore : avgScore;

      let status: 'sustain' | 'elevate' | 'improve';
      if (evalScore < 2.6 || (delta !== null && delta < 0)) {
        status = 'improve';
      } else if (evalScore >= 3.5) {
        status = 'sustain';
      } else {
        status = 'elevate';
      }

      const tipSet = ACTIONABLE_TIPS[ind.id] || {
        improve: 'Susun langkah perbaikan konkret untuk indikator ini pada siklus berikutnya.',
        elevate: 'Sempurnakan konsistensi penerapan agar mencapai capaian optimal (skor 4).',
        sustain: 'Pertahankan kualitas praktik baik ini dan bagikan ke rekan sejawat.'
      };

      const tip =
        status === 'improve'
          ? tipSet.improve
          : status === 'elevate'
          ? tipSet.elevate
          : tipSet.sustain;

      return {
        id: ind.id,
        number: ind.number,
        title: ind.title,
        shortLabel: INDICATOR_SHORT_LABELS[ind.id] || ind.title,
        sectionTitle: ind.sectionTitle,
        avgScore,
        latestScore,
        prevScore,
        delta,
        status,
        tip
      };
    });

    const sustain = indicatorStats
      .filter((i) => i.status === 'sustain')
      .sort((a, b) => (isSingleTeacherSeries ? b.latestScore - a.latestScore : b.avgScore - a.avgScore));

    const elevate = indicatorStats
      .filter((i) => i.status === 'elevate')
      .sort((a, b) => (isSingleTeacherSeries ? a.latestScore - b.latestScore : a.avgScore - b.avgScore));

    const improve = indicatorStats
      .filter((i) => i.status === 'improve')
      .sort((a, b) => {
        // Declining items surface first, then lowest score
        const dA = a.delta !== null && a.delta < 0 ? -1 : 0;
        const dB = b.delta !== null && b.delta < 0 ? -1 : 0;
        if (dA !== dB) return dA - dB;
        return isSingleTeacherSeries ? a.latestScore - b.latestScore : a.avgScore - b.avgScore;
      });

    return {
      first,
      latest,
      previous,
      avgFinal,
      scoreDelta,
      stepDelta,
      indicatorStats,
      sustain,
      elevate,
      improve
    };
  }, [scopedRecords, isSingleTeacherSeries]);

  if (!analytics || scopedRecords.length === 0) {
    return null;
  }

  // SVG Line Chart geometry
  const isPrint = mode === 'print';
  const chartW = isPrint ? 560 : 540;
  const chartH = isPrint ? 175 : 205;
  const padL = 38;
  const padR = 46;
  const padT = 24;
  const padB = 42;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const yMin = 40;
  const yMax = 100;
  const getY = (score: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, score));
    return padT + plotH - ((clamped - yMin) / (yMax - yMin)) * plotH;
  };
  const getX = (idx: number, total: number) => {
    if (total <= 1) return padL + plotW / 2;
    return padL + (idx / (total - 1)) * plotW;
  };

  const points = scopedRecords.map((rec, idx) => ({
    rec,
    x: getX(idx, scopedRecords.length),
    y: getY(rec.finalScore || 0),
    shortDate: formatShortDate(rec.identity.hariTanggal, rec.identity.siklus),
    cycleLabel: rec.identity.siklus || `Kunjungan ${idx + 1}`
  }));

  const polylinePath = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath =
    points.length > 1
      ? `M ${points[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} ` +
        points.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') +
        ` L ${points[points.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`
      : '';

  const showEveryN = points.length > 9 ? Math.ceil(points.length / 7) : 1;

  const referenceLevels = [
    { val: 91, label: 'SB (91)', stroke: '#059669' },
    { val: 81, label: 'B (81)', stroke: '#2563eb' },
    { val: 71, label: 'C (71)', stroke: '#d97706' }
  ];

  const activeTeacherName = isSingleTeacherSeries
    ? analytics.latest.identity.namaGuru
    : null;

  const trendBadge = (() => {
    if (!isSingleTeacherSeries || analytics.scoreDelta === null) {
      return {
        label: `${scopedRecords.length} laporan teranalisis`,
        icon: BarChart3,
        cls: 'text-slate-700 bg-slate-100 border-slate-200'
      };
    }
    if (analytics.scoreDelta > 0) {
      return {
        label: `Meningkat +${analytics.scoreDelta} poin`,
        icon: TrendingUp,
        cls: 'text-emerald-800 bg-emerald-50 border-emerald-200'
      };
    }
    if (analytics.scoreDelta < 0) {
      return {
        label: `Menurun ${analytics.scoreDelta} poin`,
        icon: TrendingDown,
        cls: 'text-rose-800 bg-rose-50 border-rose-200'
      };
    }
    return {
      label: 'Stabil (0 perubahan)',
      icon: Minus,
      cls: 'text-slate-700 bg-slate-100 border-slate-200'
    };
  })();

  const TrendIcon = trendBadge.icon;

  // Compact Print Layout (OfficialReportPrint PDF/A4)
  if (isPrint) {
    return (
      <div className="space-y-3 font-sans">
        {/* Top Metrics Strip */}
        <div className="grid grid-cols-4 gap-2 text-[10px]">
          <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-slate-50/70">
            <div className="text-slate-500">Jumlah Observasi</div>
            <div className="font-bold text-slate-900 text-xs tabular-nums">
              {scopedRecords.length} siklus
            </div>
          </div>
          <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-slate-50/70">
            <div className="text-slate-500">
              {scopedRecords.length > 1 ? 'Skor Awal → Kini' : 'Skor Observasi'}
            </div>
            <div className="font-bold text-slate-900 text-xs tabular-nums">
              {scopedRecords.length > 1
                ? `${analytics.first.finalScore} → ${analytics.latest.finalScore}`
                : analytics.latest.finalScore}
            </div>
          </div>
          <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-emerald-50/60">
            <div className="text-emerald-700">Dipertahankan</div>
            <div className="font-bold text-emerald-900 text-xs tabular-nums">
              {analytics.sustain.length} indikator
            </div>
          </div>
          <div className="border border-slate-300 rounded px-2.5 py-1.5 bg-rose-50/60">
            <div className="text-rose-700">Perlu Diperbaiki</div>
            <div className="font-bold text-rose-900 text-xs tabular-nums">
              {analytics.improve.length} indikator
            </div>
          </div>
        </div>

        {/* SVG Charts Side by Side for Print */}
        <div className="grid grid-cols-1 gap-3">
          {/* Trend Chart */}
          <div className="border border-slate-300 rounded p-2.5 bg-white">
            <div className="flex items-center justify-between mb-1">
              <div className="text-[10.5px] font-bold text-slate-900 uppercase">
                A. Grafik Tren Perkembangan Nilai Akhir ({activeTeacherName})
              </div>
              <span className={`inline-flex items-center gap-1 text-[9.5px] font-semibold px-1.5 py-0.5 rounded border ${trendBadge.cls}`}>
                <TrendIcon className="w-3 h-3" />
                {trendBadge.label}
              </span>
            </div>
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-auto block" role="img" aria-label="Grafik tren nilai supervisi">
              {referenceLevels.map((ref) => {
                const y = getY(ref.val);
                return (
                  <g key={ref.val}>
                    <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke={ref.stroke} strokeWidth="0.7" strokeDasharray="3,3" opacity="0.55" />
                    <text x={chartW - padR + 4} y={y + 3} fontSize="8" fill={ref.stroke} fontWeight="600">{ref.label}</text>
                  </g>
                );
              })}
              {[40, 60, 80, 100].map((tick) => {
                const y = getY(tick);
                return (
                  <g key={tick}>
                    <line x1={padL} y1={y} x2={chartW - padR} y2={y} stroke="#e2e8f0" strokeWidth="0.8" />
                    <text x={padL - 5} y={y + 3} fontSize="8.5" fill="#475569" textAnchor="end">{tick}</text>
                  </g>
                );
              })}
              <line x1={padL} y1={padT + plotH} x2={chartW - padR} y2={padT + plotH} stroke="#94a3b8" strokeWidth="1" />
              {areaPath && <path d={areaPath} fill="#dbeafe" opacity="0.45" />}
              {points.length > 1 && (
                <polyline points={polylinePath} fill="none" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {points.map((p, idx) => {
                const isFocused = focusSupervisionId === p.rec.id;
                return (
                  <g key={p.rec.id}>
                    {isFocused && <circle cx={p.x} cy={p.y} r="7" fill="none" stroke="#1d4ed8" strokeWidth="1.2" opacity="0.45" />}
                    <circle cx={p.x} cy={p.y} r={isFocused ? 4.2 : 3.4} fill={isFocused ? '#1d4ed8' : '#ffffff'} stroke="#1d4ed8" strokeWidth="2" />
                    <text x={p.x} y={p.y - 8} fontSize="9" fontWeight="700" fill="#0f172a" textAnchor="middle">{p.rec.finalScore}</text>
                    <text x={p.x} y={padT + plotH + 13} fontSize="7.8" fill="#334155" fontWeight="600" textAnchor="middle">
                      {p.cycleLabel.length > 10 ? `S-${idx + 1}` : p.cycleLabel}
                    </text>
                    <text x={p.x} y={padT + plotH + 23} fontSize="7" fill="#64748b" textAnchor="middle">{p.shortDate}</text>
                  </g>
                );
              })}
            </svg>
            {scopedRecords.length === 1 && (
              <p className="text-[9px] text-slate-500 italic text-center mt-0.5">
                Data dasar (baseline) Siklus pertama. Grafik akan menampilkan garis perbandingan saat supervisi siklus berikutnya dilakukan.
              </p>
            )}
          </div>

          {/* 3-Column Diagnosis Table for Print */}
          <div className="border border-slate-300 rounded overflow-hidden">
            <div className="bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-900 uppercase border-b border-slate-300">
              B. Ringkasan Diagnosis Titik Kuat, Area Ditingkatkan &amp; Prioritas Perbaikan Guru
            </div>
            <div className="grid grid-cols-3 divide-x divide-slate-300 text-[9.5px]">
              {/* Dipertahankan */}
              <div className="p-2 bg-emerald-50/25">
                <div className="font-bold text-emerald-900 mb-1">
                  1. Bagus &amp; Dipertahankan ({analytics.sustain.length})
                </div>
                {analytics.sustain.length === 0 ? (
                  <p className="text-slate-500 italic">Belum ada indikator skor 4.</p>
                ) : (
                  <ul className="space-y-1">
                    {analytics.sustain.map((item) => (
                      <li key={item.id} className="leading-snug text-slate-800">
                        <span className="font-semibold">#{item.number} {item.shortLabel}</span>{' '}
                        <span className="font-bold text-emerald-800 tabular-nums">({item.latestScore}/4)</span>
                        {item.delta !== null && item.delta !== 0 && (
                          <span className="ml-1 text-[8.5px] text-emerald-700 font-semibold tabular-nums">
                            [{item.prevScore}→{item.latestScore}]
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Ditingkatkan */}
              <div className="p-2 bg-amber-50/25">
                <div className="font-bold text-amber-900 mb-1">
                  2. Baik &amp; Ditingkatkan ({analytics.elevate.length})
                </div>
                {analytics.elevate.length === 0 ? (
                  <p className="text-slate-500 italic">Tidak ada indikator kategori ini.</p>
                ) : (
                  <ul className="space-y-1">
                    {analytics.elevate.map((item) => (
                      <li key={item.id} className="leading-snug text-slate-800">
                        <span className="font-semibold">#{item.number} {item.shortLabel}</span>{' '}
                        <span className="font-bold text-amber-800 tabular-nums">({item.latestScore}/4)</span>
                        {item.delta !== null && item.delta !== 0 && (
                          <span className="ml-1 text-[8.5px] text-blue-700 font-semibold tabular-nums">
                            [{item.prevScore}→{item.latestScore}]
                          </span>
                        )}
                        <div className="text-[8.5px] text-slate-600">{item.tip}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Perlu Diperbaiki */}
              <div className="p-2 bg-rose-50/25">
                <div className="font-bold text-rose-900 mb-1">
                  3. Perlu Diperbaiki ({analytics.improve.length})
                </div>
                {analytics.improve.length === 0 ? (
                  <p className="text-emerald-800 italic">Seluruh indikator minimal Baik (≥3), tidak ada penurunan.</p>
                ) : (
                  <ul className="space-y-1">
                    {analytics.improve.map((item) => (
                      <li key={item.id} className="leading-snug text-slate-800">
                        <span className="font-semibold">#{item.number} {item.shortLabel}</span>{' '}
                        <span className="font-bold text-rose-800 tabular-nums">({item.latestScore}/4)</span>
                        {item.delta !== null && item.delta < 0 && (
                          <span className="ml-1 text-[8.5px] text-rose-700 font-bold tabular-nums">
                            [turun {item.prevScore}→{item.latestScore}]
                          </span>
                        )}
                        <div className="text-[8.5px] text-slate-700">{item.tip}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Screen Mode (overview in ReportList, or teacher in SupervisionDetail)
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-blue-600 shrink-0" />
              <span>
                {title ||
                  (mode === 'teacher'
                    ? 'Grafik Perkembangan Supervisi & Diagnosis Guru'
                    : 'Grafik Perkembangan Supervisi & Peta Titik Kuat / Perbaikan')}
              </span>
            </h3>
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold tabular-nums ${trendBadge.cls}`}>
              <TrendIcon className="w-3 h-3" />
              <span>{trendBadge.label}</span>
            </span>
          </div>
          <p className="text-xs text-slate-500">
            {isSingleTeacherSeries
              ? `Memetakan tren capaian ${activeTeacherName} · mana titik kuat yang dipertahankan, ditingkatkan, dan perlu segera diperbaiki.`
              : `Menampilkan ringkasan ${scopedRecords.length} laporan dari ${teacherOptions.length} guru · pilih nama guru untuk melihat perkembangan antar-siklus per individu.`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {mode === 'overview' && teacherOptions.length > 1 && (
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={effectiveTeacherKey}
                onChange={(e) => setSelectedTeacherKey(e.target.value)}
                aria-label="Filter grafik per guru"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 hover:bg-white focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium text-slate-800 cursor-pointer max-w-[240px]"
              >
                <option value="all">Semua Guru ({scopedRecords.length > 0 ? supervisions.length : 0} laporan)</option>
                {teacherOptions.map((t) => (
                  <option key={t.key} value={t.key}>
                    {t.name} ({t.count}x)
                  </option>
                ))}
              </select>
            </div>
          )}

          {mode === 'overview' && (
            <button
              type="button"
              onClick={() => setIsCollapsed((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
            >
              <span>{isCollapsed ? 'Tampilkan' : 'Ringkas'}</span>
              {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {!isCollapsed && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
              <div className="text-[11px] font-medium text-slate-500">
                {isSingleTeacherSeries ? 'Nilai Terbaru' : 'Rata-rata Nilai'}
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {isSingleTeacherSeries ? analytics.latest.finalScore : analytics.avgFinal}
                </span>
                {isSingleTeacherSeries && analytics.scoreDelta !== null && (
                  <span
                    className={`text-xs font-bold tabular-nums ${
                      analytics.scoreDelta > 0
                        ? 'text-emerald-700'
                        : analytics.scoreDelta < 0
                        ? 'text-rose-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {analytics.scoreDelta > 0 ? `+${analytics.scoreDelta}` : analytics.scoreDelta} poin
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                {isSingleTeacherSeries
                  ? scopedRecords.length >= 2
                    ? `Awal: ${analytics.first.finalScore} · ${scopedRecords.length} siklus`
                    : `${analytics.latest.identity.siklus || 'Siklus 1'} (data awal)`
                  : `Rentang ${Math.min(...scopedRecords.map((r) => r.finalScore))}–${Math.max(...scopedRecords.map((r) => r.finalScore))}`}
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-emerald-200/80 bg-emerald-50/40">
              <div className="text-[11px] font-medium text-emerald-800 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Bagus &amp; Dipertahankan</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-900 tabular-nums">
                {analytics.sustain.length}
                <span className="text-xs font-semibold text-emerald-700 ml-1">/ 12 indikator</span>
              </div>
              <div className="text-[11px] text-emerald-700/90 mt-0.5">
                {isSingleTeacherSeries ? 'Skor 4 · Kekuatan utama' : 'Rerata ≥ 3,5 · Praktik baik'}
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-amber-200/80 bg-amber-50/40">
              <div className="text-[11px] font-medium text-amber-800 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-amber-600" />
                <span>Baik &amp; Ditingkatkan</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-amber-900 tabular-nums">
                {analytics.elevate.length}
                <span className="text-xs font-semibold text-amber-700 ml-1">/ 12 indikator</span>
              </div>
              <div className="text-[11px] text-amber-700/90 mt-0.5">
                {isSingleTeacherSeries ? 'Skor 3 · Siap naik ke 4' : 'Rerata 2,6–3,4 · Area tumbuh'}
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-rose-200/80 bg-rose-50/40">
              <div className="text-[11px] font-medium text-rose-800 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                <span>Perlu Diperbaiki</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-rose-900 tabular-nums">
                {analytics.improve.length}
                <span className="text-xs font-semibold text-rose-700 ml-1">/ 12 indikator</span>
              </div>
              <div className="text-[11px] text-rose-700/90 mt-0.5">
                Skor ≤ 2 atau mengalami penurunan
              </div>
            </div>
          </div>

          {/* Two Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Left: Progress Trend Line Chart */}
            <div className="xl:col-span-6 p-4 rounded-xl border border-slate-200 bg-slate-50/30 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                    {isSingleTeacherSeries
                      ? 'Tren Perkembangan Nilai Akhir Guru'
                      : 'Tren Nilai Akhir per Kunjungan'}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isSingleTeacherSeries
                      ? 'Klik titik grafik untuk membuka detail laporan siklus tersebut.'
                      : 'Setiap titik mewakili satu laporan supervisi terurut tanggal.'}
                  </p>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[320px] h-auto block"
                  role="img"
                  aria-label="Grafik garis perkembangan nilai supervisi"
                >
                  <defs>
                    <linearGradient id="inspiroTrendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Target reference lines */}
                  {referenceLevels.map((ref) => {
                    const y = getY(ref.val);
                    return (
                      <g key={ref.val}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke={ref.stroke}
                          strokeWidth="1"
                          strokeDasharray="4,4"
                          opacity="0.45"
                        />
                        <text
                          x={chartW - padR + 6}
                          y={y + 3}
                          fontSize="9"
                          fill={ref.stroke}
                          fontWeight="600"
                        >
                          {ref.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Y-axis ticks */}
                  {[40, 60, 80, 100].map((tick) => {
                    const y = getY(tick);
                    return (
                      <g key={tick}>
                        <line
                          x1={padL}
                          y1={y}
                          x2={chartW - padR}
                          y2={y}
                          stroke="#e2e8f0"
                          strokeWidth="0.9"
                        />
                        <text
                          x={padL - 8}
                          y={y + 3.5}
                          fontSize="9.5"
                          fill="#64748b"
                          textAnchor="end"
                        >
                          {tick}
                        </text>
                      </g>
                    );
                  })}

                  {/* X baseline */}
                  <line
                    x1={padL}
                    y1={padT + plotH}
                    x2={chartW - padR}
                    y2={padT + plotH}
                    stroke="#94a3b8"
                    strokeWidth="1"
                  />

                  {/* Area + Line */}
                  {areaPath && <path d={areaPath} fill="url(#inspiroTrendFill)" />}
                  {points.length > 1 && (
                    <polyline
                      points={polylinePath}
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Interactive Points */}
                  {points.map((p, idx) => {
                    const isFocused = focusSupervisionId === p.rec.id;
                    const showLabel =
                      idx === 0 || idx === points.length - 1 || idx % showEveryN === 0;
                    const pointColor =
                      p.rec.finalScore >= 91
                        ? '#059669'
                        : p.rec.finalScore >= 81
                        ? '#2563eb'
                        : p.rec.finalScore >= 71
                        ? '#d97706'
                        : '#e11d48';

                    return (
                      <g
                        key={p.rec.id}
                        className={onSelectSupervision ? 'cursor-pointer' : ''}
                        onClick={() => onSelectSupervision?.(p.rec.id)}
                      >
                        <title>
                          {`${p.rec.identity.namaGuru} · ${p.cycleLabel} (${p.rec.identity.hariTanggal}): Nilai ${p.rec.finalScore} (${p.rec.category})`}
                        </title>
                        {isFocused && (
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="9"
                            fill="none"
                            stroke={pointColor}
                            strokeWidth="1.5"
                            opacity="0.35"
                          />
                        )}
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r={isFocused ? 5.2 : 4.2}
                          fill={isFocused ? pointColor : '#ffffff'}
                          stroke={pointColor}
                          strokeWidth="2.2"
                        />
                        {showLabel && (
                          <>
                            <text
                              x={p.x}
                              y={p.y - 10}
                              fontSize="10"
                              fontWeight="700"
                              fill="#0f172a"
                              textAnchor="middle"
                            >
                              {p.rec.finalScore}
                            </text>
                            <text
                              x={p.x}
                              y={padT + plotH + 15}
                              fontSize="8.5"
                              fontWeight="600"
                              fill="#334155"
                              textAnchor="middle"
                            >
                              {isSingleTeacherSeries
                                ? p.cycleLabel.length > 10
                                  ? `S-${idx + 1}`
                                  : p.cycleLabel
                                : p.rec.identity.namaGuru.split(' ')[0].slice(0, 9)}
                            </text>
                            <text
                              x={p.x}
                              y={padT + plotH + 26}
                              fontSize="7.8"
                              fill="#64748b"
                              textAnchor="middle"
                            >
                              {p.shortDate}
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {isSingleTeacherSeries && scopedRecords.length === 1 && (
                <div className="mt-2 px-3 py-2 rounded-lg bg-blue-50/70 border border-blue-100 text-[11px] text-blue-900">
                  Ini adalah <strong>data awal (baseline)</strong> untuk {activeTeacherName}. Saat siklus supervisi berikutnya diinput, grafik otomatis membandingkan kenaikan atau penurunan tiap indikator.
                </div>
              )}
            </div>

            {/* Right: 12-Indicator Horizontal Comparison Bar Chart */}
            <div className="xl:col-span-6 p-4 rounded-xl border border-slate-200 bg-slate-50/30 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-blue-600" />
                    <span>Capaian 12 Indikator (Skala 1–4)</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {isSingleTeacherSeries && scopedRecords.length >= 2
                      ? 'Skor terbaru disertai selisih dari siklus sebelumnya.'
                      : isSingleTeacherSeries
                      ? 'Skor observasi saat ini per indikator pembelajaran.'
                      : 'Rata-rata seluruh laporan terfilter per indikator.'}
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-2 text-[10px] font-medium text-slate-600 shrink-0">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-emerald-600" /> Kuat
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-amber-500" /> Tingkatkan
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-sm bg-rose-600" /> Perbaiki
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                {analytics.indicatorStats.map((ind) => {
                  const val = isSingleTeacherSeries ? ind.latestScore : ind.avgScore;
                  const pct = Math.max(0, Math.min(100, (val / 4) * 100));
                  const barColor =
                    ind.status === 'sustain'
                      ? 'bg-emerald-600'
                      : ind.status === 'improve'
                      ? 'bg-rose-600'
                      : 'bg-amber-500';
                  const scoreColor =
                    ind.status === 'sustain'
                      ? 'text-emerald-800'
                      : ind.status === 'improve'
                      ? 'text-rose-800'
                      : 'text-amber-800';

                  return (
                    <div key={ind.id} className="grid grid-cols-12 items-center gap-2 text-[11px]">
                      <div className="col-span-5 sm:col-span-5 truncate font-medium text-slate-700" title={ind.title}>
                        <span className="text-slate-400 font-semibold mr-1 tabular-nums">{ind.number}.</span>
                        {ind.shortLabel}
                      </div>
                      <div className="col-span-5 sm:col-span-5 relative h-3 bg-slate-200/80 rounded-full overflow-hidden">
                        {/* Target 3.0 marker */}
                        <div
                          className="absolute top-0 bottom-0 w-px bg-slate-500/50 z-10"
                          style={{ left: '75%' }}
                          title="Target Baik (Skor 3)"
                        />
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="col-span-2 flex items-center justify-end gap-1 whitespace-nowrap tabular-nums">
                        <span className={`font-bold ${scoreColor}`}>{val}</span>
                        {ind.delta !== null && ind.delta !== 0 && (
                          <span
                            className={`text-[10px] font-bold ${
                              ind.delta > 0 ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                            title={`Sebelumnya: ${ind.prevScore}`}
                          >
                            {ind.delta > 0 ? `+${ind.delta}` : ind.delta}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[10px] text-slate-400 pt-1 text-right">
                Garis tipis pada batang menandai batas kategori <strong>Baik (skor 3 / 75%)</strong>
              </div>
            </div>
          </div>

          {/* 3 Actionable Feedback Diagnosis Columns for Teachers */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
            {/* 1. Bagus & Dipertahankan */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/25 p-4 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-200/70">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Bagus &amp; Dipertahankan</span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 tabular-nums">
                  {analytics.sustain.length} poin
                </span>
              </div>
              <p className="text-[11px] text-emerald-800/80 mt-2">
                Kekuatan nyata yang sudah konsisten dan layak dijadikan praktik baik bagi guru lain.
              </p>
              <div className="mt-2.5 space-y-2 flex-1">
                {analytics.sustain.length === 0 ? (
                  <div className="p-3 rounded-lg bg-white/80 border border-emerald-100 text-[11px] text-slate-500 italic">
                    Belum ada indikator yang mencapai skor optimal (≥ 3,5). Fokus naikkan indikator kategori Baik terlebih dahulu.
                  </div>
                ) : (
                  analytics.sustain.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg bg-white border border-emerald-100 text-[11px] space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 leading-snug">
                          #{item.number} {item.shortLabel}
                        </span>
                        <span className="shrink-0 font-bold text-emerald-800 tabular-nums">
                          {isSingleTeacherSeries ? `${item.latestScore}/4` : `${item.avgScore}/4`}
                          {item.delta !== null && item.delta > 0 && (
                            <span className="text-emerald-600 ml-1">(+{item.delta})</span>
                          )}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{item.tip}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 2. Baik & Ditingkatkan */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/25 p-4 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-amber-200/70">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <ArrowUpRight className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Baik &amp; Bisa Ditingkatkan</span>
                </div>
                <span className="text-[11px] font-bold text-amber-800 tabular-nums">
                  {analytics.elevate.length} poin
                </span>
              </div>
              <p className="text-[11px] text-amber-800/80 mt-2">
                Sudah berjalan baik, cukup sentuhan kecil terarah agar naik ke level Sangat Baik (skor 4).
              </p>
              <div className="mt-2.5 space-y-2 flex-1">
                {analytics.elevate.length === 0 ? (
                  <div className="p-3 rounded-lg bg-white/80 border border-amber-100 text-[11px] text-slate-500 italic">
                    Tidak ada indikator berada di rentang menengah saat ini.
                  </div>
                ) : (
                  analytics.elevate.slice(0, 6).map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg bg-white border border-amber-100 text-[11px] space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 leading-snug">
                          #{item.number} {item.shortLabel}
                        </span>
                        <span className="shrink-0 font-bold text-amber-800 tabular-nums">
                          {isSingleTeacherSeries ? `${item.latestScore}/4` : `${item.avgScore}/4`}
                          {item.delta !== null && item.delta > 0 && (
                            <span className="text-emerald-600 ml-1">(+{item.delta})</span>
                          )}
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{item.tip}</p>
                    </div>
                  ))
                )}
                {analytics.elevate.length > 6 && (
                  <div className="text-[10.5px] text-amber-800/80 italic px-1">
                    +{analytics.elevate.length - 6} indikator lainnya terlihat pada grafik batang di atas.
                  </div>
                )}
              </div>
            </div>

            {/* 3. Prioritas Perlu Diperbaiki */}
            <div className="rounded-xl border border-rose-200 bg-rose-50/25 p-4 flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-rose-200/70">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Prioritas Perlu Diperbaiki</span>
                </div>
                <span className="text-[11px] font-bold text-rose-800 tabular-nums">
                  {analytics.improve.length} poin
                </span>
              </div>
              <p className="text-[11px] text-rose-800/80 mt-2">
                Titik skor rendah (≤ 2) atau menurun dari siklus sebelumnya beserta langkah perbaikan konkret.
              </p>
              <div className="mt-2.5 space-y-2 flex-1">
                {analytics.improve.length === 0 ? (
                  <div className="p-3 rounded-lg bg-white/80 border border-emerald-200 text-[11px] text-emerald-800">
                    Seluruh indikator sudah minimal <strong>Baik</strong> dan tidak ada titik yang menurun. Pertahankan konsistensi pembelajaran!
                  </div>
                ) : (
                  analytics.improve.map((item) => (
                    <div key={item.id} className="p-2.5 rounded-lg bg-white border border-rose-100 text-[11px] space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 leading-snug">
                          #{item.number} {item.shortLabel}
                        </span>
                        <span className="shrink-0 font-bold text-rose-800 tabular-nums">
                          {isSingleTeacherSeries ? `${item.latestScore}/4` : `${item.avgScore}/4`}
                          {item.delta !== null && item.delta < 0 && (
                            <span className="text-rose-700 ml-1">({item.prevScore}→{item.latestScore})</span>
                          )}
                        </span>
                      </div>
                      <p className="text-slate-700 leading-relaxed">
                        <strong className="text-rose-800">Aksi:</strong> {item.tip}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
