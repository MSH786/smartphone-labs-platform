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
        <Stack.Screen name="index" options={{ title: 'Partner sign in (demo)' }} />
        <Stack.Screen name="bookings/index" options={{ title: 'Assigned to me' }} />
        <Stack.Screen name="bookings/[id]" options={{ title: 'Booking' }} />
      </Stack>
    </SessionProvider>
  );
}
