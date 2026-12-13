import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import ServiceDetailScreen from '@/app/services/[id]';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  setApiToken: jest.fn(),
  api: { listServices: jest.fn(), createBooking: jest.fn() },
}));
jest.mock('@/lib/session', () => ({
  useSession: () => ({ user: { id: 'u-customer-1', name: 'Aisha Khan', role: 'customer' } }),
}));

const mocked = api as jest.Mocked<typeof api>;

describe('booking form', () => {
  beforeEach(() => {
    mocked.listServices.mockResolvedValue({
      ok: true,
      data: [
        {
          id: 's-screen',
          name: 'Screen repair',
          description: 'Fix it',
          priceCents: 8999,
          active: true,
        },
      ],
    });
  });

  it('shows a field error for an invalid time and does not call the API', async () => {
    await renderRouter(
      { 'services/[id]': ServiceDetailScreen },
      { initialUrl: '/services/s-screen' },
    );

    await fireEvent.changeText(await screen.findByLabelText('Time'), '25:99');
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('Use 24h format HH:MM')).toBeTruthy();
    expect(mocked.createBooking).not.toHaveBeenCalled();
  });

  it('keeps what the user typed and shows the reason when the API fails', async () => {
    mocked.createBooking.mockResolvedValue({
      ok: false,
      error: { kind: 'http', status: 400, message: 'That service is not bookable' },
    });

    await renderRouter(
      { 'services/[id]': ServiceDetailScreen },
      { initialUrl: '/services/s-screen' },
    );

    await fireEvent.changeText(await screen.findByLabelText('Date'), '2030-01-15');
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByText('That service is not bookable')).toBeTruthy();
    expect(screen.getByLabelText('Date')).toHaveDisplayValue('2030-01-15');
    expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeEnabled();
    expect(mocked.createBooking).toHaveBeenCalledTimes(1);
  });
});
