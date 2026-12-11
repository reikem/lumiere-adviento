import React, { useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCircle2,
  Circle,
  HeartPulse,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  AdventDay,
  HealthCategory,
  NotificationSettings,
  PushMessageItem,
} from '../types/advent';
import {
  BrowserPermissionState,
  requestBrowserNotificationPermission,
} from '../utils/notifications';

interface WellnessNotificationsViewProps {
  days: AdventDay[];
  onToggleChallenge: (dayNum: number) => void;
  notificationSettings: NotificationSettings;
  onUpdateSettings: (patch: Partial<NotificationSettings>) => void;
  permissionState: BrowserPermissionState;
  onPermissionChange: (state: BrowserPermissionState) => void;
  pushInbox: PushMessageItem[];
  onSendTestPush: () => void;
  onMarkPushRead: (id: string) => void;
  onOpenDay: (dayNum: number) => void;
}

const CATEGORIES: Array<'Todos' | HealthCategory> = [
  'Todos',
  'Cuerpo y Energía',
  'Mente y Calma',
  'Vínculos y Amor',
  'Propósito y Gratitud',
];

/**
 * Daily Wellness Challenges & Personalized Push Notifications Center.
 * Helps users stay healthy, calm, and motivated throughout December with actionable micro-habits.
 */
export const WellnessNotificationsView: React.FC<
  WellnessNotificationsViewProps
