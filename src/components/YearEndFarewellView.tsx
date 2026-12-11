import React, { useMemo, useState } from 'react';
import {
  Award,
  Download,
  Plus,
  Share2,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { GENERATED_ASSETS, MONTH_NAMES_SHORT } from '../data/adventData';
import {
  AdventDay,
  AnnualMilestone,
  HealthCategory,
} from '../types/advent';

interface YearEndFarewellViewProps {
  days: AdventDay[];
  milestones: AnnualMilestone[];
  onAddMilestone: (milestone: Omit<AnnualMilestone, 'id'>) => void;
  onRemoveMilestone: (id: string) => void;
}

const CATEGORY_COLORS: Record<HealthCategory, string> = {
  'Cuerpo y Energía': '#16423C',
  'Mente y Calma': '#2A4D69',
  'Vínculos y Amor': '#9B2C2C',
  'Propósito y Gratitud': '#B45309',
};

const CATEGORY_COLORS_DARK: Record<HealthCategory, string> = {
  'Cuerpo y Energía': '#34D399',
  'Mente y Calma': '#60A5FA',
  'Vínculos y Amor': '#F87171',
  'Propósito y Gratitud': '#F59E0B',
};

/**
 * December 31st Year-End Farewell ("Despedida 31 de diciembre") View.
 * Combines annual logged milestones, Advent December wellness completions,
 * interactive SVG charts, AI-crafted closing reflection, and PNG/social summary export.
 */
export const YearEndFarewellView: React.FC<YearEndFarewellViewProps> = ({
  days,
  milestones,
  onAddMilestone,
  onRemoveMilestone,
}) => {
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<
    HealthCategory | 'Todos'
  >('Todos');

  // New milestone form state
  const [newTitle, setNewTitle] = useState('');
  const [newMonth, setNewMonth] = useState(12);
  const [newCategory, setNewCategory] =
    useState<HealthCategory>('Cuerpo y Energía');
  const [newImpact, setNewImpact] = useState(9);
  const [newNote, setNewNote] = useState('');

  // Farewell AI letter state
  const [farewellLetter, setFarewellLetter] = useState<{
    title: string;
    reflection: string;
    nextYearIntention: string;
  }>({
    title: 'Gracias por cada paso que te trajo hasta aquí',
    reflection:
      'Este 31 de diciembre miras atrás no solo con fechas en un calendario, sino con la huella viva de tu constancia, tus afectos y los días en que elegiste cuidarte. Cada logro registrado y cada desafío superado demuestran que incluso los pequeños hábitos construyen una vida más serena y luminosa.',
    nextYearIntention:
      'Que el nuevo año te encuentre con salud plena, tiempo para quienes amas y la certeza de todo lo que eres capaz de florecer.',
  });
  const [loadingLetter, setLoadingLetter] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const completedAdventChallenges = useMemo(
    () => days.filter((d) => d.challengeCompleted),
    [days]
  );

  // Merge user-logged milestones + December completed challenges into unified chart data
  const allCombinedMilestones = useMemo(() => {
    const adventDerived: AnnualMilestone[] = completedAdventChallenges.map(
      (d) => ({
        id: `adv-${d.day}`,
        month: 12,
        title: d.challengeTitle,
        category: d.healthCategory,
        impactScore: 8,
        note: `Desafío de Adviento (Día ${d.day}) · ${d.recipientName}`,
        fromAdventDay: d.day,
      })
    );
    return [...milestones, ...adventDerived].sort((a, b) => a.month - b.month);
  }, [milestones, completedAdventChallenges]);

  const monthlyStats = useMemo(() => {
    return MONTH_NAMES_SHORT.map((label, idx) => {
      const mNum = idx + 1;
      const items = allCombinedMilestones.filter((m) => m.month === mNum);
      const totalScore = items.reduce((sum, item) => sum + item.impactScore, 0);
      return {
        month: mNum,
        label,
        count: items.length,
        totalScore,
        items,
      };
    });
  }, [allCombinedMilestones]);

  const maxMonthlyScore = Math.max(
    10,
    ...monthlyStats.map((m) => m.totalScore)
  );

  const categoryBreakdown = useMemo(() => {
    const cats: HealthCategory[] = [
      'Cuerpo y Energía',
      'Mente y Calma',
      'Vínculos y Amor',
      'Propósito y Gratitud',
    ];
    const total = Math.max(1, allCombinedMilestones.length);
    let offset = 0;
    return cats.map((cat) => {
      const count = allCombinedMilestones.filter(
        (m) => m.category === cat
      ).length;
      const pct = (count / total) * 100;
      const seg = {
        category: cat,
        count,
        pct,
        startOffset: offset,
      };
      offset += pct;
      return seg;
    });
  }, [allCombinedMilestones]);

  const displayedMilestones = useMemo(() => {
    if (activeCategoryFilter === 'Todos') return allCombinedMilestones;
    return allCombinedMilestones.filter(
      (m) => m.category === activeCategoryFilter
    );
  }, [allCombinedMilestones, activeCategoryFilter]);

  const handleSubmitMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMilestone({
      month: newMonth,
      title: newTitle.trim(),
      category: newCategory,
      impactScore: newImpact,
      note:
        newNote.trim() || 'Logro personal registrado para mi cierre de año.',
    });
    setNewTitle('');
    setNewNote('');
  };

  const handleGenerateFarewellLetter = async () => {
    setLoadingLetter(true);
    setExportStatus(null);
    try {
      const summaryText = allCombinedMilestones
        .map((m) => `${MONTH_NAMES_SHORT[m.month - 1]}: ${m.title} (${m.category})`)
        .join('\n');

      const res = await fetch('/api/gemini/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'farewell',
          milestonesSummary: summaryText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setExportStatus(data.hint || data.error);
        return;
      }
      setFarewellLetter({
        title: data.title || farewellLetter.title,
        reflection: data.reflection || farewellLetter.reflection,
        nextYearIntention:
          data.nextYearIntention || farewellLetter.nextYearIntention,
      });
      setExportStatus('Carta de despedida personalizada con tus logros del año.');
    } catch {
      setExportStatus('No se pudo conectar con el servidor para redactar la carta.');
    } finally {
      setLoadingLetter(false);
    }
  };

  const handleExportYearSummaryPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0E1E1A';
    ctx.fillRect(0, 0, 1200, 1500);

    ctx.strokeStyle = '#E9B949';
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, 1104, 1404);

    ctx.fillStyle = '#E9B949';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DESPEDIDA 31 DE DICIEMBRE · LUMIERE ADVIENTO', 600, 130);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 48px "Fraunces", Georgia, serif';
    ctx.fillText(farewellLetter.title.slice(0, 44), 600, 220);

    // KPI summary row
    const stats = [
      { label: 'LOGROS DEL AÑO', val: String(allCombinedMilestones.length) },
      { label: 'VENTANAS ABIERTAS', val: `${days.filter((d) => d.opened).length}/24` },
      {
        label: 'DESAFÍOS SALUD',
        val: `${completedAdventChallenges.length}/24`,
      },
    ];
    stats.forEach((s, i) => {
      const cx = 250 + i * 350;
      ctx.fillStyle = '#17312B';
      ctx.beginPath();
      ctx.roundRect(cx - 140, 290, 280, 140, 20);
      ctx.fill();
      ctx.fillStyle = '#B6C7C0';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(s.label, cx, 340);
      ctx.fillStyle = '#E9B949';
      ctx.font = '700 46px "JetBrains Mono", monospace';
      ctx.fillText(s.val, cx, 400);
    });

    // Top 5 milestones
    ctx.textAlign = 'left';
    ctx.fillStyle = '#E9B949';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('HITOS DESTACADOS DEL AÑO', 110, 520);

    allCombinedMilestones.slice(0, 6).forEach((m, idx) => {
      const y = 580 + idx * 90;
      ctx.fillStyle = '#17312B';
      ctx.beginPath();
      ctx.roundRect(110, y - 40, 980, 72, 14);
      ctx.fill();

      ctx.fillStyle = '#34D399';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(MONTH_NAMES_SHORT[m.month - 1].toUpperCase(), 140, y + 4);

      ctx.fillStyle = '#F6F4EE';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(m.title.slice(0, 52), 230, y + 4);
    });

    // Closing intention
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D8E3DF';
    ctx.font = '400 28px "Fraunces", Georgia, serif';
    ctx.fillText(`“${farewellLetter.nextYearIntention.slice(0, 78)}”`, 600, 1260);

    ctx.fillStyle = '#9AA9A3';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Celebrando un año de salud, gratitud y metas cumplidas', 600, 1380);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = 'despedida-31-diciembre-resumen.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setExportStatus('Resumen de fin de año exportado en PNG.');
  };

  const handleShareYearSummary = async () => {
    const text = `✨ Mi cierre del 31 de diciembre: ${allCombinedMilestones.length} logros registrados y ${completedAdventChallenges.length} desafíos saludables cumplidos este año. "${farewellLetter.nextYearIntention}"`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Despedida 31 de diciembre · Mis Logros',
          text,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to WhatsApp intent
      }
    }
    const a = document.createElement('a');
    a.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const hoveredMonthData =
    hoveredMonth !== null
      ? monthlyStats.find((m) => m.month === hoveredMonth)
      : null;

  return (
    <div className="space-y-8">
      {/* Hero Banner: Despedida 31 de Diciembre */}
      <section className="relative rounded-3xl overflow-hidden border border-[#E5E0D5] dark:border-[#243631] min-h-[340px] flex items-end bg-[#0E1E1A]">
        <img
          src={GENERATED_ASSETS.farewellLake}
          alt="Cielo nocturno de 31 de diciembre con faroles dorados sobre un lago alpino nevado"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/20" />

        <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold text-[#FDE68A]">
              Despedida 31 de diciembre · Cierre de Año y Metas Alcanzadas
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight text-balance">
              {farewellLetter.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {farewellLetter.reflection}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              disabled={loadingLetter}
              onClick={handleGenerateFarewellLetter}
              className="min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 bg-[#F59E0B] text-[#0D1514] hover:bg-[#FBBF24] transition-colors cursor-pointer disabled:opacity-60"
            >
              <Wand2 className="w-4 h-4" />
              <span>
                {loadingLetter
                  ? 'Redactando cierre...'
                  : 'Generar carta con IA'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleExportYearSummaryPng}
              className="min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 bg-white/15 text-white border border-white/25 hover:bg-white/25 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar PNG</span>
            </button>
            <button
              type="button"
              onClick={handleShareYearSummary}
              className="min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 bg-white/15 text-white border border-white/25 hover:bg-white/25 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Compartir</span>
            </button>
          </div>
        </div>
      </section>

      {exportStatus && (
        <div className="rounded-2xl p-4 bg-[#16423C]/10 border border-[#16423C]/30 text-sm text-[#16423C] dark:bg-[#34D399]/10 dark:border-[#34D399]/30 dark:text-[#34D399]">
          {exportStatus}
        </div>
      )}

      {/* 3-KPI Highlight Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl p-5 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
          <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
            Hitos y logros totales del año
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-[#16423C] dark:text-[#F59E0B] mt-1">
            {allCombinedMilestones.length}
          </p>
          <p className="text-xs text-[#52605C] dark:text-[#A3B3AE] mt-1">
            Incluye {completedAdventChallenges.length} desafíos saludables de diciembre
          </p>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
          <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
            Índice medio de impacto vital
          </p>
          <p className="font-mono-tabular text-3xl font-bold text-[#1A2421] dark:text-[#F3F5F4] mt-1">
            {(
              allCombinedMilestones.reduce((s, m) => s + m.impactScore, 0) /
              Math.max(1, allCombinedMilestones.length)
            ).toFixed(1)}
            /10
          </p>
          <p className="text-xs text-[#52605C] dark:text-[#A3B3AE] mt-1">
            Valoración personal de tus metas alcanzadas
          </p>
        </div>

        <div className="rounded-2xl p-5 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
          <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
            Intención para el nuevo año
          </p>
          <p className="font-display text-sm font-semibold text-[#1A2421] dark:text-[#F3F5F4] mt-1 leading-snug">
            “{farewellLetter.nextYearIntention}”
          </p>
        </div>
      </section>

      {/* Interactive Charts Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Monthly Bar Chart */}
        <div className="lg:col-span-7 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
                Evolución Mensual de Logros (Ene – Dic)
              </h2>
              <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
                Pasa el cursor o toca cualquier mes para explorar tus hitos
              </p>
            </div>
            {hoveredMonthData && (
              <span className="text-xs font-semibold text-[#16423C] dark:text-[#F59E0B] font-mono-tabular">
                {hoveredMonthData.label}: {hoveredMonthData.count} logro(s) ·{' '}
                {hoveredMonthData.totalScore} pts
              </span>
            )}
          </div>

          <div className="h-56 flex items-end gap-1.5 sm:gap-3 pt-4 border-b border-[#ECE7DD] dark:border-[#243631] pb-2">
            {monthlyStats.map((m) => {
              const heightPct = Math.max(
                6,
                Math.round((m.totalScore / maxMonthlyScore) * 100)
              );
              const isHovered = hoveredMonth === m.month;

              return (
                <button
                  key={m.month}
                  type="button"
                  onMouseEnter={() => setHoveredMonth(m.month)}
                  onFocus={() => setHoveredMonth(m.month)}
                  onClick={() => setHoveredMonth(m.month)}
                  className="flex-1 h-full flex flex-col justify-end items-center gap-2 group cursor-pointer"
                  aria-label={`${m.label}: ${m.count} logros`}
                >
                  <span className="text-[11px] font-mono-tabular text-[#6B7873] dark:text-[#9AA9A3] opacity-80 group-hover:opacity-100">
                    {m.count > 0 ? m.count : ''}
                  </span>
                  <div
                    className={`w-full rounded-t-lg transition-all duration-200 ${
                      m.count === 0
                        ? 'bg-[#ECE7DD] dark:bg-[#1E2E2A]'
                        : isHovered
                          ? 'bg-[#9B2C2C] dark:bg-[#F59E0B]'
                          : 'bg-[#16423C] dark:bg-[#34D399]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[11px] font-medium text-[#52605C] dark:text-[#A3B3AE]">
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          {hoveredMonthData && hoveredMonthData.items.length > 0 && (
            <div className="rounded-2xl p-3.5 bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#ECE7DD] dark:border-[#243631] text-xs space-y-1">
              <p className="font-semibold text-[#1A2421] dark:text-[#F3F5F4]">
                Hitos en {hoveredMonthData.label}:
              </p>
              {hoveredMonthData.items.map((item) => (
                <p
                  key={item.id}
                  className="text-[#52605C] dark:text-[#A3B3AE]"
                >
                  • {item.title} ({item.category})
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Donut Chart by Life Pillar */}
        <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
              Equilibrio de Pilares Vitales
            </h2>
            <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
              Toca un pilar para filtrar tus logros registrados
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <svg
              viewBox="0 0 120 120"
              className="w-40 h-40 shrink-0 -rotate-90"
              aria-label="Gráfico de equilibrio por categoría"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                fill="none"
                stroke="currentColor"
                className="text-[#ECE7DD] dark:text-[#1E2E2A]"
                strokeWidth="16"
              />
              {categoryBreakdown.map((seg) => {
                const circumference = 2 * Math.PI * 44;
                const dashLen = (seg.pct / 100) * circumference;
                const dashOffset = -((seg.startOffset / 100) * circumference);
                const isSelected =
                  activeCategoryFilter === 'Todos' ||
                  activeCategoryFilter === seg.category;

                return (
                  <circle
                    key={seg.category}
                    cx="60"
                    cy="60"
                    r="44"
                    fill="none"
                    stroke={CATEGORY_COLORS[seg.category]}
                    className="dark:hidden transition-opacity duration-200 cursor-pointer"
                    opacity={isSelected ? 1 : 0.25}
                    strokeWidth="16"
                    strokeDasharray={`${dashLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    onClick={() =>
                      setActiveCategoryFilter((prev) =>
                        prev === seg.category ? 'Todos' : seg.category
                      )
                    }
                  />
                );
              })}
              {categoryBreakdown.map((seg) => {
                const circumference = 2 * Math.PI * 44;
                const dashLen = (seg.pct / 100) * circumference;
                const dashOffset = -((seg.startOffset / 100) * circumference);
                const isSelected =
                  activeCategoryFilter === 'Todos' ||
                  activeCategoryFilter === seg.category;

                return (
                  <circle
                    key={`${seg.category}-dark`}
                    cx="60"
                    cy="60"
                    r="44"
                    fill="none"
                    stroke={CATEGORY_COLORS_DARK[seg.category]}
                    className="hidden dark:block transition-opacity duration-200 cursor-pointer"
                    opacity={isSelected ? 1 : 0.25}
                    strokeWidth="16"
                    strokeDasharray={`${dashLen} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    onClick={() =>
                      setActiveCategoryFilter((prev) =>
                        prev === seg.category ? 'Todos' : seg.category
                      )
                    }
                  />
                );
              })}
            </svg>

            <div className="w-full space-y-2">
              {categoryBreakdown.map((seg) => {
                const active = activeCategoryFilter === seg.category;
                return (
                  <button
                    key={seg.category}
                    type="button"
                    onClick={() =>
                      setActiveCategoryFilter((prev) =>
                        prev === seg.category ? 'Todos' : seg.category
                      )
                    }
                    className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-left text-xs flex items-center justify-between gap-2 border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#16423C] bg-[#16423C]/10 dark:border-[#F59E0B] dark:bg-[#F59E0B]/10'
                        : 'border-transparent hover:bg-[#FAF8F5] dark:hover:bg-[#0D1514]'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-medium truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 dark:hidden"
                        style={{ backgroundColor: CATEGORY_COLORS[seg.category] }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 hidden dark:inline-block"
                        style={{
                          backgroundColor: CATEGORY_COLORS_DARK[seg.category],
                        }}
                      />
                      <span className="truncate">{seg.category}</span>
                    </span>
                    <span className="font-mono-tabular font-semibold">
                      {seg.count} ({Math.round(seg.pct)}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Register New Milestone + Milestones List */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form to add annual achievements */}
        <form
          onSubmit={handleSubmitMilestone}
          className="lg:col-span-5 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-2">
            <Award className="w-5 h-5 text-[#16423C] dark:text-[#F59E0B]" />
            <span>Registrar logro del año</span>
          </h2>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
              Título de tu meta o hito cumplido
            </span>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ej. Corrí mi primera carrera de 5 km..."
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                Mes
              </span>
              <select
                value={newMonth}
                onChange={(e) => setNewMonth(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
              >
                {MONTH_NAMES_SHORT.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                Categoría
              </span>
              <select
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as HealthCategory)
                }
                className="w-full min-h-[44px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
              >
                <option value="Cuerpo y Energía">Cuerpo y Energía</option>
                <option value="Mente y Calma">Mente y Calma</option>
                <option value="Vínculos y Amor">Vínculos y Amor</option>
                <option value="Propósito y Gratitud">
                  Propósito y Gratitud
                </option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
              Impacto personal ({newImpact}/10)
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={newImpact}
              onChange={(e) => setNewImpact(Number(e.target.value))}
              className="w-full accent-[#16423C] dark:accent-[#F59E0B]"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
              Breve recuerdo o aprendizaje
            </span>
            <textarea
              rows={2}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="¿Por qué fue importante para ti?"
              className="w-full p-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar a mi resumen anual</span>
          </button>
        </form>

        {/* Timeline of Milestones */}
        <div className="lg:col-span-7 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#9B2C2C] dark:text-[#34D399]" />
              <span>Hitos y Metas Alcanzadas</span>
            </h2>
            {activeCategoryFilter !== 'Todos' && (
              <button
                type="button"
                onClick={() => setActiveCategoryFilter('Todos')}
                className="text-xs font-semibold text-[#16423C] dark:text-[#F59E0B] hover:underline cursor-pointer"
              >
                Mostrar todas las categorías
              </button>
            )}
          </div>

          <div className="space-y-3">
            {displayedMilestones.map((m) => (
              <article
                key={m.id}
                className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#ECE7DD] dark:border-[#22322E] flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
                    {MONTH_NAMES_SHORT[m.month - 1]} · {m.category} · Impacto{' '}
                    <span className="font-mono-tabular">{m.impactScore}/10</span>
                  </p>
                  <h3 className="text-sm sm:text-base font-bold text-[#1A2421] dark:text-[#F3F5F4]">
                    {m.title}
                  </h3>
                  <p className="text-xs text-[#52605C] dark:text-[#A3B3AE] leading-relaxed">
                    {m.note}
                  </p>
                </div>

                {!m.fromAdventDay && (
                  <button
                    type="button"
                    aria-label={`Eliminar logro ${m.title}`}
                    onClick={() => onRemoveMilestone(m.id)}
                    className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#8B9691] hover:text-[#9B2C2C] dark:hover:text-[#F87171] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
