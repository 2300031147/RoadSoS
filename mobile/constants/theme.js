// Design tokens for the entire app
export const Colors = {
  // Brand
  primary: '#dc2626',
  primaryLight: '#ef4444',
  primaryDark: '#b91c1c',
  primaryGlow: 'rgba(239, 68, 68, 0.25)',

  // Surfaces
  bg: '#0f172a',
  surface: '#1e293b',
  surfaceLight: '#334155',
  surfaceGlass: 'rgba(30, 41, 59, 0.6)',
  surfaceGlassLight: 'rgba(30, 41, 59, 0.4)',
  card: 'rgba(30, 41, 59, 0.6)',
  cardBorder: 'rgba(255, 255, 255, 0.06)',
  cardBorderHover: 'rgba(255, 255, 255, 0.12)',
  inputBg: 'rgba(15, 23, 42, 0.8)',
  inputBorder: 'rgba(255, 255, 255, 0.08)',
  inputBorderFocus: 'rgba(239, 68, 68, 0.4)',

  // Text
  textPrimary: '#ffffff',
  textSecondary: '#e2e8f0',
  textTertiary: '#94a3b8',
  textMuted: '#64748b',
  textDim: '#475569',

  // Status
  success: '#22c55e',
  successBg: 'rgba(34, 197, 94, 0.12)',
  successBorder: 'rgba(34, 197, 94, 0.2)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  warningBorder: 'rgba(245, 158, 11, 0.2)',
  error: '#ef4444',
  errorBg: 'rgba(239, 68, 68, 0.1)',
  errorBorder: 'rgba(239, 68, 68, 0.2)',
  info: '#3b82f6',
  infoBg: 'rgba(59, 130, 246, 0.12)',
  infoBorder: 'rgba(59, 130, 246, 0.2)',

  // Service types
  hospital: '#3b82f6',
  ambulance: '#ef4444',
  police: '#8b5cf6',
  rescue: '#f59e0b',
};

export const ServiceColors = {
  hospital: Colors.hospital,
  ambulance: Colors.ambulance,
  police: Colors.police,
  rescue: Colors.rescue,
};

export const ServiceEmoji = {
  hospital: '🏥',
  ambulance: '🚑',
  police: '🚔',
  rescue: '🚒',
};

export const StatusColors = {
  open: Colors.warning,
  active: Colors.error,
  resolved: Colors.success,
  dispatched: Colors.info,
  en_route: '#8b5cf6',
  arrived: Colors.success,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 28,
  hero: 36,
};

export const FontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
  black: '900',
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  elevated: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: {
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 12,
  },
};