> = ({
  days,
  onToggleChallenge,
  notificationSettings,
  onUpdateSettings,
  permissionState,
  onPermissionChange,
  pushInbox,
  onSendTestPush,
  onMarkPushRead,
  onOpenDay,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'Todos' | HealthCategory
  >('Todos');

  const completedCount = days.filter((d) => d.challengeCompleted).length;
  const completionPct = Math.round((completedCount / days.length) * 100);

  const filteredDays =
    selectedCategory === 'Todos'
      ? days
      : days.filter((d) => d.healthCategory === selectedCategory);

  const handleEnableBrowserPush = async () => {
    const perm = await requestBrowserNotificationPermission();
    onPermissionChange(perm);
    if (perm === 'granted') {
      onUpdateSettings({ enabled: true });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
            Salud Integral · Desafíos Diarios · Recordatorios Push
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1A2421] dark:text-[#F3F5F4]">
            Bienestar y Desafíos de Temporada
          </h1>
        </div>

        <div className="flex items-center gap-6 text-sm">
          <div>
            <span className="text-xs text-[#6B7873] dark:text-[#9AA9A3] block">
              Metas saludables cumplidas
            </span>
            <span className="font-mono-tabular text-xl font-bold text-[#16423C] dark:text-[#34D399]">
              {completedCount}/24 ({completionPct}%)
            </span>
          </div>
        </div>
      </div>

      {/* Push Notification Configuration & Inbox */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-2">
                <BellRing className="w-5 h-5 text-[#16423C] dark:text-[#F59E0B]" />
                <span>Notificaciones Push Personalizadas</span>
              </h2>
              <p className="text-xs leading-relaxed text-[#52605C] dark:text-[#A3B3AE]">
                Recibe un recordatorio diario para abrir tu ventana de Adviento,
                cuidar tu salud y enviar cariño a tus seres queridos.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 py-2 border-b border-[#ECE7DD] dark:border-[#243631]">
              <div>
                <p className="text-sm font-semibold">Estado del navegador</p>
                <p className="text-xs text-[#6B7873] dark:text-[#9AA9A3]">
                  {permissionState === 'granted'
                    ? 'Permiso concedido para notificaciones push'
                    : permissionState === 'denied'
                      ? 'Bloqueadas en el navegador (se muestran aquí dentro)'
                      : permissionState === 'unsupported'
                        ? 'Alertas integradas en la aplicación'
                        : 'Aún no activadas en el navegador'}
                </p>
              </div>
              {permissionState !== 'granted' &&
                permissionState !== 'unsupported' && (
                  <button
                    type="button"
                    onClick={handleEnableBrowserPush}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Activar Push
                  </button>
                )}
            </div>

            <label className="flex items-center justify-between gap-4">
              <span className="text-sm font-medium">Hora del recordatorio diario</span>
              <input
                type="time"
                value={notificationSettings.reminderHour}
                onChange={(e) =>
                  onUpdateSettings({ reminderHour: e.target.value })
                }
                className="min-h-[40px] px-3 rounded-xl bg-[#FAF8F5] dark:bg-[#0D1514] border border-[#E5E0D5] dark:border-[#283B36] text-sm font-mono-tabular"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm">Incluir desafío diario de salud</span>
              <input
                type="checkbox"
                checked={notificationSettings.includeHealthChallenge}
                onChange={(e) =>
                  onUpdateSettings({ includeHealthChallenge: e.target.checked })
                }
                className="w-5 h-5 accent-[#16423C] dark:accent-[#F59E0B]"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <span className="text-sm">Recordar dedicatoria del ser querido</span>
              <input
                type="checkbox"
                checked={notificationSettings.includeLovedOneHint}
                onChange={(e) =>
                  onUpdateSettings({ includeLovedOneHint: e.target.checked })
                }
                className="w-5 h-5 accent-[#16423C] dark:accent-[#F59E0B]"
              />
            </label>

            <button
              type="button"
              onClick={onSendTestPush}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 bg-[#F2EFE9] text-[#1A2421] hover:bg-[#E7E2D8] dark:bg-[#21332E] dark:text-[#F3F5F4] dark:hover:bg-[#2B423B] transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Enviar notificación motivadora ahora</span>
            </button>
          </div>
        </div>

        {/* Recent Push Messages Feed */}
        <div className="lg:col-span-7 rounded-3xl p-6 sm:p-7 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#9B2C2C] dark:text-[#F59E0B]" />
              <span>Bandeja de Mensajes y Recordatorios</span>
            </h2>
            <span className="text-xs text-[#6B7873] dark:text-[#9AA9A3] font-mono-tabular">
              {pushInbox.filter((m) => !m.read).length} sin leer
            </span>
          </div>

          <div className="space-y-3 max-h-[310px] overflow-y-auto pr-1">
            {pushInbox.map((msg) => (
              <div
                key={msg.id}
                onClick={() => onMarkPushRead(msg.id)}
                className={`rounded-2xl p-4 border transition-colors cursor-pointer ${
                  msg.read
                    ? 'bg-[#FAF8F5] dark:bg-[#111A18] border-[#ECE7DD] dark:border-[#20302C]'
                    : 'bg-[#16423C]/5 dark:bg-[#F59E0B]/10 border-[#16423C]/25 dark:border-[#F59E0B]/35'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[#1A2421] dark:text-[#F3F5F4]">
                    {msg.title}
                  </p>
                  <span className="text-[11px] text-[#6B7873] dark:text-[#9AA9A3] whitespace-nowrap font-mono-tabular">
                    {msg.timestamp}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[#4C5A55] dark:text-[#B5C2BD] mt-1">
                  {msg.body}
                </p>
                {msg.dayRef && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenDay(msg.dayRef!);
                    }}
                    className="mt-2 text-xs font-semibold text-[#16423C] dark:text-[#F59E0B] hover:underline cursor-pointer"
                  >
                    Ir a ventana del día {msg.dayRef} →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable 24 Daily Health Challenges */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#1A2421] dark:text-[#F3F5F4] flex items-center gap-2">
            <HeartPulse className="w-6 h-6 text-[#9B2C2C] dark:text-[#34D399]" />
            <span>Desafíos Diarios para tu Salud</span>
          </h2>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[#EFECE5] dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-[#1A2421] shadow-sm dark:bg-[#223530] dark:text-white'
                    : 'text-[#5C6A65] dark:text-[#9AA9A3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDays.map((dayItem) => (
            <article
              key={dayItem.day}
              className="rounded-2xl p-5 bg-white dark:bg-[#15201E] border border-[#E5E0D5] dark:border-[#243631] flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#6B7873] dark:text-[#9AA9A3]">
                  Día {String(dayItem.day).padStart(2, '0')} ·{' '}
                  {dayItem.healthCategory}
                </p>
                <h3 className="font-display text-lg font-bold text-[#1A2421] dark:text-[#F3F5F4]">
                  {dayItem.challengeTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#4C5A55] dark:text-[#B5C2BD]">
                  {dayItem.challengeDescription}
                </p>
              </div>

              <div className="pt-3 border-t border-[#F0ECE3] dark:border-[#22322E] flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleChallenge(dayItem.day)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    dayItem.challengeCompleted
                      ? 'bg-[#16423C]/12 text-[#16423C] dark:bg-[#34D399]/15 dark:text-[#34D399]'
                      : 'bg-[#FAF8F5] dark:bg-[#0D1514] text-[#52605C] dark:text-[#A3B3AE] border border-[#E5E0D5] dark:border-[#283B36]'
                  }`}
                >
                  {dayItem.challengeCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                  <span>
                    {dayItem.challengeCompleted ? 'Completado' : 'Marcar listo'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenDay(dayItem.day)}
                  className="min-h-[40px] px-2.5 text-xs font-medium text-[#16423C] dark:text-[#F59E0B] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Abrir regalo</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
