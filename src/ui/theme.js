export const colors = {
  primary: '#1f6feb',
  primaryDark: '#1856b8',
  primarySoft: '#e8f0ff',
  accent: '#00b894',
  warn: '#f39c12',
  danger: '#e74c3c',
  bg: '#f6f7fb',
  surface: '#ffffff',
  border: '#e6e8ee',
  text: '#1a1d23',
  textMuted: '#6b7280',
  textSubtle: '#9aa1ad',
  success: '#16a34a',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
};

export const text = {
  h1: { fontSize: 28, fontWeight: '700', color: colors.text, letterSpacing: -0.5 },
  h2: { fontSize: 20, fontWeight: '700', color: colors.text },
  h3: { fontSize: 16, fontWeight: '600', color: colors.text },
  body: { fontSize: 15, color: colors.text, lineHeight: 22 },
  bodyMuted: { fontSize: 15, color: colors.textMuted, lineHeight: 22 },
  caption: { fontSize: 12, color: colors.textSubtle, textTransform: 'uppercase', letterSpacing: 0.5 },
  small: { fontSize: 12, color: colors.textMuted },
};
