import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import RootLayout from '@/app/_layout';
import BookingsScreen from '@/app/bookings/index';
import LoginScreen from '@/app/index';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  setApiToken: jest.fn(),
  api: {
    listDemoUsers: jest.fn(),
    demoLogin: jest.fn(),
    listAssignedBookings: jest.fn(),
    listServices: jest.fn(),
  },
}));

const mocked = api as jest.Mocked<typeof api>;
const omar = { id: 'u-partner-1', name: 'Omar Fix-It', role: 'partner' as const };

describe('partner-app navigation', () => {
  it('only offers partners in the picker and lands on assigned bookings', async () => {
    mocked.listDemoUsers.mockResolvedValue({
      ok: true,
      data: [omar, { id: 'u-customer-1', name: 'Aisha Khan', role: 'customer' }],
    });
    mocked.demoLogin.mockResolvedValue({
      ok: true,
      data: { token: 't', user: omar, scopes: ['partner-app'] },
    });
    mocked.listAssignedBookings.mockResolvedValue({ ok: true, data: [] });
    mocked.listServices.mockResolvedValue({ ok: true, data: [] });

    await renderRouter(
      { _layout: RootLayout, index: LoginScreen, 'bookings/index': BookingsScreen },
      { initialUrl: '/' },
    );

    expect(screen.queryByText('Aisha Khan')).toBeNull();
    await fireEvent.press(await screen.findByRole('button', { name: 'Continue as Omar Fix-It' }));

    await waitFor(() => expect(screen).toHavePathname('/bookings'));
    expect(await screen.findByText('Nothing assigned to you yet.')).toBeTruthy();
    expect(mocked.demoLogin).toHaveBeenCalledWith('u-partner-1', 'partner-app');
  });
});
