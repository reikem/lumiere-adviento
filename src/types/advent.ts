/**
 * Core domain types for Lumiere Adviento.
 */

export type ThemePreference = 'system' | 'light' | 'dark';

export type ActiveView = 'calendar' | 'customizer' | 'wellness' | 'farewell';

export type RecipientGender = 'Mujer' | 'Hombre' | 'Familia / Pareja';

export type RecipientAgeGroup =
  | 'Niñez (5-12 años)'
  | 'Juventud (13-29 años)'
  | 'Adultez (30-59 años)'
  | 'Plenitud (60+ años)';

export type CardTemplateId =
  | 'botanica-dorada'
  | 'noche-nordica'
  | 'hogar-escarlata'
  | 'brisa-invernal'
  | 'calido-pergamino';

export interface CardTemplate {
  id: CardTemplateId;
  name: string;
  subtitle: string;
  bgHex: string;
  surfaceHex: string;
  accentHex: string;
  textHex: string;
  mutedHex: string;
  borderHex: string;
  patternImage?: string;
}

export type HealthCategory =
  | 'Cuerpo y Energía'
  | 'Mente y Calma'
  | 'Vínculos y Amor'
  | 'Propósito y Gratitud';

export interface AdventDay {
  day: number; // 1 to 24
  title: string;
  reflection: string;
  quoteAuthor: string;
  challengeTitle: string;
  challengeDescription: string;
  healthCategory: HealthCategory;
  recipientName: string;
  recipientGender: RecipientGender;
  recipientAgeGroup: RecipientAgeGroup;
  relationship: string;
  personalMessage: string;
  templateId: CardTemplateId;
  artworkUrl: string;
  opened: boolean;
  openedAt?: string;
  challengeCompleted: boolean;
}

export interface AnnualMilestone {
  id: string;
  month: number; // 1 (Ene) to 12 (Dic)
  title: string;
  category: HealthCategory;
  impactScore: number; // 1 to 10 personal significance
  note: string;
  fromAdventDay?: number;
}

export interface NotificationSettings {
  enabled: boolean;
  reminderHour: string; // "09:00"
  includeHealthChallenge: boolean;
  includeLovedOneHint: boolean;
  lastNotifiedDate?: string;
}

export interface PushMessageItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
  dayRef?: number;
  type: 'daily-window' | 'health-challenge' | 'loved-one';
}
