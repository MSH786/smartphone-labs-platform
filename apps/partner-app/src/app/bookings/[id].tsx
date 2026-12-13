import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_TRANSITIONS,
  type Booking,
  type BookingStatus,
} from '@spl/contracts';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Card, ErrorState, Loading, StatusBadge, styles } from '@/components/ui';
import { api } from '@/lib/api';
import { loadAssignedBookings } from '@/lib/loadBookings';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

/** Partners can move a booking forward; `assigned` is only set by an admin. */
const PARTNER_SETTABLE: BookingStatus[] = ['in_progress', 'done', 'cancelled'];

/**
 * Extra detail lines per Booking field. Every field must be listed, so a new contract field
 * is a compile error here until someone decides whether the partner should see it.
 */
const DETAIL_LINES: Record<keyof Booking, (b: Booking) => string | null> = {
  id: () => null,
  serviceId: () => null,
  customerId: (b) => `Customer ${b.customerId}`,
  partnerId: () => null,
  status: () => null,
  scheduledAt: () => null,
  createdAt: (b) => `Requested ${new Date(b.createdAt).toLocaleString()}`,
};

export default function BookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useSession();
  const { state, reload } = useApi(loadAssignedBookings, [id]);
  const [saving, setSaving] = useState<BookingStatus>();
  const [error, setError] = useState<string>();

  if (!user) return <Redirect href="/" />;
  if (state.status === 'loading') return <Loading label="Loading booking…" />;
  if (state.status === 'error')
    return <ErrorState message={state.error.message} onRetry={reload} />;

  const booking = state.data.bookings.find((b) => b.id === id);
  if (!booking)
    return <ErrorState message="This booking is not assigned to you." onRetry={reload} />;

  const nextSteps = BOOKING_STATUS_TRANSITIONS[booking.status].filter((s) =>
    PARTNER_SETTABLE.includes(s),
  );

  async function update(status: BookingStatus) {
    setSaving(status);
    setError(undefined);
    const result = await api.updateBookingStatus(booking!.id, status);
    setSaving(undefined);
    if (!result.ok) return setError(result.error.message);
    await reload();
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.list}>
      <Card>
        <Text style={styles.title}>
          {state.data.serviceNames.get(booking.serviceId) ?? booking.serviceId}
        </Text>
        <Text style={styles.muted}>Booking {booking.id}</Text>
        <Text style={styles.body}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
        {Object.values(DETAIL_LINES).map((line) => {
          const text = line(booking);
          return text ? (
            <Text key={text} style={styles.muted}>
              {text}
            </Text>
          ) : null;
        })}
        <StatusBadge status={booking.status} />
      </Card>

      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      {nextSteps.length === 0 ? (
        <Text style={styles.muted}>This booking is finished. No further changes.</Text>
      ) : (
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Update status</Text>
          {nextSteps.map((status) => (
            <Button
              key={status}
              label={saving === status ? 'Saving…' : `Mark as ${BOOKING_STATUS_LABELS[status]}`}
              variant={status === 'cancelled' ? 'secondary' : 'primary'}
              disabled={!!saving}
              onPress={() => update(status)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
