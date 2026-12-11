import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  HeartHandshake,
  Palette,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { CARD_TEMPLATES } from '../data/adventData';
import { AdventDay } from '../types/advent';
import { downloadAdventCardPng, shareAdventCard } from '../utils/cardExporter';
import { festiveAudio } from '../utils/festiveAudio';
import { GiftBox3D } from './GiftBox3D';

interface GiftRevealModalProps {
  dayItem: AdventDay | null;
  onClose: () => void;
  onMarkOpened: (dayNum: number) => void;
  onToggleChallenge: (dayNum: number) => void;
  onOpenCustomizer: (dayNum: number) => void;
}

/**
 * Interactive 3D Gift Opening & Daily Surprise Modal.
 * Plays the 3D lid reveal + chime, unlocks the daily reflection, wellness challenge,
 * and exportable personalized greeting card.
 */
export const GiftRevealModal: React.FC<GiftRevealModalProps> = ({
  dayItem,
  onClose,
  onMarkOpened,
  onToggleChallenge,
  onOpenCustomizer,
}) => {
  const [boxOpen, setBoxOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (dayItem) {
      setBoxOpen(dayItem.opened);
      setFeedback(null);
      setImgError(false);
    }
  }, [dayItem]);

  if (!dayItem) return null;

  const template =
    CARD_TEMPLATES.find((t) => t.id === dayItem.templateId) ?? CARD_TEMPLATES[0];

  const handleOpenGift = () => {
    const nextState = !boxOpen;
    setBoxOpen(nextState);
    if (nextState) {
      festiveAudio.playGiftOpenChime();
      if (!dayItem.opened) {
        onMarkOpened(dayItem.day);
      }
    }
  };

  const handleDownloadPng = async () => {
    setExporting(true);
    setFeedback(null);
    try {
      await downloadAdventCardPng(dayItem, template);
      setFeedback('Tarjeta exportada en alta calidad (PNG).');
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : 'No se pudo exportar la imagen.'
      );
    } finally {
      setExporting(false);
    }
  };

  const handleShare = async (
    platform: 'native' | 'whatsapp' | 'x' | 'facebook'
  ) => {
    const res = await shareAdventCard(platform, dayItem, template);
    setFeedback(res.message);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Sorpresa del día ${dayItem.day}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65"
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#FAF8F5] dark:bg-[#121C19] border border-[#E5E0D5] dark:border-[#243631] shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[#FAF8F5]/95 dark:bg-[#121C19]/95 border-b border-[#E5E0D5] dark:border-[#243631]">
          <div>
            <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
              Día {String(dayItem.day).padStart(2, '0')} de diciembre · Para{' '}
              {dayItem.recipientName}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
              {dayItem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar sorpresa"
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center bg-[#EFECE5] dark:bg-[#1E2E2A] text-[#1A2421] dark:text-[#F3F5F4] hover:bg-[#E2DDD3] dark:hover:bg-[#293F39] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two-column Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-5 sm:p-8">
          {/* Left Column: 3D Gift Box Animation */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="h-[320px] sm:h-[380px]">
              <GiftBox3D
                isOpen={boxOpen}
                onToggleOpen={handleOpenGift}
                boxColor={
                  template.id === 'hogar-escarlata' ? '#6D1D24' : '#1B4D3E'
                }
                ribbonColor="#D4AF37"
              />
            </div>

            <button
              type="button"
              onClick={handleOpenGift}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 bg-[#16423C] text-white hover:bg-[#1D564E] dark:bg-[#F59E0B] dark:text-[#0D1514] dark:hover:bg-[#FBBF24] transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {boxOpen
                  ? 'Cerrar caja de regalo 3D'
                  : 'Abrir regalo sorpresa en 3D'}
              </span>
            </button>

            {/* Daily Wellness Challenge */}
            <div className="rounded-2xl p-5 bg-white dark:bg-[#172521] border border-[#E5E0D5] dark:border-[#243631] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#16423C] dark:text-[#34D399]">
                  Desafío de salud · {dayItem.healthCategory}
                </span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#1A2421] dark:text-[#F3F5F4]">
                {dayItem.challengeTitle}
              </h3>
              <p className="text-sm leading-relaxed text-[#4C5A55] dark:text-[#B5C2BD]">
                {dayItem.challengeDescription}
              </p>
              <button
                type="button"
                onClick={() => onToggleChallenge(dayItem.day)}
                className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  dayItem.challengeCompleted
                    ? 'bg-[#16423C]/12 text-[#16423C] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                    : 'bg-[#F2EFE9] text-[#1A2421] hover:bg-[#E7E2D8] dark:bg-[#21332E] dark:text-[#F3F5F4] dark:hover:bg-[#2B423B]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {dayItem.challengeCompleted
                    ? 'Desafío cumplido y sumado a tu año'
                    : 'Marcar desafío como cumplido'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Column: Revealed Reflection & Personalized Card */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {!boxOpen ? (
              <div className="flex-1 rounded-2xl border border-[#E5E0D5] dark:border-[#243631] bg-white dark:bg-[#172521] p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[340px]">
                <HeartHandshake className="w-10 h-10 text-[#9B2C2C] dark:text-[#F59E0B]" />
                <h3 className="font-display text-2xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
                  Tu sorpresa espera dentro de la caja
                </h3>
                <p className="text-sm text-[#52605C] dark:text-[#A3B3AE] max-w-md leading-relaxed">
                  Toca la caja en 3D o presiona «Abrir regalo sorpresa en 3D» para
                  revelar la reflexión del día y la tarjeta personalizada para{' '}
                  <strong className="text-[#1A2421] dark:text-white">
                    {dayItem.recipientName}
                  </strong>
                  .
                </p>
              </div>
            ) : (
              <>
                {/* Emotive Reflection */}
                <div className="rounded-2xl p-6 bg-white dark:bg-[#172521] border border-[#E5E0D5] dark:border-[#243631] space-y-2">
                  <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
                    {dayItem.quoteAuthor} · Día {dayItem.day}
                  </p>
                  <p className="font-display text-lg sm:text-xl leading-relaxed text-[#1A2421] dark:text-[#F3F5F4]">
                    “{dayItem.reflection}”
                  </p>
                </div>

                {/* Personalized Greeting Card Preview */}
                <div
                  className="rounded-2xl p-6 border transition-all"
                  style={{
                    backgroundColor: template.bgHex,
                    borderColor: template.borderHex,
                    color: template.textHex,
                  }}
                >
                  <div className="flex flex-col sm:flex-row gap-5 items-center">
                    <div
                      className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl overflow-hidden shrink-0 border"
                      style={{
                        borderColor: template.borderHex,
                        backgroundColor: template.surfaceHex,
                      }}
                    >
                      {!imgError && dayItem.artworkUrl ? (
                        <img
                          src={dayItem.artworkUrl}
                          alt={`Regalo ilustrado para ${dayItem.recipientName}`}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center p-3 text-center text-xs">
                          Ilustración para {dayItem.recipientName}
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 text-center sm:text-left">
                      <p
                        className="text-xs font-semibold"
                        style={{ color: template.accentHex }}
                      >
                        Para {dayItem.recipientName} · {dayItem.relationship} ·{' '}
                        {dayItem.recipientAgeGroup}
                      </p>
                      <p className="font-display text-lg sm:text-xl leading-relaxed">
                        “{dayItem.personalMessage}”
                      </p>
                      <p
                        className="text-xs"
                        style={{ color: template.mutedHex }}
                      >
                        Plantilla: {template.name}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Bar: Customize, High-Res PNG Export & Social Share */}
                <div className="rounded-2xl p-5 bg-white dark:bg-[#172521] border border-[#E5E0D5] dark:border-[#243631] space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenCustomizer(dayItem.day)}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 bg-[#F2EFE9] text-[#1A2421] hover:bg-[#E7E2D8] dark:bg-[#21332E] dark:text-[#F3F5F4] dark:hover:bg-[#2B423B] transition-colors cursor-pointer"
                    >
                      <Palette className="w-4 h-4" />
                      <span>Personalizar mensaje y plantilla</span>
                    </button>

                    <button
                      type="button"
                      disabled={exporting}
                      onClick={handleDownloadPng}
                      className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] dark:hover:bg-[#FBBF24] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {exporting
                          ? 'Exportando PNG...'
                          : 'Exportar tarjeta (PNG HD)'}
                      </span>
                    </button>
                  </div>

                  <div className="pt-3 border-t border-[#ECE7DD] dark:border-[#243631] flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3] mr-1 flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" />
                      Compartir en redes:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleShare('native')}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF8F5] dark:bg-[#121C19] border border-[#E5E0D5] dark:border-[#2B403A] hover:border-[#16423C] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
                    >
                      Compartir directo
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('whatsapp')}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF8F5] dark:bg-[#121C19] border border-[#E5E0D5] dark:border-[#2B403A] hover:border-[#16423C] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('x')}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF8F5] dark:bg-[#121C19] border border-[#E5E0D5] dark:border-[#2B403A] hover:border-[#16423C] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
                    >
                      X / Twitter
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare('facebook')}
                      className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[#FAF8F5] dark:bg-[#121C19] border border-[#E5E0D5] dark:border-[#2B403A] hover:border-[#16423C] dark:hover:border-[#F59E0B] transition-colors cursor-pointer"
                    >
                      Facebook
                    </button>
                  </div>

                  {feedback && (
                    <p className="text-xs font-medium text-[#16423C] dark:text-[#34D399]">
                      {feedback}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
