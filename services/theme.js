/**
 * Theme System
 * Supports light and dark mode with persistent preferences
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@theme_preference';

export const lightTheme = {
  background: '#f9fafb',
  cardBackground: '#ffffff',
  text: '#1f2937',
  textSecondary: '#6b7280',
  textTertiary: '#9ca3af',
  primary: '#6366f1',
  primaryLight: '#e0e7ff',
  border: '#e5e7eb',
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  shadow: '#000000',
  moodColors: {
    happy: '#fbbf24',
    stressed: '#ef4444',
    calm: '#3b82f6',
    sad: '#6b7280',
    angry: '#f97316',
    neutral: '#9ca3af',
  },
};

export const darkTheme = {
  background: '#111827',
  cardBackground: '#1f2937',
  text: '#f9fafb',
  textSecondary: '#d1d5db',
  textTertiary: '#9ca3af',
  primary: '#818cf8',
  primaryLight: '#312e81',
  border: '#374151',
  success: '#34d399',
  warning: '#fbbf24',
  error: '#f87171',
  shadow: '#000000',
  moodColors: {
    happy: '#fcd34d',
    stressed: '#f87171',
    calm: '#60a5fa',
    sad: '#9ca3af',
    angry: '#fb923c',
    neutral: '#d1d5db',
  },
};

export const getTheme = (isDark) => (isDark ? darkTheme : lightTheme);

export const saveThemePreference = async (isDark) => {
  try {
    await AsyncStorage.setItem(THEME_KEY, JSON.stringify(isDark));
  } catch (error) {
    console.error('Failed to save theme preference:', error);
  }
};

export const loadThemePreference = async () => {
  try {
    const value = await AsyncStorage.getItem(THEME_KEY);
    return value ? JSON.parse(value) : false; // Default to light mode
  } catch (error) {
    console.error('Failed to load theme preference:', error);
    return false;
  }
};
