import React, { useState } from 'react';
import {
  Check,
  Download,
  Image as ImageIcon,
  Layers,
  Share2,
} from 'lucide-react';
import { CARD_TEMPLATES, GENERATED_ASSETS } from '../data/adventData';
import {
  AdventDay,
  CardTemplateId,
  RecipientAgeGroup,
  RecipientGender,
} from '../types/advent';
import { downloadAdventCardPng, shareAdventCard } from '../utils/cardExporter';

interface CardCustomizerStudioProps {
  days: AdventDay[];
  selectedDayNum: number;
  onSelectDayNum: (dayNum: number) => void;
  onUpdateDay: (dayNum: number, patch: Partial<AdventDay>) => void;
}

const CURATED_PORTRAITS = [
  {
    label: 'Mujer (Joven / Adulta)',
    url: GENERATED_ASSETS.portraitWoman,
  },
  {
    label: 'Mujer (Madura)',
    url: GENERATED_ASSETS.portraitMatureWoman,
  },
  {
    label: 'Hombre (Joven / Adulto)',
    url: GENERATED_ASSETS.portraitMan,
  },
  {
    label: 'Hombre (Mayor)',
    url: GENERATED_ASSETS.portraitSeniorMan,
  },
  {
    label: 'Niña (Infancia)',
    url: GENERATED_ASSETS.portraitGirl,
  },
  {
    label: 'Niño (Infancia)',
    url: GENERATED_ASSETS.portraitBoy,
  },
  {
    label: 'Abuelos / Pareja Mayor',
    url: GENERATED_ASSETS.portraitSenior,
  },
  {
    label: 'Hogar Festivo',
    url: GENERATED_ASSETS.heroHearth,
  },
];

/**
 * Selects the best pre-generated illustration matching recipient gender and age group.
 */
function pickRecommendedPortrait(
  gender: RecipientGender,
  ageGroup: RecipientAgeGroup
): string {
  if (gender === 'Familia / Pareja') {
    return ageGroup === 'Plenitud (60+ años)'
      ? GENERATED_ASSETS.portraitSenior
      : GENERATED_ASSETS.heroHearth;
  }
  if (gender === 'Mujer') {
    if (ageGroup === 'Niñez (5-12 años)') return GENERATED_ASSETS.portraitGirl;
    if (ageGroup === 'Plenitud (60+ años)')
      return GENERATED_ASSETS.portraitMatureWoman;
    return GENERATED_ASSETS.portraitWoman;
  }
  if (ageGroup === 'Niñez (5-12 años)') return GENERATED_ASSETS.portraitBoy;
  if (ageGroup === 'Plenitud (60+ años)')
    return GENERATED_ASSETS.portraitSeniorMan;
  return GENERATED_ASSETS.portraitMan;
}

/**
 * Personalization studio with 24 pre-created Advent cards, pre-designed stationery
 * templates, pre-generated portraits for women and men of diverse ages,
 * HD PNG export, and direct social sharing.
 */
