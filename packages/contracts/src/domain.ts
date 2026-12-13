import { z } from 'zod';

/** Roles a user can have. One identity, one role. */
export const RoleSchema = z.enum(['customer', 'partner', 'admin']);
export type Role = z.infer<typeof RoleSchema>;

/** Every client application that talks to the API. Tokens are scoped to one of these. */
export const AppScopeSchema = z.enum([
  'customer-app',
  'partner-app',
  'customer-portal',
  'admin-portal',
]);
export type AppScope = z.infer<typeof AppScopeSchema>;

/** Which roles may sign in to which app. Used by the API at login time and by apps for their pickers. */
export const APPS_BY_ROLE: Record<Role, readonly AppScope[]> = {
  customer: ['customer-app', 'customer-portal'],
  partner: ['partner-app'],
  admin: ['admin-portal'],
};

export const BookingStatusSchema = z.enum([
  'requested',
  'assigned',
  'in_progress',
  'done',
  'cancelled',
]);
export type BookingStatus = z.infer<typeof BookingStatusSchema>;

/**
 * Allowed booking status transitions. `done` and `cancelled` are terminal.
 * Shared so the API enforces it and the apps only offer valid next steps.
 */
export const BOOKING_STATUS_TRANSITIONS: Record<BookingStatus, readonly BookingStatus[]> = {
  requested: ['assigned', 'cancelled'],
  assigned: ['in_progress', 'cancelled'],
  in_progress: ['done', 'cancelled'],
  done: [],
  cancelled: [],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return BOOKING_STATUS_TRANSITIONS[from].includes(to);
}

const id = z.string().min(1);
const isoDateTime = z.iso.datetime({ offset: true });

export const UserSchema = z.object({
  id,
  name: z.string().min(1),
  role: RoleSchema,
});
export type User = z.infer<typeof UserSchema>;

export const ServiceSchema = z.object({
  id,
  name: z.string().min(1),
  description: z.string(),
  priceCents: z.number().int().nonnegative(),
  active: z.boolean(),
});
export type Service = z.infer<typeof ServiceSchema>;

export const BookingSchema = z.object({
  id,
  serviceId: id,
  customerId: id,
  partnerId: id.optional(),
  status: BookingStatusSchema,
  scheduledAt: isoDateTime,
  createdAt: isoDateTime,
});
export type Booking = z.infer<typeof BookingSchema>;
