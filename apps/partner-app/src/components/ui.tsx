import { colors, radius, spacing, statusColors, typography } from '@spl/ui-tokens';
import { BOOKING_STATUS_LABELS, type BookingStatus } from '@spl/contracts';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
} from 'react-native';

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

export function Empty({ message }: { message: string }) {
  return (
    <View style={styles.center}>
      <Text style={styles.muted}>{message}</Text>
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.center} accessibilityRole="alert">
      <Text style={styles.error}>{message}</Text>
      <Button label="Try again" onPress={onRetry} />
    </View>
  );
}

export function Button({
  label,
  disabled,
  variant = 'primary',
  ...rest
}: { label: string; variant?: 'primary' | 'secondary' } & PressableProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
      {...rest}
    >
      <Text style={[styles.buttonText, variant === 'secondary' && { color: colors.primary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: statusColors[status] }]}>
      <Text style={styles.badgeText}>{BOOKING_STATUS_LABELS[status]}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.lg, gap: spacing.md },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  title: { fontSize: typography.size.lg, fontWeight: typography.weight.bold, color: colors.text },
  body: { fontSize: typography.size.md, color: colors.text },
  muted: { fontSize: typography.size.sm, color: colors.textMuted },
  error: { fontSize: typography.size.md, color: colors.danger, textAlign: 'center' },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.primary },
  buttonText: {
    color: colors.primaryText,
    fontWeight: typography.weight.bold,
    fontSize: typography.size.md,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: typography.size.md,
    color: colors.text,
  },
  label: { fontSize: typography.size.sm, fontWeight: typography.weight.medium, color: colors.text },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {
    color: colors.primaryText,
    fontSize: typography.size.sm,
    fontWeight: typography.weight.medium,
  },
});
