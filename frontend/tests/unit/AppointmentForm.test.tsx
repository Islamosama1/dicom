import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppointmentForm } from '../../src/components/AppointmentForm';
import { ApiError } from '../../src/api/client';
import * as client from '../../src/api/client';

const doctors = [{ id: 'doctor-1', name: 'Dr. Test' }];

function renderForm() {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <AppointmentForm doctors={doctors} />
    </QueryClientProvider>,
  );
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Patient name'), 'Jane Doe');
  await user.click(screen.getByRole('combobox', { name: 'Doctor' }));
  await user.click(await screen.findByRole('option', { name: 'Dr. Test' }));
  const startsAt = screen.getByLabelText('Starts at');
  await user.type(startsAt, '2026-08-17T10:00');
  await user.click(screen.getByRole('button', { name: /create appointment/i }));
}

describe('AppointmentForm', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a conflict message and keeps entered values on 409', async () => {
    vi.spyOn(client, 'apiPost').mockRejectedValue(
      new ApiError(
        'APPOINTMENT_CONFLICT',
        'This doctor already has a non-cancelled appointment overlapping that time range.',
        409,
      ),
    );

    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(/scheduling conflict/i);
    expect(screen.getByLabelText('Patient name')).toHaveValue('Jane Doe');
    expect(screen.getByLabelText('Starts at')).toHaveValue('2026-08-17T10:00');
  });

  it('clears the form after a successful create', async () => {
    vi.spyOn(client, 'apiPost').mockResolvedValue({ id: 'appt-1' });

    const user = userEvent.setup();
    renderForm();
    await fillAndSubmit(user);

    await waitFor(() =>
      expect(screen.getByLabelText('Patient name')).toHaveValue(''),
    );
  });
});
