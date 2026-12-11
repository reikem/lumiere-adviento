import React, { useState } from 'react';
import {
  CheckCircle2,
  Gift,
  Lock,
  Monitor,
  Moon,
  Music,
  Pause,
  Play,
  Snowflake,
  Sun,
  Unlock,
} from 'lucide-react';
import { GENERATED_ASSETS } from '../data/adventData';
import { AdventDay, ThemePreference } from '../types/advent';
import { HOLIDAY_TRACKS } from '../utils/festiveAudio';

interface AdventGridProps {
  days: AdventDay[];
  currentDecemberDay: number;
  previewAllUnlocked: boolean;
  onTogglePreviewUnlock: () => void;
  onSelectDay: (day: AdventDay) => void;
  themePref: ThemePreference;
  onChangeTheme: (pref: ThemePreference) => void;
  musicPlaying: boolean;
  onToggleMusic: () => void;
  trackIndex: number;
  onSelectTrack: (idx: number) => void;
  snowEnabled: boolean;
  onToggleSnow: () => void;
}

/**
 * Main Advent Calendar home screen:
 * - Warm hearth editorial hero banner
 * - Workspace control strip (Theme, Holiday Music, Snowfall, Date Unlock Preview)
 * - 24 tactile Advent doors with broken-window glass shatter styling on past days
 */
