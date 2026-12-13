import { colors } from '@spl/ui-tokens';
import { formatPrice } from '@spl/contracts';
import { Link, Redirect, Stack } from 'expo-router';
import { FlatList, Pressable, Text } from 'react-native';
import { Card, Empty, ErrorState, Loading, styles } from '@/components/ui';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

export default function ServicesScreen() {
  const { user } = useSession();
  const { state, reload } = useApi(() => api.listServices());

  if (!user) return <Redirect href="/" />;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Link href="/bookings" accessibilityRole="link" style={{ color: colors.primary }}>
              My bookings
            </Link>
          ),
        }}
      />
      {state.status === 'loading' ? (
        <Loading label="Loading services…" />
      ) : state.status === 'error' ? (
        <ErrorState message={state.error.message} onRetry={reload} />
      ) : (
        <FlatList
          style={styles.screen}
          contentContainerStyle={styles.list}
          data={state.data}
          keyExtractor={(s) => s.id}
          ListEmptyComponent={<Empty message="No services available right now." />}
          onRefresh={reload}
          refreshing={false}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/services/[id]', params: { id: item.id } }} asChild>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${formatPrice(item.priceCents)}`}
              >
                <Card>
                  <Text style={styles.title}>{item.name}</Text>
                  <Text style={styles.muted}>{item.description}</Text>
                  <Text style={styles.body}>{formatPrice(item.priceCents)}</Text>
                </Card>
              </Pressable>
            </Link>
          )}
        />
      )}
    </>
  );
}
