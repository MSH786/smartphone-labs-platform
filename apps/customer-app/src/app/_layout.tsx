import { colors } from '@spl/ui-tokens';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessionProvider } from '@/lib/session';

export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Sign in (demo)' }} />
        <Stack.Screen name="services/index" options={{ title: 'Services' }} />
        <Stack.Screen name="services/[id]" options={{ title: 'Book a service' }} />
        <Stack.Screen name="bookings" options={{ title: 'My bookings' }} />
      </Stack>
    </SessionProvider>
  );
}
