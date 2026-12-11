import React from 'react';
import { Calendar, Heart, Palette, Sparkles } from 'lucide-react';
import { ActiveView } from '../types/advent';

interface NavbarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenToday: () => void;
  currentDayLabel: string;
}

/**
 * Top navigation bar adhering strictly to the 3-zone contract:
 * Brand Wordmark — 4 Concise Nav Links — 1 Primary Action.
 * Includes an ergonomic bottom tab bar on mobile viewports.
 */
export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  onOpenToday,
  currentDayLabel,
}) => {
  const navItems: Array<{ id: ActiveView; label: string; icon: React.ReactNode }> = [
    { id: 'calendar', label: 'Calendario', icon: <Calendar className="w-5 h-5" /> },
    { id: 'customizer', label: 'Tarjetas', icon: <Palette className="w-5 h-5" /> },
    { id: 'wellness', label: 'Bienestar', icon: <Heart className="w-5 h-5" /> },
    { id: 'farewell', label: '31 de Diciembre', icon: <Sparkles className="w-5 h-5" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 dark:bg-[#0D1514]/95 border-b border-[#E5E0D5] dark:border-[#1E2E2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#16423C] dark:text-[#F3F5F4] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16423C] dark:focus-visible:outline-[#F59E0B] cursor-pointer"
          >
            Lumiere Adviento
          </button>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16423C] dark:focus-visible:outline-[#F59E0B] ${
                    isActive
                      ? 'border-[#16423C] text-[#16423C] dark:border-[#F59E0B] dark:text-[#F59E0B]'
                      : 'border-transparent text-[#52605C] hover:text-[#1A2421] dark:text-[#A3B3AE] dark:hover:text-[#F3F5F4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenToday}
              className="px-4 py-2 min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold bg-[#16423C] text-white hover:bg-[#1E5951] dark:bg-[#F59E0B] dark:text-[#0D1514] dark:hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#16423C] dark:focus-visible:outline-[#F59E0B]"
            >
              {currentDayLabel}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar (Thumb Zone, <= 15% viewport height) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F5]/95 dark:bg-[#0D1514]/95 border-t border-[#E5E0D5] dark:border-[#1E2E2A]"
      >
        <div className="grid grid-cols-4 h-16">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#16423C] dark:text-[#F59E0B]'
                    : 'text-[#5C6A65] dark:text-[#96A7A1]'
                }`}
              >
                {item.icon}
                <span className="text-[11px] font-medium whitespace-nowrap truncate max-w-[78px]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
