'use client';

import { BookingsPanel } from '@/components/BookingsPanel';
import { RequireAuth } from '@/components/RequireAuth';

export default function BookingsPage() {
  return (
    <RequireAuth>
      <h1>Bookings</h1>
      <BookingsPanel />
    </RequireAuth>
  );
}
