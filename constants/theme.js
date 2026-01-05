/**
 * Minimalist Theme - Magenta & Black
 */

import { Platform } from 'react-native';

// Magenta & Black Theme
export const MAGENTA = '#FF00FF';
export const MAGENTA_LIGHT = '#FF66FF';
export const MAGENTA_DARK = '#CC00CC';
export const BLACK = '#000000';
export const BLACK_LIGHT = '#1A1A1A';
export const WHITE = '#FFFFFF';
export const GRAY = '#666666';

export const Colors = {
  light: {
    text: BLACK,
    background: WHITE,
    tint: MAGENTA,
    icon: GRAY,
    tabIconDefault: GRAY,
    tabIconSelected: MAGENTA,
  },
  dark: {
    text: WHITE,
    background: BLACK,
    tint: MAGENTA,
    icon: GRAY,
    tabIconDefault: GRAY,
    tabIconSelected: MAGENTA,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
