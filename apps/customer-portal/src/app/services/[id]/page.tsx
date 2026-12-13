'use client';

import { useParams } from 'next/navigation';
import { BookingForm } from '@/components/BookingForm';
import { RequireAuth } from '@/components/RequireAuth';

export default function BookServicePage() {
  const params = useParams<{ id: string }>();
  return (
    <RequireAuth>
      <BookingForm serviceId={params.id} />
    </RequireAuth>
  );
}
