import type { Booking, Service } from '@spl/contracts';
import { Redirect, router } from 'expo-router';
import { FlatList, Text, View } from 'react-native';
import { Button, Card, Empty, ErrorState, Loading, StatusBadge, styles } from '@/components/ui';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

async function loadBookings() {
  const [bookings, services] = await Promise.all([api.listMyBookings(), api.listServices()]);
  if (!bookings.ok) return bookings;
  const names = new Map<string, string>(
    services.ok ? services.data.map((s: Service) => [s.id, s.name]) : [],
  );
  return { ok: true as const, data: { bookings: bookings.data, names } };
}

export default function MyBookingsScreen() {
  const { user, signOut } = useSession();
  const { state, reload } = useApi(loadBookings);

  if (!user) return <Redirect href="/" />;
  if (state.status === 'loading') return <Loading label="Loading your bookings…" />;
  if (state.status === 'error')
    return <ErrorState message={state.error.message} onRetry={reload} />;

  const { bookings, names } = state.data;
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={bookings}
      keyExtractor={(b) => b.id}
      onRefresh={reload}
      refreshing={false}
      ListHeaderComponent={<Text style={styles.muted}>Signed in as {user.name}</Text>}
      ListEmptyComponent={<Empty message="You have no bookings yet." />}
      renderItem={({ item }) => (
        <BookingCard booking={item} serviceName={names.get(item.serviceId)} />
      )}
      ListFooterComponent={
        <View style={{ gap: 8, marginTop: 8 }}>
          <Button label="Book another service" onPress={() => router.replace('/services')} />
          <Button
            label="Sign out"
            variant="secondary"
            onPress={() => {
              signOut();
              router.replace('/');
            }}
          />
        </View>
      }
    />
  );
}

function BookingCard({ booking, serviceName }: { booking: Booking; serviceName?: string }) {
  return (
    <Card>
      <Text style={styles.title}>{serviceName ?? booking.serviceId}</Text>
      <Text style={styles.muted}>{new Date(booking.scheduledAt).toLocaleString()}</Text>
      <StatusBadge status={booking.status} />
    </Card>
  );
}
