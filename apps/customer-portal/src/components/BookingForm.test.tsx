import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingForm } from '@/components/BookingForm';
import { api } from '@/lib/api';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/lib/api', () => ({
  api: { listServices: vi.fn(), createBooking: vi.fn() },
}));

const service = {
  id: 's1',
  name: 'Screen repair',
  description: 'Fix it',
  priceCents: 9900,
  active: true,
};

describe('BookingForm', () => {
  beforeEach(() => {
    vi.mocked(api.listServices).mockResolvedValue({ ok: true, data: [service] });
  });

  it('shows a validation error for a past date without calling the API', async () => {
    render(<BookingForm serviceId="s1" />);
    const date = await screen.findByLabelText('Date');
    fireEvent.change(date, { target: { value: '2000-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect(await screen.findByText('Pick a time in the future')).toBeTruthy();
    expect(api.createBooking).not.toHaveBeenCalled();
  });

  it('keeps the input and shows the API error when saving fails', async () => {
    vi.mocked(api.createBooking).mockResolvedValue({
      ok: false,
      error: { kind: 'http', status: 500, message: 'Server exploded' },
    });
    render(<BookingForm serviceId="s1" />);
    const time = await screen.findByLabelText('Time');
    fireEvent.change(time, { target: { value: '14:30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }));
    expect((await screen.findByRole('alert')).textContent).toContain('Server exploded');
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Confirm booking' }) as HTMLButtonElement).disabled,
      ).toBe(false),
    );
    expect((screen.getByLabelText('Time') as HTMLInputElement).value).toBe('14:30');
  });
});
