import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ServiceForm } from '@/components/ServiceForm';
import { api } from '@/lib/api';

vi.mock('@/lib/api', () => ({
  api: { adminUpsertService: vi.fn() },
}));

describe('ServiceForm', () => {
  it('shows "Price cannot be negative" and does not call the API', async () => {
    render(<ServiceForm onSaved={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Battery swap' } });
    fireEvent.change(screen.getByLabelText('Price (USD)'), { target: { value: '-5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create service' }));
    expect(await screen.findByText('Price cannot be negative')).toBeTruthy();
    expect(api.adminUpsertService).not.toHaveBeenCalled();
  });

  it('converts dollars to cents on save', async () => {
    vi.mocked(api.adminUpsertService).mockResolvedValue({
      ok: true,
      data: { id: 's9', name: 'Battery swap', description: '', priceCents: 1999, active: true },
    });
    const onSaved = vi.fn();
    render(<ServiceForm onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Battery swap' } });
    fireEvent.change(screen.getByLabelText('Price (USD)'), { target: { value: '19.99' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create service' }));
    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(api.adminUpsertService).toHaveBeenCalledWith(
      { name: 'Battery swap', description: '', priceCents: 1999, active: true },
      undefined,
    );
  });
});
