import { z } from 'zod';
import {
  AppScopeSchema,
  BookingSchema,
  BookingStatusSchema,
  RoleSchema,
  ServiceSchema,
  UserSchema,
} from './domain.js';

// ---------- Errors ----------

/** Shape of every non-2xx JSON body the API returns. */
export const ApiErrorBodySchema = z.object({
  statusCode: z.number().int(),
  message: z.string(),
  issues: z.array(z.object({ path: z.string(), message: z.string() })).optional(),
});
export type ApiErrorBody = z.infer<typeof ApiErrorBodySchema>;

// ---------- Health ----------

export const HealthResponseSchema = z.object({ status: z.literal('ok') });
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// ---------- Auth (DEMO ONLY) ----------

/** GET /auth/demo-users: seeded users for the demo login picker. */
export const DemoUsersResponseSchema = z.array(UserSchema);
export type DemoUsersResponse = z.infer<typeof DemoUsersResponseSchema>;

/** POST /auth/demo-login */
export const DemoLoginRequestSchema = z.object({
  userId: z.string().min(1, 'userId is required'),
  app: AppScopeSchema,
});
export type DemoLoginRequest = z.infer<typeof DemoLoginRequestSchema>;

export const DemoLoginResponseSchema = z.object({
  token: z.string().min(1),
  user: UserSchema,
  scopes: z.array(AppScopeSchema),
});
export type DemoLoginResponse = z.infer<typeof DemoLoginResponseSchema>;

/** Claims inside the signed demo token. */
export const TokenClaimsSchema = z.object({
  sub: z.string().min(1),
  role: RoleSchema,
  scopes: z.array(AppScopeSchema),
  exp: z.number().int(),
});
export type TokenClaims = z.infer<typeof TokenClaimsSchema>;

// ---------- Services ----------

/** GET /services (active services only) and GET /admin/services (all). */
export const ListServicesResponseSchema = z.array(ServiceSchema);
export type ListServicesResponse = z.infer<typeof ListServicesResponseSchema>;

/** POST /admin/services and PUT /admin/services/:id */
export const UpsertServiceRequestSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  description: z.string().trim().max(500, 'Description must be 500 characters or fewer'),
  priceCents: z
    .number({ error: 'Price must be a number' })
    .int('Price must be a whole number of cents')
    .nonnegative('Price cannot be negative'),
  active: z.boolean(),
});
export type UpsertServiceRequest = z.infer<typeof UpsertServiceRequestSchema>;

export const ServiceResponseSchema = ServiceSchema;

// ---------- Bookings ----------

/** POST /bookings (customer) */
export const CreateBookingRequestSchema = z.object({
  serviceId: z.string().min(1, 'Choose a service'),
  scheduledAt: z.iso.datetime({ offset: true, error: 'scheduledAt must be an ISO date-time' }),
});
export type CreateBookingRequest = z.infer<typeof CreateBookingRequestSchema>;

export const BookingResponseSchema = BookingSchema;

/** GET /bookings/mine, GET /bookings/assigned, GET /admin/bookings */
export const ListBookingsResponseSchema = z.array(BookingSchema);
export type ListBookingsResponse = z.infer<typeof ListBookingsResponseSchema>;

/** PATCH /bookings/:id/status (partner) */
export const UpdateBookingStatusRequestSchema = z.object({
  status: BookingStatusSchema,
});
export type UpdateBookingStatusRequest = z.infer<typeof UpdateBookingStatusRequestSchema>;

/** GET /admin/bookings?status= */
export const AdminListBookingsQuerySchema = z.object({
  status: BookingStatusSchema.optional(),
});
export type AdminListBookingsQuery = z.infer<typeof AdminListBookingsQuerySchema>;

/** PATCH /admin/bookings/:id/assign */
export const AdminAssignBookingRequestSchema = z.object({
  partnerId: z.string().min(1, 'Choose a partner'),
});
export type AdminAssignBookingRequest = z.infer<typeof AdminAssignBookingRequestSchema>;

/** GET /admin/partners */
export const ListPartnersResponseSchema = z.array(UserSchema);
export type ListPartnersResponse = z.infer<typeof ListPartnersResponseSchema>;
