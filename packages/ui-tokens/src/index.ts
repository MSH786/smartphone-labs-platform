/**
 * Shared design tokens. Plain values so React Native (numbers) and the web (px / CSS vars)
 * can both use them without a styling library.
 */
export const colors = {
  primary: '#2563EB',
  primaryText: '#FFFFFF',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  border: '#E2E8F0',
  text: '#0F172A',
  textMuted: '#64748B',
  danger: '#DC2626',
  success: '#16A34A',
  warning: '#D97706',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
} as const;

export const typography = {
  fontFamily: {
    web: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  },
  size: {
    sm: 13,
    md: 15,
    lg: 18,
    xl: 24,
  },
  weight: {
    regular: '400',
    medium: '500',
    bold: '700',
  },
} as const;

/** Status colours, keyed by booking status, shared by every app. */
export const statusColors = {
  requested: colors.warning,
  assigned: colors.primary,
  in_progress: '#7C3AED',
  done: colors.success,
  cancelled: colors.textMuted,
} as const;

export const tokens = { colors, spacing, radius, typography, statusColors } as const;
export type Tokens = typeof tokens;

/** CSS custom properties for the web portals, e.g. `var(--color-primary)`. */
export function toCssVariables(): string {
  const lines: string[] = [];
  for (const [key, value] of Object.entries(colors)) lines.push(`--color-${kebab(key)}: ${value};`);
  for (const [key, value] of Object.entries(spacing)) lines.push(`--space-${key}: ${value}px;`);
  for (const [key, value] of Object.entries(radius)) lines.push(`--radius-${key}: ${value}px;`);
  for (const [key, value] of Object.entries(typography.size))
    lines.push(`--font-${key}: ${value}px;`);
  lines.push(`--font-family: ${typography.fontFamily.web};`);
  return `:root {\n  ${lines.join('\n  ')}\n}`;
}

function kebab(value: string): string {
  return value.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}
