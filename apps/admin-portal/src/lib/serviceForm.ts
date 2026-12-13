import { UpsertServiceRequestSchema } from '@spl/contracts';
import type { Service, UpsertServiceRequest } from '@spl/contracts';

export interface ServiceFormValues {
  name: string;
  description: string;
  price: string; // dollars, as typed
  active: boolean;
}

export type ServiceFormErrors = Partial<Record<keyof ServiceFormValues | 'form', string>>;

export const emptyServiceForm: ServiceFormValues = {
  name: '',
  description: '',
  price: '',
  active: true,
};

export function serviceToForm(service: Service): ServiceFormValues {
  return {
    name: service.name,
    description: service.description,
    price: (service.priceCents / 100).toFixed(2),
    active: service.active,
  };
}

/** Dollars -> whole cents (rounded, so 19.99 becomes 1999 rather than 1998.9999...). */
export function dollarsToCents(price: string): number {
  if (price.trim() === '') return Number.NaN;
  return Math.round(Number(price) * 100);
}

export function toUpsertRequest(
  values: ServiceFormValues,
): { ok: true; request: UpsertServiceRequest } | { ok: false; errors: ServiceFormErrors } {
  const parsed = UpsertServiceRequestSchema.safeParse({
    name: values.name,
    description: values.description,
    priceCents: dollarsToCents(values.price),
    active: values.active,
  });
  if (parsed.success) return { ok: true, request: parsed.data };

  const errors: ServiceFormErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0] === 'priceCents' ? 'price' : String(issue.path[0] ?? 'form');
    errors[field as keyof ServiceFormErrors] ??= issue.message;
  }
  return { ok: false, errors };
}
