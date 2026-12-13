import type { Booking } from '@spl/contracts';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import BookingDetailScreen from '@/app/bookings/[id]';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  setApiToken: jest.fn(),
  api: { listAssignedBookings: jest.fn(), listServices: jest.fn(), updateBookingStatus: jest.fn() },
}));
jest.mock('@/lib/session', () => ({
  useSession: () => ({ user: { id: 'u-partner-1', name: 'Omar Fix-It', role: 'partner' } }),
}));

const mocked = api as jest.Mocked<typeof api>;

const booking = (status: Booking['status']): Booking => ({
  id: 'b-1001',
  serviceId: 's-screen',
  customerId: 'u-customer-1',
  partnerId: 'u-partner-1',
  status,
  scheduledAt: '2030-01-15T10:00:00.000Z',
  createdAt: '2030-01-01T10:00:00.000Z',
});

describe('booking detail', () => {
  beforeEach(() => {
    mocked.listServices.mockResolvedValue({
      ok: true,
      data: [
        { id: 's-screen', name: 'Screen repair', description: '', priceCents: 8999, active: true },
      ],
    });
  });

  it('offers only valid next steps and updates the status', async () => {
    mocked.listAssignedBookings
      .mockResolvedValueOnce({ ok: true, data: [booking('assigned')] })
      .mockResolvedValueOnce({ ok: true, data: [booking('in_progress')] });
    mocked.updateBookingStatus.mockResolvedValue({ ok: true, data: booking('in_progress') });

    await renderRouter(
      { 'bookings/[id]': BookingDetailScreen },
      { initialUrl: '/bookings/b-1001' },
    );

    expect(await screen.findByText('Screen repair')).toBeTruthy();
    // assigned -> in_progress or cancelled; "done" is not offered yet
    expect(screen.queryByRole('button', { name: 'Mark as Done' })).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Mark as In progress' }));

    expect(mocked.updateBookingStatus).toHaveBeenCalledWith('b-1001', 'in_progress');
    expect(await screen.findByRole('button', { name: 'Mark as Done' })).toBeTruthy();
  });

  it('shows no actions for a finished booking', async () => {
    mocked.listAssignedBookings.mockResolvedValue({ ok: true, data: [booking('done')] });

    await renderRouter(
      { 'bookings/[id]': BookingDetailScreen },
      { initialUrl: '/bookings/b-1001' },
    );

    expect(await screen.findByText('This booking is finished. No further changes.')).toBeTruthy();
  });

  it('shows an error with retry when loading fails', async () => {
    mocked.listAssignedBookings.mockResolvedValue({
      ok: false,
      error: { kind: 'network', message: 'Could not reach the server. Check your connection.' },
    });

    await renderRouter(
      { 'bookings/[id]': BookingDetailScreen },
      { initialUrl: '/bookings/b-1001' },
    );

    expect(
      await screen.findByText('Could not reach the server. Check your connection.'),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
  });
});
