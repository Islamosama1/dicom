import { useState } from 'react';
import { useAppointments, useDoctors } from './api/hooks';
import type { AppointmentFilters } from './common/types';
import { MS_PER_MINUTE } from './common/constants';
import { Filters } from './components/Filters';
import { AppointmentList } from './components/AppointmentList';
import { AppointmentForm } from './components/AppointmentForm';
import { ScanViewerModal } from './components/ScanViewerModal';

function todayLocalDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * MS_PER_MINUTE);
  return local.toISOString().slice(0, 10);
}

function App() {
  const [filters, setFilters] = useState<AppointmentFilters>({
    date: todayLocalDate(),
  });
  const [viewingAppointmentId, setViewingAppointmentId] = useState<string | null>(null);

  const doctorsQuery = useDoctors();
  const appointmentsQuery = useAppointments(filters);
  const doctors = doctorsQuery.data ?? [];

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4">
      <header>
        <h1 className="text-2xl font-semibold">Clinic schedule</h1>
      </header>

      <main className="space-y-6">
        <section aria-label="Schedule" className="space-y-4">
          <Filters filters={filters} onChange={setFilters} doctors={doctors} />

          {appointmentsQuery.isLoading && <p role="status">Loading appointments…</p>}
          {appointmentsQuery.isError && (
            <p role="alert" className="text-destructive">
              Could not load appointments. Please try again.
            </p>
          )}
          {appointmentsQuery.data && (
            <AppointmentList
              appointments={appointmentsQuery.data}
              doctors={doctors}
              onViewScan={setViewingAppointmentId}
            />
          )}
        </section>

        <section aria-label="Create appointment">
          <AppointmentForm doctors={doctors} />
        </section>
      </main>

      {viewingAppointmentId && (
        <ScanViewerModal
          appointmentId={viewingAppointmentId}
          onClose={() => setViewingAppointmentId(null)}
        />
      )}
    </div>
  );
}

export default App;
