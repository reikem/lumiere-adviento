import React, { useState } from 'react';
import {
  Download,
  Film,
  Image as ImageIcon,
  Music,
  Share2,
  Sparkles,
  Wand2,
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
    label: 'Hombre (Joven / Adulto)',
    url: GENERATED_ASSETS.portraitMan,
  },
  {
    label: 'Mayores / Plenitud',
    url: GENERATED_ASSETS.portraitSenior,
  },
  {
    label: 'Hogar Festivo',
    url: GENERATED_ASSETS.heroHearth,
  },
];

/**
 * Full personalization studio for loved ones' messages, pre-designed card templates,
 * Nano Banana 3 bespoke gift artwork (women & men of diverse ages),
 * Lyria holiday soundtrack generation, Gemini Omni Flash video cards, and HD PNG export.
 */
export const CardCustomizerStudio: React.FC<CardCustomizerStudioProps> = ({
  days,
  selectedDayNum,
  onSelectDayNum,
  onUpdateDay,
}) => {
  const currentDay =
    days.find((d) => d.day === selectedDayNum) ?? days[0];
  const currentTemplate =
    CARD_TEMPLATES.find((t) => t.id === currentDay.templateId) ??
    CARD_TEMPLATES[0];

  const [aiTab, setAiTab] = useState<'card' | 'music' | 'video'>('card');
  const [loadingText, setLoadingText] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [loadingMusic, setLoadingMusic] = useState(false);
  const [loadingVideo, setLoadingVideo] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Nano Banana 3 artistic style prompt
  const [artStyle, setArtStyle] = useState(
    'Ilustración acuarela y gouache cálida de estilo editorial navideño'
  );
  const [artTheme, setArtTheme] = useState(
    'Luz dorada de farol, pinos nevados y hogar acogedor'
  );

  // Lyria Music Generation state
  const [musicMood, setMusicMood] = useState(
    'Villancico instrumental cálido con piano, celesta, arpa suave y cascabeles invernales'
  );
  const [lyriaModel, setLyriaModel] = useState<
    'lyria-3-clip-preview' | 'lyria-3-pro-preview'
  >('lyria-3-clip-preview');
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(
    null
  );
  const [generatedLyrics, setGeneratedLyrics] = useState<string | null>(null);

  // Gemini Omni Flash Video Generation state
  const [videoPrompt, setVideoPrompt] = useState(
    'Caja de regalo de terciopelo abriéndose suavemente frente a una chimenea encendida mientras caen copos dorados en cámara lenta, luz cálida cinematográfica.'
  );
  const [videoAspect, setVideoAspect] = useState<'16:9' | '9:16'>('16:9');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(
    null
  );

  const clearNotices = () => {
    setStatusMessage(null);
    setErrorNotice(null);
  };

  const handleGenerateCopy = async () => {
    clearNotices();
    setLoadingText(true);
    try {
      const res = await fetch('/api/gemini/reflection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'daily',
          day: currentDay.day,
          recipientName: currentDay.recipientName,
          recipientProfile: `${currentDay.recipientGender}, ${currentDay.recipientAgeGroup}`,
          relationship: currentDay.relationship,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorNotice(data.hint || data.error || 'No se pudo generar el texto.');
        return;
      }
      onUpdateDay(currentDay.day, {
        reflection: data.reflection || currentDay.reflection,
        personalMessage: data.personalMessage || currentDay.personalMessage,
        challengeTitle: data.challengeTitle || currentDay.challengeTitle,
        challengeDescription:
          data.challengeDescription || currentDay.challengeDescription,
      });
      setStatusMessage(
        `Dedicatoria y desafío redactados para ${currentDay.recipientName}.`
      );
    } catch {
      setErrorNotice('Error de conexión con el servidor.');
    } finally {
      setLoadingText(false);
    }
  };

  const handleGenerateNanoBananaImage = async () => {
    clearNotices();
    setLoadingImage(true);
    try {
      const res = await fetch('/api/gemini/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientName: currentDay.recipientName,
          gender: currentDay.recipientGender,
          ageGroup: currentDay.recipientAgeGroup,
          style: artStyle,
          theme: artTheme,
          aspectRatio: '1:1',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorNotice(
          data.hint || data.error || 'No se pudo generar la ilustración.'
        );
        return;
      }
      if (data.imageDataUrl) {
        onUpdateDay(currentDay.day, { artworkUrl: data.imageDataUrl });
        setStatusMessage(
          'Ilustración creada con Nano Banana 3 y aplicada a la tarjeta.'
        );
      }
    } catch {
      setErrorNotice('Error de conexión al generar la imagen.');
    } finally {
      setLoadingImage(false);
    }
  };

  const handleGenerateMusic = async () => {
    clearNotices();
    setLoadingMusic(true);
    try {
      const res = await fetch('/api/gemini/music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood: musicMood, model: lyriaModel }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorNotice(
          data.hint || data.error || 'No se pudo generar la pista musical.'
        );
        return;
      }
      setGeneratedAudioUrl(data.audioDataUrl);
      setGeneratedLyrics(data.lyrics || null);
      setStatusMessage('Pista musical navideña generada con Lyria.');
    } catch {
      setErrorNotice('Error de conexión con el estudio musical.');
    } finally {
      setLoadingMusic(false);
    }
  };

  const handleGenerateVideo = async () => {
    clearNotices();
    setLoadingVideo(true);
    try {
      const res = await fetch('/api/gemini/video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: videoPrompt,
          aspectRatio: videoAspect,
          duration: '5s',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorNotice(
          data.hint || data.error || 'No se pudo generar el video festivo.'
        );
        return;
      }
      setGeneratedVideoUrl(data.videoDataUrl || data.videoUri || null);
      setStatusMessage('Video navideño generado con Gemini Omni Flash.');
    } catch {
      setErrorNotice('Error de conexión al generar el video.');
    } finally {
      setLoadingVideo(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
            Estudio Creativo · Plantillas · Nano Banana 3 · Lyria · Omni Flash
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
            Personaliza cada tarjeta y regalo
          </h1>
        </div>

        {/* Studio Mode Tabs */}
        <div className="flex items-center p-1 rounded-xl bg-[#EFECE5] dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
          <button
            type="button"
            onClick={() => setAiTab('card')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              aiTab === 'card'
                ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                : 'text-[#5C6A65] dark:text-[#9AA9A3]'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Tarjetas e Imagen</span>
          </button>
          <button
            type="button"
            onClick={() => setAiTab('music')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              aiTab === 'music'
                ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                : 'text-[#5C6A65] dark:text-[#9AA9A3]'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>Música Lyria</span>
          </button>
          <button
            type="button"
            onClick={() => setAiTab('video')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              aiTab === 'video'
                ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                : 'text-[#5C6A65] dark:text-[#9AA9A3]'
            }`}
          >
            <Film className="w-4 h-4" />
            <span>Video Omni</span>
          </button>
        </div>
      </div>

      {/* Feedback / Error Banner */}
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

      {aiTab === 'card' && (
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
                    onUpdateDay(currentDay.day, { recipientName: e.target.value })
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
                    onUpdateDay(currentDay.day, {
                      recipientGender: e.target.value as RecipientGender,
                    })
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
                    onUpdateDay(currentDay.day, {
                      recipientAgeGroup: e.target.value as RecipientAgeGroup,
                    })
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

            {/* Personalized Message & AI Copywriter */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                  Mensaje personalizado
                </span>
                <button
                  type="button"
                  disabled={loadingText}
                  onClick={handleGenerateCopy}
                  className="min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>
                    {loadingText
                      ? 'Escribiendo...'
                      : 'Inspirar dedicatoria con IA'}
                  </span>
                </button>
              </div>

              <textarea
                rows={3}
                value={currentDay.personalMessage}
                onChange={(e) =>
                  onUpdateDay(currentDay.day, { personalMessage: e.target.value })
                }
                className="w-full p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm leading-relaxed"
              />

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

            {/* Artwork Selector + Nano Banana 3 Generator */}
            <div className="pt-4 border-t border-[#ECE7DD] dark:border-[#243631] space-y-4">
              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE] block">
                  Ilustración incluida (Mujeres, Hombres y Familias)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CURATED_PORTRAITS.map((art) => (
                    <button
                      key={art.label}
                      type="button"
                      onClick={() =>
                        onUpdateDay(currentDay.day, { artworkUrl: art.url })
                      }
                      className={`rounded-xl overflow-hidden border text-left transition-all cursor-pointer ${
                        currentDay.artworkUrl === art.url
                          ? 'border-[#16423C] ring-2 ring-[#16423C]/25 dark:border-[#F59E0B]'
                          : 'border-[#E5E0D5] dark:border-[#283B36]'
                      }`}
                    >
                      <img
                        src={art.url}
                        alt={art.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-20 object-cover"
                      />
                      <p className="p-1.5 text-[11px] font-medium truncate">
                        {art.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl p-4 bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#243631] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#9A6B22] dark:text-[#F59E0B]" />
                    <span>Diseñar regalo ilustrado con Nano Banana 3</span>
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={artStyle}
                    onChange={(e) => setArtStyle(e.target.value)}
                    placeholder="Estilo artístico..."
                    className="min-h-[40px] px-3 rounded-lg bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#283B36] text-xs"
                  />
                  <input
                    type="text"
                    value={artTheme}
                    onChange={(e) => setArtTheme(e.target.value)}
                    placeholder="Ambiente festivo..."
                    className="min-h-[40px] px-3 rounded-lg bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#283B36] text-xs"
                  />
                </div>
                <button
                  type="button"
                  disabled={loadingImage}
                  onClick={handleGenerateNanoBananaImage}
                  className="w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#9A6B22] text-white hover:bg-[#82591B] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loadingImage
                    ? 'Generando ilustración con Nano Banana 3...'
                    : `Generar retrato para ${currentDay.recipientGender} (${currentDay.recipientAgeGroup})`}
                </button>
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

      {aiTab === 'music' && (
        <section className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] max-w-3xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
              Compositor Musical Navideño (Lyria)
            </h2>
            <p className="text-sm text-[#52605C] dark:text-[#A3B3AE]">
              Genera clips festivos de 30 segundos (lyria-3-clip-preview) o pistas
              completas (lyria-3-pro-preview) para acompañar tu calendario.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
                Modelo Lyria
              </span>
              <select
                value={lyriaModel}
                onChange={(e) =>
                  setLyriaModel(
                    e.target.value as
                      | 'lyria-3-clip-preview'
                      | 'lyria-3-pro-preview'
                  )
                }
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
              >
                <option value="lyria-3-clip-preview">
                  Lyria Clip (hasta 30s)
                </option>
                <option value="lyria-3-pro-preview">
                  Lyria Pro (pista completa)
                </option>
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
              Estilo e instrumentación deseada
            </span>
            <textarea
              rows={3}
              value={musicMood}
              onChange={(e) => setMusicMood(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
            />
          </label>

          <button
            type="button"
            disabled={loadingMusic}
            onClick={handleGenerateMusic}
            className="min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loadingMusic
              ? 'Componiendo música con Lyria...'
              : 'Generar Banda Sonora Navideña'}
          </button>

          {generatedAudioUrl && (
            <div className="pt-4 border-t border-[#ECE7DD] dark:border-[#243631] space-y-3">
              <audio controls src={generatedAudioUrl} className="w-full" />
              {generatedLyrics && (
                <p className="text-xs text-[#52605C] dark:text-[#A3B3AE] whitespace-pre-wrap">
                  {generatedLyrics}
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {aiTab === 'video' && (
        <section className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] max-w-3xl space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
              Video Postal Navideña (Gemini Omni 1.2 Flash)
            </h2>
            <p className="text-sm text-[#52605C] dark:text-[#A3B3AE]">
              Crea una postal en video en formato panorámico (16:9) o vertical para
              historias móviles (9:16) mediante Interactions API.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {(['16:9', '9:16'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setVideoAspect(ratio)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer ${
                  videoAspect === ratio
                    ? 'border-[#16423C] bg-[#16423C] text-white dark:border-[#F59E0B] dark:bg-[#F59E0B] dark:text-[#0D1514]'
                    : 'border-[#E5E0D5] dark:border-[#283B36] text-[#52605C] dark:text-[#A3B3AE]'
                }`}
              >
                Formato {ratio === '16:9' ? '16:9 Horizontal' : '9:16 Vertical'}
              </button>
            ))}
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#52605C] dark:text-[#A3B3AE]">
              Descripción de la escena festiva
            </span>
            <textarea
              rows={3}
              value={videoPrompt}
              onChange={(e) => setVideoPrompt(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm"
            />
          </label>

          <button
            type="button"
            disabled={loadingVideo}
            onClick={handleGenerateVideo}
            className="min-h-[48px] px-6 py-3 rounded-xl text-sm font-semibold bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loadingVideo
              ? 'Renderizando video con Gemini Omni Flash...'
              : 'Generar Video Navideño'}
          </button>

          {generatedVideoUrl && (
            <div className="pt-4 border-t border-[#ECE7DD] dark:border-[#243631]">
              <video
                controls
                src={generatedVideoUrl}
                className="w-full max-h-[420px] rounded-2xl bg-black"
              />
            </div>
          )}
        </section>
      )}
    </div>
  );
};
