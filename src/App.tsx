import { useCallback, useEffect, useMemo, useState } from 'react';
import { Bell, X } from 'lucide-react';
import { AdventGrid } from './components/AdventGrid';
import { CardCustomizerStudio } from './components/CardCustomizerStudio';
import { GiftRevealModal } from './components/GiftRevealModal';
import { Navbar } from './components/Navbar';
import { SnowfallCanvas } from './components/SnowfallCanvas';
import { WellnessNotificationsView } from './components/WellnessNotificationsView';
import { YearEndFarewellView } from './components/YearEndFarewellView';
import { INITIAL_ADVENT_DAYS, INITIAL_MILESTONES } from './data/adventData';
import {
  ActiveView,
  AdventDay,
  AnnualMilestone,
  NotificationSettings,
  PushMessageItem,
  ThemePreference,
} from './types/advent';
import { festiveAudio } from './utils/festiveAudio';
import {
  BrowserPermissionState,
  getNotificationPermission,
  triggerPushNotification,
} from './utils/notifications';

const STORAGE_KEYS = {
  days: 'lumiere_advent_days_v1',
  milestones: 'lumiere_milestones_v1',
  theme: 'lumiere_theme_v1',
  notifSettings: 'lumiere_notif_settings_v1',
  pushInbox: 'lumiere_push_inbox_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Root application orchestrating the Advent calendar, 3D gift reveal,
 * festive audio/snow ambiance, theme mode (system/manual), push reminders,
 * card customization studio, and December 31st year-end farewell.
 */
export default function App() {
  const now = new Date();
  const isDecember = now.getMonth() === 11;
  const currentDecemberDay = isDecember
    ? Math.min(24, Math.max(1, now.getDate()))
    : 24;
  const isDecember31 = isDecember && now.getDate() === 31;

  const [activeView, setActiveView] = useState<ActiveView>(
    isDecember31 ? 'farewell' : 'calendar'
  );
  const [days, setDays] = useState<AdventDay[]>(() =>
    readStorage(STORAGE_KEYS.days, INITIAL_ADVENT_DAYS)
  );
  const [milestones, setMilestones] = useState<AnnualMilestone[]>(() =>
    readStorage(STORAGE_KEYS.milestones, INITIAL_MILESTONES)
  );
  const [themePref, setThemePref] = useState<ThemePreference>(() =>
    readStorage(STORAGE_KEYS.theme, 'system')
  );
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  const [previewAllUnlocked, setPreviewAllUnlocked] = useState<boolean>(false);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);
  const [musicPlaying, setMusicPlaying] = useState<boolean>(false);
  const [trackIndex, setTrackIndex] = useState<number>(0);

  const [activeModalDayNum, setActiveModalDayNum] = useState<number | null>(
    null
  );
  const [customizerDayNum, setCustomizerDayNum] = useState<number>(
    currentDecemberDay
  );

  const [permissionState, setPermissionState] =
    useState<BrowserPermissionState>(() => getNotificationPermission());

  const [notificationSettings, setNotificationSettings] =
    useState<NotificationSettings>(() =>
      readStorage(STORAGE_KEYS.notifSettings, {
        enabled: true,
        reminderHour: '09:00',
        includeHealthChallenge: true,
        includeLovedOneHint: true,
      })
    );

  const [pushInbox, setPushInbox] = useState<PushMessageItem[]>(() =>
    readStorage(STORAGE_KEYS.pushInbox, [
      {
        id: 'seed-1',
        title: `Tu sorpresa del día ${currentDecemberDay} te espera`,
        body: `Hoy es un gran momento para abrir la ventana ${currentDecemberDay}, respirar con calma y dedicar unas palabras a quien amas.`,
        timestamp: 'Hoy · 09:00',
        read: false,
        dayRef: currentDecemberDay,
        type: 'daily-window',
      },
      {
        id: 'seed-2',
        title: 'Desafío de bienestar activo',
        body: 'Recuerda completar tu micro-hábito saludable del día para sumarlo a tu resumen del 31 de diciembre.',
        timestamp: 'Ayer · 18:30',
        read: true,
        dayRef: Math.max(1, currentDecemberDay - 1),
        type: 'health-challenge',
      },
    ])
  );

  const [activeToast, setActiveToast] = useState<PushMessageItem | null>(null);

  // Sync system color scheme changes
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark =
    themePref === 'dark' || (themePref === 'system' && systemDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Persist user data
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.days, JSON.stringify(days));
  }, [days]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.milestones,
      JSON.stringify(milestones)
    );
  }, [milestones]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(themePref));
  }, [themePref]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.notifSettings,
      JSON.stringify(notificationSettings)
    );
  }, [notificationSettings]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEYS.pushInbox,
      JSON.stringify(pushInbox)
    );
  }, [pushInbox]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      festiveAudio.stop();
    };
  }, []);

  const activeModalDay = useMemo(
    () => days.find((d) => d.day === activeModalDayNum) ?? null,
    [days, activeModalDayNum]
  );

  const handleToggleMusic = () => {
    if (musicPlaying) {
      festiveAudio.stop();
      setMusicPlaying(false);
    } else {
      festiveAudio.start(trackIndex);
      setMusicPlaying(true);
    }
  };

  const handleSelectTrack = (idx: number) => {
    setTrackIndex(idx);
    festiveAudio.setTrack(idx);
  };

  const handleMarkOpened = useCallback((dayNum: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.day === dayNum
          ? { ...d, opened: true, openedAt: new Date().toISOString() }
          : d
      )
    );
  }, []);

  const handleToggleChallenge = useCallback((dayNum: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.day === dayNum
          ? { ...d, challengeCompleted: !d.challengeCompleted }
          : d
      )
    );
  }, []);

  const handleUpdateDay = useCallback(
    (dayNum: number, patch: Partial<AdventDay>) => {
      setDays((prev) =>
        prev.map((d) => (d.day === dayNum ? { ...d, ...patch } : d))
      );
    },
    []
  );

  const handleAddMilestone = useCallback(
    (milestone: Omit<AnnualMilestone, 'id'>) => {
      const item: AnnualMilestone = {
        ...milestone,
        id: `m-${Date.now()}`,
      };
      setMilestones((prev) => [item, ...prev]);
    },
    []
  );

  const handleRemoveMilestone = useCallback((id: string) => {
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const dispatchPersonalizedPush = useCallback(
    (dayRef: number) => {
      const dayData = days.find((d) => d.day === dayRef) ?? days[0];
      const parts: string[] = [
        `Tu ventana del ${dayData.day} de diciembre («${dayData.title}») está lista.`,
      ];
      if (notificationSettings.includeHealthChallenge) {
        parts.push(`Desafío de hoy: ${dayData.challengeTitle}.`);
      }
      if (notificationSettings.includeLovedOneHint) {
        parts.push(`Dedicatoria preparada para ${dayData.recipientName}.`);
      }

      const title = `Lumiere Adviento · Día ${dayData.day}`;
      const body = parts.join(' ');
      const timeStr = new Date().toLocaleTimeString('es-ES', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newItem: PushMessageItem = {
        id: `push-${Date.now()}`,
        title,
        body,
        timestamp: `Hoy · ${timeStr}`,
        read: false,
        dayRef: dayData.day,
        type: 'daily-window',
      };

      setPushInbox((prev) => [newItem, ...prev.slice(0, 19)]);
      setActiveToast(newItem);
      triggerPushNotification(title, body);
    },
    [days, notificationSettings]
  );

  // Scheduled daily check when reminder hour passes (no arrival popup on initial mount unless scheduled)
  useEffect(() => {
    if (!notificationSettings.enabled) return;
    const todayKey = new Date().toISOString().slice(0, 10);
    if (notificationSettings.lastNotifiedDate === todayKey) return;

    const timer = window.setTimeout(() => {
      const currentHm = new Date().toTimeString().slice(0, 5);
      if (currentHm >= notificationSettings.reminderHour) {
        setNotificationSettings((prev) => ({
          ...prev,
          lastNotifiedDate: todayKey,
        }));
        dispatchPersonalizedPush(currentDecemberDay);
      }
    }, 11000);

    return () => clearTimeout(timer);
  }, [
    notificationSettings.enabled,
    notificationSettings.reminderHour,
    notificationSettings.lastNotifiedDate,
    currentDecemberDay,
    dispatchPersonalizedPush,
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1A2421] dark:bg-[#0D1514] dark:text-[#F3F5F4] transition-colors duration-200 pb-20 md:pb-8">
      <SnowfallCanvas enabled={snowEnabled} isDark={isDark} />

      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        onOpenToday={() => setActiveModalDayNum(currentDecemberDay)}
        currentDayLabel={`Abrir Dic ${String(currentDecemberDay).padStart(
          2,
          '0'
        )}`}
      />

      {/* Non-intrusive In-App Push Notification Toast */}
      {activeToast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-40 rounded-2xl p-4 bg-white dark:bg-[#15201E] border border-[#16423C]/30 dark:border-[#F59E0B]/40 shadow-xl flex items-start gap-3"
        >
          <Bell className="w-5 h-5 text-[#16423C] dark:text-[#F59E0B] shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-[#1A2421] dark:text-[#F3F5F4]">
              {activeToast.title}
            </p>
            <p className="text-xs text-[#52605C] dark:text-[#A3B3AE] mt-0.5 leading-relaxed">
              {activeToast.body}
            </p>
            {activeToast.dayRef && (
              <button
                type="button"
                onClick={() => {
                  setActiveModalDayNum(activeToast.dayRef!);
                  setActiveToast(null);
                }}
                className="mt-2 text-xs font-semibold text-[#16423C] dark:text-[#F59E0B] hover:underline cursor-pointer"
              >
                Abrir sorpresa →
              </button>
            )}
          </div>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => setActiveToast(null)}
            className="min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center text-[#6B7873] hover:text-[#1A2421] dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {activeView === 'calendar' && (
          <AdventGrid
            days={days}
            currentDecemberDay={currentDecemberDay}
            previewAllUnlocked={previewAllUnlocked}
            onTogglePreviewUnlock={() =>
              setPreviewAllUnlocked((prev) => !prev)
            }
            onSelectDay={(item) => setActiveModalDayNum(item.day)}
            themePref={themePref}
            onChangeTheme={setThemePref}
            musicPlaying={musicPlaying}
            onToggleMusic={handleToggleMusic}
            trackIndex={trackIndex}
            onSelectTrack={handleSelectTrack}
            snowEnabled={snowEnabled}
            onToggleSnow={() => setSnowEnabled((prev) => !prev)}
          />
        )}

        {activeView === 'customizer' && (
          <CardCustomizerStudio
            days={days}
            selectedDayNum={customizerDayNum}
            onSelectDayNum={setCustomizerDayNum}
            onUpdateDay={handleUpdateDay}
          />
        )}

        {activeView === 'wellness' && (
          <WellnessNotificationsView
            days={days}
            onToggleChallenge={handleToggleChallenge}
            notificationSettings={notificationSettings}
            onUpdateSettings={(patch) =>
              setNotificationSettings((prev) => ({ ...prev, ...patch }))
            }
            permissionState={permissionState}
            onPermissionChange={setPermissionState}
            pushInbox={pushInbox}
            onSendTestPush={() => dispatchPersonalizedPush(currentDecemberDay)}
            onMarkPushRead={(id) =>
              setPushInbox((prev) =>
                prev.map((m) => (m.id === id ? { ...m, read: true } : m))
              )
            }
            onOpenDay={(dayNum) => setActiveModalDayNum(dayNum)}
          />
        )}

        {activeView === 'farewell' && (
          <YearEndFarewellView
            days={days}
            milestones={milestones}
            onAddMilestone={handleAddMilestone}
            onRemoveMilestone={handleRemoveMilestone}
          />
        )}
      </main>

      <footer className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-[#E5E0D5] dark:border-[#1E2E2A] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7873] dark:text-[#9AA9A3]">
        <p>Lumiere Adviento · Bienestar, gratitud y detalles personalizados</p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setActiveView('farewell')}
            className="hover:text-[#16423C] dark:hover:text-[#F59E0B] transition-colors cursor-pointer"
          >
            Ver Despedida 31 de diciembre
          </button>
        </div>
      </footer>

      <GiftRevealModal
        dayItem={activeModalDay}
        onClose={() => setActiveModalDayNum(null)}
        onMarkOpened={handleMarkOpened}
        onToggleChallenge={handleToggleChallenge}
        onOpenCustomizer={(dayNum) => {
          setActiveModalDayNum(null);
          setCustomizerDayNum(dayNum);
          setActiveView('customizer');
        }}
      />
    </div>
  );
}
