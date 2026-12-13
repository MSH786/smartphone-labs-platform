'use client';

import type { Service } from '@spl/contracts';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { api } from '@/lib/api';
import {
  emptyServiceForm,
  serviceToForm,
  toUpsertRequest,
  type ServiceFormErrors,
  type ServiceFormValues,
} from '@/lib/serviceForm';

interface Props {
  /** When set, the form edits this service; otherwise it creates a new one. */
  service?: Service;
  onSaved: (service: Service) => void;
  onCancel?: () => void;
}

export function ServiceForm({ service, onSaved, onCancel }: Props) {
  const [values, setValues] = useState<ServiceFormValues>(
    service ? serviceToForm(service) : emptyServiceForm,
  );
  const [errors, setErrors] = useState<ServiceFormErrors>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    const parsed = toUpsertRequest(values);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    const result = await api.adminUpsertService(parsed.request, service?.id);
    setSaving(false);
    if (!result.ok) {
      const next: ServiceFormErrors = { form: result.error.message };
      for (const issue of result.error.issues ?? []) {
        const field = issue.path === 'priceCents' ? 'price' : issue.path;
        if (field in values) next[field as keyof ServiceFormValues] = issue.message;
      }
      setErrors(next);
      return;
    }
    if (!service) setValues(emptyServiceForm);
    onSaved(result.data);
  }

  function field(name: 'name' | 'description' | 'price', label: string, type: string) {
    const error = errors[name];
    const props = {
      id: `service-${name}`,
      value: values[name],
      'aria-invalid': error ? true : undefined,
      'aria-describedby': error ? `service-${name}-error` : undefined,
      onChange: (e: { target: { value: string } }) =>
        setValues({ ...values, [name]: e.target.value }),
    };
    return (
      <div className="field">
        <label htmlFor={props.id}>{label}</label>
        {name === 'description' ? (
          <textarea rows={3} {...props} />
        ) : (
          <input type={type} {...props} {...(name === 'price' ? { step: '0.01' } : {})} />
        )}
        {error ? (
          <span id={`service-${name}-error`} className="field-error">
            {error}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <form
      className="card"
      onSubmit={onSubmit}
      noValidate
      aria-label={service ? 'Edit service' : 'New service'}
    >
      <h2 style={{ marginTop: 0 }}>{service ? `Edit ${service.name}` : 'New service'}</h2>
      <div aria-live="polite">
        {errors.form ? (
          <p role="alert" className="alert">
            {errors.form}
          </p>
        ) : null}
      </div>
      {field('name', 'Name', 'text')}
      {field('description', 'Description', 'text')}
      {field('price', 'Price (USD)', 'number')}
      <div className="checkbox">
        <input
          id="service-active"
          type="checkbox"
          checked={values.active}
          onChange={(e) => setValues({ ...values, active: e.target.checked })}
        />
        <label htmlFor="service-active">Active</label>
      </div>
      <div className="inline">
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : service ? 'Save changes' : 'Create service'}
        </button>
        {onCancel ? (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