export const AdventGrid: React.FC<AdventGridProps> = ({
  days,
  currentDecemberDay,
  previewAllUnlocked,
  onTogglePreviewUnlock,
  onSelectDay,
  themePref,
  onChangeTheme,
  musicPlaying,
  onToggleMusic,
  trackIndex,
  onSelectTrack,
  snowEnabled,
  onToggleSnow,
}) => {
  const [shatteringDay, setShatteringDay] = useState<number | null>(null);
  const openedCount = days.filter((d) => d.opened).length;
  const completedCount = days.filter((d) => d.challengeCompleted).length;

  const handleDayClick = (item: AdventDay, isPastDay: boolean) => {
    if (isPastDay) {
      setShatteringDay(item.day);
      window.setTimeout(() => {
        setShatteringDay((prev) => (prev === item.day ? null : prev));
        onSelectDay(item);
      }, 280);
      return;
    }
    onSelectDay(item);
  };

  return (
    <div className="space-y-8">
      {/* Hero Split Banner */}
      <section className="rounded-3xl overflow-hidden border border-[#E5E0D5] dark:border-[#1E2E2A] bg-white dark:bg-[#15201E] grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
              Temporada de Adviento · Bienestar diario · Regalos personalizados
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] font-bold text-[#1A2421] dark:text-[#F3F5F4] text-balance">
              Un regalo diario de calma, gratitud y salud para quienes amas
            </h1>
            <p className="text-base leading-relaxed text-[#4C5A55] dark:text-[#B5C2BD] max-w-2xl">
              Abre cada ventana de diciembre para descubrir una caja de regalo en
              3D, escuchar música navideña, cumplir un micro-desafío saludable y
              dedicar una tarjeta personalizada a cada ser querido.
            </p>
          </div>

          {/* Unboxed clean metrics strip */}
          <div className="pt-4 border-t border-[#ECE7DD] dark:border-[#22322E] grid grid-cols-3 gap-4">
            <div>
              <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
                Ventanas abiertas
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#16423C] dark:text-[#F59E0B] mt-0.5">
                {openedCount}/24
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
                Desafíos saludables
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#1A2421] dark:text-[#F3F5F4] mt-0.5">
                {completedCount}/24
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
                Día actual
              </p>
              <p className="font-mono-tabular text-2xl font-semibold text-[#9B2C2C] dark:text-[#34D399] mt-0.5">
                Dic {String(currentDecemberDay).padStart(2, '0')}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full bg-[#192824]">
          <img
            src={GENERATED_ASSETS.heroHearth}
            alt="Hogar invernal acogedor junto a la chimenea con regalos de Adviento envueltos"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent flex items-end p-6">
            <p className="text-sm text-white/95 font-medium">
              24 sorpresas con reflexión emotiva, música festiva y tarjetas listas para exportar.
            </p>
          </div>
        </div>
      </section>

      {/* Workspace Atmosphere Toolbar (kept out of Top Bar per design contract) */}
      <section
        aria-label="Controles de ambiente y vista"
        className="rounded-2xl border border-[#E5E0D5] dark:border-[#1E2E2A] bg-white dark:bg-[#15201E] p-4 flex flex-wrap items-center justify-between gap-4"
      >
        {/* Festive Music Player Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              musicPlaying
                ? 'bg-[#16423C] text-white dark:bg-[#F59E0B] dark:text-[#0D1514]'
                : 'bg-[#F2EFE9] text-[#1A2421] hover:bg-[#E7E2D8] dark:bg-[#1E2E2A] dark:text-[#F3F5F4] dark:hover:bg-[#273B36]'
            }`}
          >
            {musicPlaying ? (
              <Pause className="w-4 h-4" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            <span>{musicPlaying ? 'Pausar música' : 'Música navideña'}</span>
          </button>

          <div className="flex items-center gap-2">
            <Music className="w-4 h-4 text-[#6B7873] dark:text-[#9AA9A3] shrink-0" />
            <select
              aria-label="Seleccionar melodía navideña"
              value={trackIndex}
              onChange={(e) => onSelectTrack(Number(e.target.value))}
              className="min-h-[42px] px-3 py-2 rounded-xl text-sm bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-[#1A2421] dark:text-[#F3F5F4] cursor-pointer"
            >
              {HOLIDAY_TRACKS.map((track, idx) => (
                <option key={track.id} value={idx}>
                  {track.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Snowfall, Unlock Preview & Theme Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onToggleSnow}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              snowEnabled
                ? 'border-[#16423C] bg-[#16423C]/10 text-[#16423C] dark:border-[#34D399] dark:bg-[#34D399]/10 dark:text-[#34D399]'
                : 'border-[#E5E0D5] dark:border-[#283B36] text-[#52605C] dark:text-[#A3B3AE]'
            }`}
          >
            <Snowflake className="w-4 h-4" />
            <span>{snowEnabled ? 'Nieve activa' : 'Sin nieve'}</span>
          </button>

          <button
            type="button"
            onClick={onTogglePreviewUnlock}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewAllUnlocked
                ? 'border-[#9B2C2C] bg-[#9B2C2C]/10 text-[#9B2C2C] dark:border-[#F59E0B] dark:bg-[#F59E0B]/10 dark:text-[#F59E0B]'
                : 'border-[#E5E0D5] dark:border-[#283B36] text-[#52605C] dark:text-[#A3B3AE]'
            }`}
          >
            {previewAllUnlocked ? (
              <Unlock className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>
              {previewAllUnlocked ? 'Todos los días libres' : 'Según fecha real'}
            </span>
          </button>

          {/* Theme Mode Segmented Control */}
          <div
            role="group"
            aria-label="Modo de color"
            className="flex items-center p-1 rounded-xl bg-[#F2EFE9] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36]"
          >
            {(
              [
                { id: 'system', label: 'Sistema', icon: <Monitor className="w-3.5 h-3.5" /> },
                { id: 'light', label: 'Claro', icon: <Sun className="w-3.5 h-3.5" /> },
                { id: 'dark', label: 'Oscuro', icon: <Moon className="w-3.5 h-3.5" /> },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeTheme(opt.id)}
                className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  themePref === opt.id
                    ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#1F302C] dark:text-[#F3F5F4]'
                    : 'text-[#5C6A65] hover:text-[#1A2421] dark:text-[#9AA9A3] dark:hover:text-white'
                }`}
              >
                {opt.icon}
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 24 Advent Doors Grid */}
      <section aria-label="Ventanas de Adviento">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
            Las 24 Ventanas de Diciembre
          </h2>
          <p className="text-sm text-[#6B7873] dark:text-[#9AA9A3]">
            Toca cualquier ventana disponible para abrir su regalo en 3D
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {days.map((item) => {
            const isPastDay = item.day < currentDecemberDay;
            const isUnlocked =
              previewAllUnlocked || item.day <= currentDecemberDay;
            const isToday = item.day === currentDecemberDay;
            const isShattering = shatteringDay === item.day;

            return (
              <button
                key={item.day}
                type="button"
                disabled={!isUnlocked}
                onClick={() => handleDayClick(item, isPastDay)}
                className={`group relative overflow-hidden text-left rounded-2xl p-4 min-h-[156px] flex flex-col justify-between transition-all duration-200 border ${
                  isShattering ? 'animate-window-shatter' : ''
                } ${
                  !isUnlocked
                    ? 'bg-[#F3F0EA]/70 dark:bg-[#121B19]/70 border-[#E5E0D5] dark:border-[#1B2724] opacity-65 cursor-not-allowed'
                    : isPastDay
                      ? 'bg-[#EDEAE2]/85 dark:bg-[#111B18] border-[#C9C2B2] dark:border-[#2F443E] hover:-translate-y-0.5 cursor-pointer'
                      : item.opened
                        ? 'bg-white dark:bg-[#15201E] border-[#16423C]/40 dark:border-[#34D399]/40 hover:-translate-y-0.5 cursor-pointer'
                        : isToday
                          ? 'bg-[#16423C] text-white border-[#16423C] dark:bg-[#1B3A33] dark:border-[#F59E0B] hover:-translate-y-0.5 cursor-pointer'
                          : 'bg-white dark:bg-[#15201E] border-[#E5E0D5] dark:border-[#243631] hover:border-[#16423C] dark:hover:border-[#F59E0B] hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                {/* Broken glass window crack & floating shards overlay for past days */}
                {isPastDay && (
                  <svg
                    viewBox="0 0 180 160"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-full h-full opacity-70 dark:opacity-55 transition-transform duration-300 group-hover:scale-[1.03]"
                    preserveAspectRatio="none"
                  >
                    {/* Shatter impact hole & glass shards */}
                    <polygon
                      points="118,28 142,14 156,36 132,52"
                      className="fill-[#FAF8F5] dark:fill-[#09100E] stroke-[#8C8474] dark:stroke-[#5E7A70] animate-shard-hover"
                      strokeWidth="1.2"
                    />
                    <polygon
                      points="126,56 154,48 164,74 136,76"
                      className="fill-white/45 dark:fill-white/10 stroke-[#9E9686] dark:stroke-[#4F6A61] animate-shard-hover"
                      strokeWidth="1"
                    />
                    <polygon
                      points="96,12 122,22 104,42 84,26"
                      className="fill-white/35 dark:fill-white/10 stroke-[#9E9686] dark:stroke-[#4F6A61]"
                      strokeWidth="1"
                    />
                    {/* Radiating glass cracks */}
                    <path
                      d="M132 34 L82 6 M132 34 L62 48 L20 38 M132 34 L98 84 L74 138 M132 34 L176 22 M132 34 L174 96 M104 42 L58 92 L14 114"
                      fill="none"
                      className="stroke-[#7E7667]/75 dark:stroke-[#82A096]/65"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Fine secondary fracture lines */}
                    <path
                      d="M62 48 L48 72 M98 84 L128 118 M82 6 L72 26"
                      fill="none"
                      className="stroke-[#7E7667]/45 dark:stroke-[#82A096]/40"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <span
                    className={`font-display text-2xl font-bold tabular-nums ${
                      isToday && !item.opened
                        ? 'text-[#FDE68A]'
                        : isPastDay
                          ? 'text-[#5A645F] dark:text-[#98ABA4]'
                          : item.opened
                            ? 'text-[#16423C] dark:text-[#34D399]'
                            : 'text-[#1A2421] dark:text-[#F3F5F4]'
                    }`}
                  >
                    {String(item.day).padStart(2, '0')}
                  </span>

                  {!isUnlocked ? (
                    <Lock className="w-4 h-4 text-[#8B9691]" />
                  ) : item.challengeCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-[#16423C] dark:text-[#34D399]" />
                  ) : (
                    <Gift
                      className={`w-4 h-4 ${
                        isToday && !item.opened
                          ? 'text-[#FDE68A]'
                          : isPastDay
                            ? 'text-[#7B6D5C] dark:text-[#D4A656]'
                            : 'text-[#9B2C2C] dark:text-[#F59E0B]'
                      }`}
                    />
                  )}
                </div>

                <div className="relative z-10 space-y-1 mt-3">
                  <p
                    className={`text-xs font-medium truncate ${
                      isToday && !item.opened
                        ? 'text-emerald-100'
                        : 'text-[#6B7873] dark:text-[#9AA9A3]'
                    }`}
                  >
                    Para {item.recipientName}
                  </p>
                  <p
                    className={`text-sm font-semibold line-clamp-2 leading-snug ${
                      isToday && !item.opened
                        ? 'text-white'
                        : 'text-[#1A2421] dark:text-[#F3F5F4]'
                    }`}
                  >
                    {item.opened || isUnlocked
                      ? item.title
                      : `Disponible el ${item.day} de dic`}
                  </p>
                </div>

                <div
                  className={`relative z-10 mt-3 pt-2 border-t text-[11px] flex items-center justify-between ${
                    isToday && !item.opened
                      ? 'border-white/20 text-emerald-100'
                      : 'border-[#DED8CB] dark:border-[#22322E] text-[#6B7873] dark:text-[#9AA9A3]'
                  }`}
                >
                  <span>
                    {!isUnlocked
                      ? 'Bloqueado'
                      : isPastDay
                        ? item.opened
                          ? 'Ventana rota · Abierto'
                          : 'Día pasado · Romper'
                        : item.opened
                          ? 'Abierto'
                          : isToday
                            ? 'Sorpresa de hoy'
                            : 'Listo para abrir'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
