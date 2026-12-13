import type { User } from '@spl/contracts';
import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Button, Card, Empty, ErrorState, Loading, styles } from '@/components/ui';
import { api } from '@/lib/api';
import { API_URL } from '@/lib/config';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

/** Demo login picker: choose a seeded customer. No passwords (demo only). */
export default function LoginScreen() {
  const { signIn } = useSession();
  const { state, reload } = useApi(() => api.listDemoUsers());
  const [signingIn, setSigningIn] = useState<string>();
  const [error, setError] = useState<string>();

  async function choose(user: User) {
    setSigningIn(user.id);
    setError(undefined);
    const result = await api.demoLogin(user.id, 'customer-app');
    setSigningIn(undefined);
    if (!result.ok) return setError(result.error.message);
    signIn(result.data.user, result.data.token);
    router.replace('/services');
  }

  if (state.status === 'loading') return <Loading label="Loading demo users…" />;
  if (state.status === 'error') {
    return <ErrorState message={`${state.error.message}\nAPI: ${API_URL}`} onRetry={reload} />;
  }

  const customers = state.data.filter((u) => u.role === 'customer');
  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={customers}
      keyExtractor={(u) => u.id}
      ListHeaderComponent={
        <View style={{ gap: 4 }}>
          <Text style={styles.title}>Who are you?</Text>
          <Text style={styles.muted}>Demo sign-in. Pick a seeded customer.</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={<Empty message="No demo customers found." />}
      renderItem={({ item }) => (
        <Card>
          <Text style={styles.body}>{item.name}</Text>
          <Button
            label={signingIn === item.id ? 'Signing in…' : `Continue as ${item.name}`}
            disabled={!!signingIn}
            onPress={() => choose(item)}
          />
        </Card>
      )}
    />
  );
}
