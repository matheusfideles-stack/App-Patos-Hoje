/**
 * Design system Patos Hoje — cores extraídas da identidade do portal:
 * azul claro #6797c7 (marca), azul profundo #004170, azul médio #2973a2.
 * O modo escuro é projetado (não é inversão simples).
 */
export const palette = {
  brand: '#6797c7',
  brandDeep: '#004170',
  brandMid: '#2973a2',
  urgent: '#C62828',
  urgentDark: '#EF5350',
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryStrong: string;
  onPrimary: string;
  border: string;
  urgent: string;
  onUrgent: string;
  skeleton: string;
  skeletonHighlight: string;
  tabBar: string;
  overlay: string;
  success: string;
  adBadge: string;
}

export const lightColors: ThemeColors = {
  background: '#F6F8FA',
  surface: '#FFFFFF',
  surfaceAlt: '#EDF2F7',
  text: '#1C1C21',
  textSecondary: '#444B54',
  textMuted: '#77808B',
  primary: '#2973A2',
  primaryStrong: '#004170',
  onPrimary: '#FFFFFF',
  border: '#E2E8F0',
  urgent: '#C62828',
  onUrgent: '#FFFFFF',
  skeleton: '#E4E9EF',
  skeletonHighlight: '#F2F5F9',
  tabBar: '#FFFFFF',
  overlay: 'rgba(0, 24, 48, 0.55)',
  success: '#2E7D5B',
  adBadge: '#8A8A8A',
};

export const darkColors: ThemeColors = {
  background: '#0D1117',
  surface: '#161C24',
  surfaceAlt: '#1E2630',
  text: '#E8EDF2',
  textSecondary: '#B8C2CC',
  textMuted: '#7C8791',
  primary: '#6797C7',
  primaryStrong: '#8FB4DB',
  onPrimary: '#0A1622',
  border: '#252E3A',
  urgent: '#EF5350',
  onUrgent: '#1A0505',
  skeleton: '#1E2630',
  skeletonHighlight: '#28323E',
  tabBar: '#12171F',
  overlay: 'rgba(0, 0, 0, 0.6)',
  success: '#4CAF8C',
  adBadge: '#9AA3AC',
};

export const categoryFallbackColor = '#2973A2';
