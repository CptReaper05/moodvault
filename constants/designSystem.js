/**
 * MoodVault Premium Design System
 * Professional-grade design tokens
 */

export const Colors = {
  // Primary Palette
  vault: {
    dark: '#2D2D2D',      // Main dark background (from logo)
    charcoal: '#1A1A1A',  // Deeper dark
    slate: '#3A3A3A',     // Lighter dark
    white: '#FFFFFF',     // Pure white (logo text)
    ghost: '#F8F8F8',     // Off-white
  },
  
  // Accent Colors
  electric: {
    blue: '#00D4FF',      // Electric blue
    purple: '#8B7FF4',    // Soft purple
    green: '#00FFA3',     // Mint green
    pink: '#FF6B9D',      // Soft pink
  },
  
  // Mood Colors (Sophisticated)
  mood: {
    happy: '#FFD93D',
    calm: '#6BCF9E',
    stressed: '#FF6B6B',
    sad: '#4A90E2',
    angry: '#FF8C42',
    neutral: '#9CA3AF',
  },
  
  // Functional
  success: '#00FFA3',
  warning: '#FFB800',
  error: '#FF6B6B',
  info: '#00D4FF',
  
  // Overlays
  overlay: 'rgba(26, 26, 26, 0.95)',
  glassDark: 'rgba(45, 45, 45, 0.7)',
  glassLight: 'rgba(255, 255, 255, 0.1)',
};

export const Typography = {
  // Font Families
  primary: 'System',
  mono: 'Courier New',
  
  // Sizes
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
    '6xl': 60,
  },
  
  // Weights
  weights: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },
  
  // Line Heights
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
};

export const Shadows = {
  // Subtle depth
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Medium depth
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  
  // High depth
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  
  // Dramatic depth
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 12,
  },
  
  // Glow effects
  glow: {
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
};

export const Animations = {
  // Durations
  fast: 150,
  normal: 300,
  slow: 500,
  
  // Spring configs
  spring: {
    tension: 40,
    friction: 7,
  },
  
  springBouncy: {
    tension: 50,
    friction: 5,
  },
};

export const Glass = {
  // Glassmorphism styles
  dark: {
    backgroundColor: Colors.glassDark,
    borderWidth: 1,
    borderColor: Colors.glassLight,
  },
  
  light: {
    backgroundColor: Colors.glassLight,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
};

export const Gradients = {
  vault: ['#2D2D2D', '#1A1A1A'],
  electric: ['#00D4FF', '#8B7FF4'],
  sunset: ['#FF6B9D', '#FFB800'],
  ocean: ['#4A90E2', '#00FFA3'],
  fire: ['#FF8C42', '#FF6B6B'],
};

// Utility function to get mood color
export const getMoodColor = (mood) => {
  return Colors.mood[mood] || Colors.mood.neutral;
};

// Utility function to create glass effect
export const createGlassStyle = (isDark = true) => {
  return {
    ...Glass[isDark ? 'dark' : 'light'],
    ...Shadows.md,
  };
};
