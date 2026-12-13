import { Link, Redirect, router, useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Button, Card, Empty, ErrorState, Loading, StatusBadge, styles } from '@/components/ui';
import { loadAssignedBookings } from '@/lib/loadBookings';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

export default function AssignedBookingsScreen() {
  const { user, signOut } = useSession();
  const { state, reload } = useApi(loadAssignedBookings);

  // Refresh when coming back from the detail screen after a status change
  // (skip the first focus: useApi already loads on mount).
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      void reload();
    }, [reload]),
  );

  if (!user) return <Redirect href="/" />;
  if (state.status === 'loading') return <Loading label="Loading assigned bookings…" />;
  if (state.status === 'error')
    return <ErrorState message={state.error.message} onRetry={reload} />;

  const { bookings, serviceNames } = state.data;
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={bookings}
      keyExtractor={(b) => b.id}
      onRefresh={reload}
      refreshing={false}
      ListHeaderComponent={<Text style={styles.muted}>Signed in as {user.name}</Text>}
      ListEmptyComponent={<Empty message="Nothing assigned to you yet." />}
      renderItem={({ item }) => (
        <Link href={{ pathname: '/bookings/[id]', params: { id: item.id } }} asChild>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Booking ${item.id}, ${serviceNames.get(item.serviceId) ?? item.serviceId}`}
          >
            <Card>
              <Text style={styles.title}>{serviceNames.get(item.serviceId) ?? item.serviceId}</Text>
              <Text style={styles.muted}>{new Date(item.scheduledAt).toLocaleString()}</Text>
              <StatusBadge status={item.status} />
            </Card>
          </Pressable>
        </Link>
      )}
      ListFooterComponent={
        <View style={{ marginTop: 8 }}>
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
