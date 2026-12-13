'use client';

import { formatPrice } from '@spl/contracts';
import Link from 'next/link';
import { RequireAuth } from '@/components/RequireAuth';
import { Empty, ErrorState, Loading } from '@/components/State';
import { api } from '@/lib/api';
import { useAsync } from '@/lib/useAsync';

function ServicesList() {
  const { state, reload } = useAsync(() => api.listServices());

  if (state.status === 'loading') return <Loading label="Loading services…" />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={reload} />;
  if (state.data.length === 0) return <Empty>No services are available right now.</Empty>;

  return (
    <ul className="list">
      {state.data.map((service) => (
        <li key={service.id} className="card row">
          <div>
            <h2 style={{ margin: 0 }}>{service.name}</h2>
            <p className="muted">{service.description}</p>
            <strong>{formatPrice(service.priceCents)}</strong>
          </div>
          <Link className="btn primary" href={`/services/${encodeURIComponent(service.id)}`}>
            Book
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function ServicesPage() {
  return (
    <RequireAuth>
      <h1>Services</h1>
      <ServicesList />
    </RequireAuth>
  );
}
