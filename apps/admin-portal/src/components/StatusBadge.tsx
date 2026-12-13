import type { BookingStatus } from '@spl/contracts';
import { BOOKING_STATUS_LABELS } from '@spl/contracts';
import { statusColors } from '@spl/ui-tokens';

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span className="badge" style={{ background: statusColors[status] }}>
      {BOOKING_STATUS_LABELS[status]}
    </span>
  );
}
