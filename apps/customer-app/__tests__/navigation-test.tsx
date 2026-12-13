import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import RootLayout from '@/app/_layout';
import LoginScreen from '@/app/index';
import ServicesScreen from '@/app/services/index';
import { api } from '@/lib/api';

jest.mock('@/lib/api', () => ({
  setApiToken: jest.fn(),
  api: {
    listDemoUsers: jest.fn(),
    demoLogin: jest.fn(),
    listServices: jest.fn(),
  },
}));

const mocked = api as jest.Mocked<typeof api>;
const aisha = { id: 'u-customer-1', name: 'Aisha Khan', role: 'customer' as const };

describe('customer-app navigation', () => {
  it('signs in from the picker and lands on the services list', async () => {
    mocked.listDemoUsers.mockResolvedValue({ ok: true, data: [aisha] });
    mocked.demoLogin.mockResolvedValue({
      ok: true,
      data: { token: 't', user: aisha, scopes: ['customer-app'] },
    });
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

    await renderRouter(
      { _layout: RootLayout, index: LoginScreen, 'services/index': ServicesScreen },
      { initialUrl: '/' },
    );

    await fireEvent.press(await screen.findByRole('button', { name: 'Continue as Aisha Khan' }));

    await waitFor(() => expect(screen).toHavePathname('/services'));
    expect(await screen.findByText('Screen repair')).toBeTruthy();
    expect(mocked.demoLogin).toHaveBeenCalledWith('u-customer-1', 'customer-app');
  });
});
