import { formatPrice } from '@spl/contracts';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, ErrorState, Loading, styles } from '@/components/ui';
import { api } from '@/lib/api';
import {
  defaultBookingForm,
  toCreateBookingRequest,
  type BookingFormErrors,
  type BookingFormValues,
} from '@/lib/bookingForm';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/useApi';

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useSession();
  const { state, reload } = useApi(() => api.listServices(), [id]);

  const [values, setValues] = useState<BookingFormValues>(() => defaultBookingForm());
  const [errors, setErrors] = useState<BookingFormErrors>({});
  const [saving, setSaving] = useState(false);

  if (!user) return <Redirect href="/" />;
  if (state.status === 'loading') return <Loading label="Loading service…" />;
  if (state.status === 'error')
    return <ErrorState message={state.error.message} onRetry={reload} />;

  const service = state.data.find((s) => s.id === id);
  if (!service)
    return <ErrorState message="This service is no longer available." onRetry={reload} />;

  const set = (key: keyof BookingFormValues) => (text: string) =>
    setValues((v) => ({ ...v, [key]: text }));

  async function submit() {
    const built = toCreateBookingRequest(service!.id, values);
    if (!built.ok) return setErrors(built.errors);

    setErrors({});
    setSaving(true);
    const result = await api.createBooking(built.request);
    setSaving(false);
    // On failure we keep everything the user typed and show the reason.
    if (!result.ok) return setErrors({ form: result.error.message });
    router.replace('/bookings');
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
    >
      <Card>
        <Text style={styles.title}>{service.name}</Text>
        <Text style={styles.muted}>{service.description}</Text>
        <Text style={styles.body}>{formatPrice(service.priceCents)}</Text>
      </Card>

      <View style={{ gap: 6 }}>
        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={values.date}
          onChangeText={set('date')}
          accessibilityLabel="Date"
          autoCapitalize="none"
          editable={!saving}
        />
        {errors.date ? <Text style={styles.error}>{errors.date}</Text> : null}
      </View>

      <View style={{ gap: 6 }}>
        <Text style={styles.label}>Time (HH:MM, 24h)</Text>
        <TextInput
          style={styles.input}
          value={values.time}
          onChangeText={set('time')}
          accessibilityLabel="Time"
          autoCapitalize="none"
          editable={!saving}
        />
        {errors.time ? <Text style={styles.error}>{errors.time}</Text> : null}
      </View>

      {errors.form ? (
        <Text style={styles.error} accessibilityRole="alert">
          {errors.form}
        </Text>
      ) : null}

      <Button label={saving ? 'Booking…' : 'Confirm booking'} disabled={saving} onPress={submit} />
    </ScrollView>
  );
}
