import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingsPanel } from '@/components/BookingsPanel';
import { api } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  api: {
    adminListBookings: vi.fn(),
    adminListServices: vi.fn(),
    adminListPartners: vi.fn(),
    adminAssignBooking: vi.fn(),
  },
}));

const booking = {
  id: 'b1',
  serviceId: 's1',
  customerId: 'u-customer-1',
  status: 'requested' as const,
  scheduledAt: '2030-01-01T10:00:00.000Z',
  createdAt: '2029-12-01T10:00:00.000Z',
};

describe('BookingsPanel', () => {
  beforeEach(() => {
    vi.mocked(api.adminListBookings).mockResolvedValue({ ok: true, data: [booking] });
    vi.mocked(api.adminListServices).mockResolvedValue({
      ok: true,
      data: [{ id: 's1', name: 'Screen repair', description: '', priceCents: 1000, active: true }],
    });
    vi.mocked(api.adminListPartners).mockResolvedValue({
      ok: true,
      data: [{ id: 'u-partner-1', name: 'Omar Fix-It', role: 'partner' }],
    });
  });

  it('renders rows and re-queries by status when the filter changes', async () => {
    render(<BookingsPanel />);
    expect(await screen.findByText('Screen repair')).toBeTruthy();
    expect(api.adminListBookings).toHaveBeenLastCalledWith(undefined);

    vi.mocked(api.adminListBookings).mockResolvedValue({ ok: true, data: [] });
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'done' } });
    expect(await screen.findByText('No bookings match this filter.')).toBeTruthy();
    expect(api.adminListBookings).toHaveBeenLastCalledWith('done');
  });

  it('enables Assign only after a partner is chosen', async () => {
    render(<BookingsPanel />);
    const assign = (await screen.findByRole('button', {
      name: 'Assign booking b1',
    })) as HTMLButtonElement;
    expect(assign.disabled).toBe(true);
    fireEvent.change(screen.getByLabelText('Partner for booking b1'), {
      target: { value: 'u-partner-1' },
    });
    expect(assign.disabled).toBe(false);
  });
});
