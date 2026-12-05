// PassCBT Design System — Hostinger-inspired
// Clean, focused, minimal noise

export const tokens = {
  // Core brand
  brand: {
    green: '#00C896',
    greenDark: '#009E75',
    lime: '#AAFF45',
  },

  // Surfaces — layered depth like Hostinger
  surface: {
    base: '#0D0F14',       // page background
    raised: '#13161D',     // sidebar, cards
    elevated: '#1A1E28',   // input backgrounds, hover
    overlay: '#21263300',  // modals
    border: 'rgba(255,255,255,0.06)',
    borderHover: 'rgba(255,255,255,0.12)',
  },

  // Text
  text: {
    primary: '#F0F2F5',
    secondary: 'rgba(240,242,245,0.60)',
    tertiary: 'rgba(240,242,245,0.35)',
    inverse: '#0D0F14',
  },

  // Semantic
  success: '#00C896',
  warning: '#F59E0B',
  danger: '#F43F5E',
  info: '#3B82F6',

  // Light mode
  light: {
    base: '#F5F7FA',
    raised: '#FFFFFF',
    elevated: '#EEF0F5',
    border: 'rgba(0,0,0,0.07)',
    borderHover: 'rgba(0,0,0,0.14)',
    text: {
      primary: '#111318',
      secondary: 'rgba(17,19,24,0.60)',
      tertiary: 'rgba(17,19,24,0.35)',
    },
  },
} as const
