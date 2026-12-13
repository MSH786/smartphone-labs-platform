'use client';

import { formatPrice } from '@spl/contracts';
import type { Service } from '@spl/contracts';
import { useState } from 'react';
import { RequireAuth } from '@/components/RequireAuth';
import { ServiceForm } from '@/components/ServiceForm';
import { Empty, ErrorState, Loading } from '@/components/State';
import { api } from '@/lib/api';
import { useAsync } from '@/lib/useAsync';

function ServicesAdmin() {
  const { state, reload } = useAsync(() => api.adminListServices());
  const [editing, setEditing] = useState<Service | null>(null);

  let list;
  if (state.status === 'loading') list = <Loading label="Loading services…" />;
  else if (state.status === 'error') list = <ErrorState message={state.message} onRetry={reload} />;
  else if (state.data.length === 0) list = <Empty>No services yet. Create the first one.</Empty>;
  else {
    list = (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Price</th>
              <th scope="col">Active</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {state.data.map((service) => (
              <tr key={service.id}>
                <td>
                  <strong>{service.name}</strong>
                  <div className="muted">{service.description}</div>
                </td>
                <td>{formatPrice(service.priceCents)}</td>
                <td>{service.active ? 'Yes' : 'No'}</td>
                <td>
                  <button
                    type="button"
                    className="btn"
                    aria-label={`Edit ${service.name}`}
                    onClick={() => setEditing(service)}
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="grid-2">
      <div>{list}</div>
      <ServiceForm
        key={editing?.id ?? 'new'}
        service={editing ?? undefined}
        onSaved={() => {
          setEditing(null);
          reload();
        }}
        onCancel={editing ? () => setEditing(null) : undefined}
      />
    </div>
  );
}

export default function ServicesPage() {
  return (
    <RequireAuth>
      <h1>Services</h1>
      <ServicesAdmin />
    </RequireAuth>
  );
}
