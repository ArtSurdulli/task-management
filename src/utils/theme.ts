export const colors = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  primary: '#4F46E5',
  text: '#1A1A2E',
  textMuted: '#8A8A99',
  border: '#ECEAE5',
  success: '#3FAE5C',
  danger: '#E5484D',
  white: '#FFFFFF',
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
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
};

export const typography = {
  heading: { fontSize: 26, fontWeight: '800' as const },
  title: { fontSize: 20, fontWeight: '700' as const },
  subtitle: { fontSize: 16, fontWeight: '600' as const },
  body: { fontSize: 14, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '400' as const },
};

export const shadows = {
  sm: {
    shadowColor: '#1A1A2E',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
};
