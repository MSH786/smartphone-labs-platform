import {
  BookingResponseSchema,
  DemoLoginResponseSchema,
  DemoUsersResponseSchema,
  HealthResponseSchema,
  ListBookingsResponseSchema,
  ListPartnersResponseSchema,
  ListServicesResponseSchema,
  ServiceResponseSchema,
  type AdminAssignBookingRequest,
  type AppScope,
  type BookingStatus,
  type CreateBookingRequest,
  type UpsertServiceRequest,
} from '@spl/contracts';
import { request, type RequestConfig } from './request.js';

export type ApiClientConfig = RequestConfig;

/** Typed functions for every endpoint. Create one per app with `createApiClient`. */
export function createApiClient(config: ApiClientConfig) {
  return {
    health: () => request(config, { method: 'GET', path: '/health', schema: HealthResponseSchema }),

    // Auth (demo)
    listDemoUsers: () =>
      request(config, { method: 'GET', path: '/auth/demo-users', schema: DemoUsersResponseSchema }),
    demoLogin: (userId: string, app: AppScope) =>
      request(config, {
        method: 'POST',
        path: '/auth/demo-login',
        body: { userId, app },
        schema: DemoLoginResponseSchema,
      }),

    // Customer
    listServices: () =>
      request(config, { method: 'GET', path: '/services', schema: ListServicesResponseSchema }),
    createBooking: (body: CreateBookingRequest) =>
      request(config, { method: 'POST', path: '/bookings', body, schema: BookingResponseSchema }),
    listMyBookings: () =>
      request(config, {
        method: 'GET',
        path: '/bookings/mine',
        schema: ListBookingsResponseSchema,
      }),

    // Partner
    listAssignedBookings: () =>
      request(config, {
        method: 'GET',
        path: '/bookings/assigned',
        schema: ListBookingsResponseSchema,
      }),
    updateBookingStatus: (bookingId: string, status: BookingStatus) =>
      request(config, {
        method: 'PATCH',
        path: `/bookings/${encodeURIComponent(bookingId)}/status`,
        body: { status },
        schema: BookingResponseSchema,
      }),

    // Admin
    adminListBookings: (status?: BookingStatus) =>
      request(config, {
        method: 'GET',
        path: '/admin/bookings',
        query: { status },
        schema: ListBookingsResponseSchema,
      }),
    adminAssignBooking: (bookingId: string, body: AdminAssignBookingRequest) =>
      request(config, {
        method: 'PATCH',
        path: `/admin/bookings/${encodeURIComponent(bookingId)}/assign`,
        body,
        schema: BookingResponseSchema,
      }),
    adminListServices: () =>
      request(config, {
        method: 'GET',
        path: '/admin/services',
        schema: ListServicesResponseSchema,
      }),
    adminListPartners: () =>
      request(config, {
        method: 'GET',
        path: '/admin/partners',
        schema: ListPartnersResponseSchema,
      }),
    /** Creates when `serviceId` is omitted, otherwise updates. */
    adminUpsertService: (body: UpsertServiceRequest, serviceId?: string) =>
      request(config, {
        method: serviceId ? 'PUT' : 'POST',
        path: serviceId ? `/admin/services/${encodeURIComponent(serviceId)}` : '/admin/services',
        body,
        schema: ServiceResponseSchema,
      }),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
