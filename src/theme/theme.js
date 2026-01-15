/**
 * Theme Configuration
 * Modern design system with light and dark mode support
 */

export const Colors = {
  // Primary Colors
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#818cf8',
  
  // Status Colors
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#3b82f6',
  
  // Priority Colors
  highPriority: '#ef4444',
  mediumPriority: '#f59e0b',
  lowPriority: '#10b981',
  
  // Light Mode
  light: {
    background: '#ffffff',
    backgroundSecondary: '#f9fafb',
    backgroundTertiary: '#f3f4f6',
    
    surface: '#ffffff',
    surfaceElevated: '#ffffff',
    
    text: '#111827',
    textSecondary: '#6b7280',
    textTertiary: '#9ca3af',
    textInverse: '#ffffff',
    
    border: '#e5e7eb',
    borderLight: '#f3f4f6',
    
    card: '#ffffff',
    cardShadow: 'rgba(0, 0, 0, 0.08)',
    
    input: '#f9fafb',
    inputBorder: '#e5e7eb',
    inputFocused: '#6366f1',
    
    overlay: 'rgba(0, 0, 0, 0.5)',
    
    tabBar: '#ffffff',
    tabBarBorder: '#e5e7eb',
  },
  
  // Dark Mode
  dark: {
    background: '#0f172a',
    backgroundSecondary: '#1e293b',
    backgroundTertiary: '#334155',
    
    surface: '#1e293b',
    surfaceElevated: '#334155',
    
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
    textTertiary: '#64748b',
    textInverse: '#0f172a',
    
    border: '#334155',
    borderLight: '#1e293b',
    
    card: '#1e293b',
    cardShadow: 'rgba(0, 0, 0, 0.3)',
    
    input: '#334155',
    inputBorder: '#475569',
    inputFocused: '#818cf8',
    
    overlay: 'rgba(0, 0, 0, 0.7)',
    
    tabBar: '#1e293b',
    tabBarBorder: '#334155',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const Typography = {
  largeTitle: {
    fontSize: 34,
    fontWeight: '700',
    lineHeight: 41,
  },
  title1: {
    fontSize: 28,
    fontWeight: '700',
    lineHeight: 34,
  },
  title2: {
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 28,
  },
  title3: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 25,
  },
  headline: {
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  },
  body: {
    fontSize: 17,
    fontWeight: '400',
    lineHeight: 22,
  },
  callout: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 21,
  },
  subheadline: {
    fontSize: 15,
    fontWeight: '400',
    lineHeight: 20,
  },
  footnote: {
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 18,
  },
  caption1: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },
  caption2: {
    fontSize: 11,
    fontWeight: '400',
    lineHeight: 13,
  },
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 12,
  },
};

/**
 * Get theme colors based on mode
 * @param {string} mode - 'light' or 'dark'
 * @returns {object} Theme colors
 */
export const getThemeColors = (mode = 'light') => {
  return {
    ...Colors[mode],
    primary: Colors.primary,
    primaryDark: Colors.primaryDark,
    primaryLight: Colors.primaryLight,
    success: Colors.success,
    warning: Colors.warning,
    danger: Colors.danger,
    info: Colors.info,
    highPriority: Colors.highPriority,
    mediumPriority: Colors.mediumPriority,
    lowPriority: Colors.lowPriority,
  };
};

export default {
  Colors,
  Spacing,
  BorderRadius,
  Typography,
  Shadows,
  getThemeColors,
};