export const CardCustomizerStudio: React.FC<CardCustomizerStudioProps> = ({
  days,
  selectedDayNum,
  onSelectDayNum,
  onUpdateDay,
}) => {
  const currentDay = days.find((d) => d.day === selectedDayNum) ?? days[0];
  const currentTemplate =
    CARD_TEMPLATES.find((t) => t.id === currentDay.templateId) ??
    CARD_TEMPLATES[0];

  const [viewMode, setViewMode] = useState<'editor' | 'gallery'>('editor');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  const clearNotices = () => {
    setStatusMessage(null);
    setErrorNotice(null);
  };

  /*
   * ==========================================================================
   * FUNCIONES DE IA COMENTADAS (Nano Banana 3, Gemini, Lyria, Omni Flash)
   * Todas las tarjetas e imágenes ya están creadas y disponibles localmente.
   * ==========================================================================
   *
   * const handleGenerateCopy = async () => { ... fetch('/api/gemini/reflection') ... };
   * const handleGenerateNanoBananaImage = async () => { ... fetch('/api/gemini/image') ... };
   * const handleGenerateMusic = async () => { ... fetch('/api/gemini/music') ... };
   * const handleGenerateVideo = async () => { ... fetch('/api/gemini/video') ... };
   */

  const handleProfileChange = (
    nextGender: RecipientGender,
    nextAge: RecipientAgeGroup
  ) => {
    const recommendedUrl = pickRecommendedPortrait(nextGender, nextAge);
    onUpdateDay(currentDay.day, {
      recipientGender: nextGender,
      recipientAgeGroup: nextAge,
      artworkUrl: recommendedUrl,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
            Estudio de Tarjetas · Plantillas Prediseñadas · Galería Lista para Exportar
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
            Tarjetas y Regalos Personalizados
          </h1>
        </div>

        {/* View Toggle: Editor vs Full 24-Card Pre-created Gallery */}
        <div className="flex items-center p-1 rounded-xl bg-[#EFECE5] dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'editor'
                ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                : 'text-[#5C6A65] dark:text-[#9AA9A3]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Personalizar tarjeta</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('gallery')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'gallery'
                ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                : 'text-[#5C6A65] dark:text-[#9AA9A3]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Ver 24 tarjetas creadas</span>
          </button>
        </div>
      </div>

      {errorNotice && (
        <div
          role="alert"
          className="rounded-2xl p-4 bg-[#9B2C2C]/10 border border-[#9B2C2C]/30 text-sm text-[#7F1D1D] dark:text-[#FCA5A5]"
        >
          {errorNotice}
        </div>
      )}
      {statusMessage && (
        <div className="rounded-2xl p-4 bg-[#16423C]/10 border border-[#16423C]/30 text-sm text-[#16423C] dark:bg-[#34D399]/10 dark:border-[#34D399]/30 dark:text-[#34D399]">
          {statusMessage}
        </div>
      )}

      {viewMode === 'gallery' ? (
        <section
          aria-label="Galería de las 24 tarjetas precreadas"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {days.map((item) => {
            const tpl =
              CARD_TEMPLATES.find((t) => t.id === item.templateId) ??
              CARD_TEMPLATES[0];
            return (
              <article
                key={item.day}
                className="rounded-2xl p-5 border flex flex-col justify-between gap-4"
                style={{
                  backgroundColor: tpl.bgHex,
                  borderColor: tpl.borderHex,
                  color: tpl.textHex,
                }}
              >
                <div className="flex items-start gap-4">
                  <img
                    src={item.artworkUrl}
                    alt={`Regalo para ${item.recipientName}`}
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-xl object-cover shrink-0 border"
                    style={{ borderColor: tpl.borderHex }}
                  />
                  <div className="min-w-0 space-y-1">
                    <p
                      className="text-[11px] font-semibold"
                      style={{ color: tpl.accentHex }}
                    >
                      Día {String(item.day).padStart(2, '0')} · {item.recipientName}
                    </p>
                    <h2 className="font-display text-base font-bold leading-snug">
                      {item.title}
                    </h2>
                    <p
                      className="text-xs line-clamp-3 leading-relaxed"
                      style={{ color: tpl.mutedHex }}
                    >
                      “{item.personalMessage}”
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-black/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      onSelectDayNum(item.day);
                      setViewMode('editor');
                    }}
                    className="flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: tpl.surfaceHex,
                      color: tpl.textHex,
                      border: `1px solid ${tpl.borderHex}`,
                    }}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      clearNotices();
                      try {
                        await downloadAdventCardPng(item, tpl);
                        setStatusMessage(
                          `Tarjeta del día ${item.day} exportada en PNG.`
                        );
                      } catch {
                        setErrorNotice('Error al exportar la tarjeta.');
                      }
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: tpl.accentHex,
                      color: '#FFFFFF',
                    }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PNG</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form Controls */}
          <div className="lg:col-span-7 space-y-6 rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Ventana de Adviento
                </span>
                <select
                  value={selectedDayNum}
                  onChange={(e) => onSelectDayNum(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
                >
                  {days.map((d) => (
                    <option key={d.day} value={d.day}>
                      Día {String(d.day).padStart(2, '0')} — {d.recipientName}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Nombre del ser querido
                </span>
                <input
                  type="text"
                  value={currentDay.recipientName}
                  onChange={(e) =>
                    onUpdateDay(currentDay.day, {
                      recipientName: e.target.value,
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Parentesco o vínculo
                </span>
                <input
                  type="text"
                  value={currentDay.relationship}
                  onChange={(e) =>
                    onUpdateDay(currentDay.day, { relationship: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Perfil (Mujer / Hombre / Familia)
                </span>
                <select
                  value={currentDay.recipientGender}
                  onChange={(e) =>
                    handleProfileChange(
                      e.target.value as RecipientGender,
                      currentDay.recipientAgeGroup
                    )
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
                >
                  <option value="Mujer">Mujer</option>
                  <option value="Hombre">Hombre</option>
                  <option value="Familia / Pareja">Familia / Pareja</option>
                </select>
              </label>

              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Etapa de edad
                </span>
                <select
                  value={currentDay.recipientAgeGroup}
                  onChange={(e) =>
                    handleProfileChange(
                      currentDay.recipientGender,
                      e.target.value as RecipientAgeGroup
                    )
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
                >
                  <option value="Niñez (5-12 años)">Niñez (5-12 años)</option>
                  <option value="Juventud (13-29 años)">
                    Juventud (13-29 años)
                  </option>
                  <option value="Adultez (30-59 años)">
                    Adultez (30-59 años)
                  </option>
                  <option value="Plenitud (60+ años)">
                    Plenitud (60+ años)
                  </option>
                </select>
              </label>
            </div>

            {/* Pre-designed Templates */}
            <div className="space-y-2.5">
              <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE] block">
                Plantillas prediseñadas
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CARD_TEMPLATES.map((tpl) => {
                  const selected = tpl.id === currentDay.templateId;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        onUpdateDay(currentDay.day, {
                          templateId: tpl.id as CardTemplateId,
                        })
                      }
                      className={`min-h-[56px] p-3 rounded-xl text-left border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#16423C] ring-2 ring-[#16423C]/20 dark:border-[#F59E0B] dark:ring-[#F59E0B]/20'
                          : 'border-[#E5E0D5] dark:border-[#283B36]'
                      }`}
                      style={{
                        backgroundColor: tpl.bgHex,
                        color: tpl.textHex,
                      }}
                    >
                      <p className="text-xs font-bold truncate">{tpl.name}</p>
                      <p
                        className="text-[11px] truncate opacity-80"
                        style={{ color: tpl.mutedHex }}
                      >
                        {tpl.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personalized Message & Reflection */}
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Mensaje personalizado
                </span>
                <textarea
                  rows={3}
                  value={currentDay.personalMessage}
                  onChange={(e) =>
                    onUpdateDay(currentDay.day, {
                      personalMessage: e.target.value,
                    })
                  }
                  className="w-full p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm leading-relaxed"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Reflexión emotiva del día
                </span>
                <textarea
                  rows={2}
                  value={currentDay.reflection}
                  onChange={(e) =>
                    onUpdateDay(currentDay.day, { reflection: e.target.value })
                  }
                  className="w-full p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm leading-relaxed"
                />
              </label>
            </div>

            {/* Pre-generated Portrait Gallery */}
            <div className="pt-4 border-t border-[#ECE7DD] dark:border-[#243631] space-y-3">
              <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE] block">
                Ilustraciones incluidas (Mujeres, Hombres, Niñez y Mayores)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CURATED_PORTRAITS.map((art) => {
                  const selected = currentDay.artworkUrl === art.url;
                  return (
                    <button
                      key={art.label}
                      type="button"
                      onClick={() =>
                        onUpdateDay(currentDay.day, { artworkUrl: art.url })
                      }
                      className={`relative rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                        selected
                          ? 'border-[#16423C] ring-2 ring-[#16423C]/25 dark:border-[#F59E0B]'
                          : 'border-[#E5E0D5] dark:border-[#283B36]'
                      }`}
                    >
                      <img
                        src={art.url}
                        alt={art.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-24 object-cover"
                      />
                      {selected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#16423C] text-white dark:bg-[#F59E0B] dark:text-[#0D1514] flex items-center justify-center">
                          <Check className="w-3 h-3" />
                        </span>
                      )}
                      <p className="p-1.5 text-[11px] font-medium truncate">
                        {art.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Preview & High-Res Export */}
          <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
            <div
              className="rounded-3xl p-6 sm:p-8 border shadow-sm space-y-5"
              style={{
                backgroundColor: currentTemplate.bgHex,
                borderColor: currentTemplate.borderHex,
                color: currentTemplate.textHex,
              }}
            >
              <div className="text-center space-y-1">
                <p
                  className="text-[11px] font-semibold tracking-wide"
                  style={{ color: currentTemplate.accentHex }}
                >
                  LUMIERE ADVIENTO · DÍA {String(currentDay.day).padStart(2, '0')}
                </p>
                <h2 className="font-display text-2xl font-bold">
                  {currentDay.title}
                </h2>
              </div>

              <div
                className="aspect-square max-w-[260px] mx-auto rounded-2xl overflow-hidden border"
                style={{ borderColor: currentTemplate.borderHex }}
              >
                <img
                  src={currentDay.artworkUrl}
                  alt={`Tarjeta para ${currentDay.recipientName}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="text-center space-y-3">
                <p
                  className="text-xs font-medium"
                  style={{ color: currentTemplate.mutedHex }}
                >
                  Para {currentDay.recipientName} · {currentDay.relationship}
                </p>
                <p className="font-display text-lg leading-relaxed">
                  “{currentDay.personalMessage}”
                </p>
              </div>

              <div
                className="rounded-2xl p-4 border text-center"
                style={{
                  backgroundColor: currentTemplate.surfaceHex,
                  borderColor: currentTemplate.borderHex,
                }}
              >
                <p
                  className="text-[11px] font-semibold mb-1"
                  style={{ color: currentTemplate.accentHex }}
                >
                  Reflexión y bienestar
                </p>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: currentTemplate.mutedHex }}
                >
                  {currentDay.reflection}
                </p>
              </div>
            </div>

            <div className="rounded-2xl p-4 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-3">
              <button
                type="button"
                onClick={async () => {
                  clearNotices();
                  try {
                    await downloadAdventCardPng(currentDay, currentTemplate);
                    setStatusMessage('Imagen PNG de alta calidad descargada.');
                  } catch {
                    setErrorNotice('Error al exportar la tarjeta.');
                  }
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar Tarjeta Alta Calidad (PNG)</span>
              </button>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'whatsapp', label: 'WhatsApp' },
                    { id: 'x', label: 'X / Twitter' },
                    { id: 'facebook', label: 'Facebook' },
                  ] as const
                ).map((net) => (
                  <button
                    key={net.id}
                    type="button"
                    onClick={() =>
                      void shareAdventCard(net.id, currentDay, currentTemplate)
                    }
                    className="min-h-[42px] px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] hover:border-[#16423C] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{net.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
