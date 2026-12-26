"use client";

import { useCallback, useState } from "react";
import {
  cancelBooking,
  errorMessage,
  listBookings,
  listServices,
  type Booking,
  type Service,
} from "@/lib/api";
import {
  addDays,
  formatDuration,
  formatPrice,
  longDate,
  shortWeekday,
  todayIn,
  weekOf,
} from "@/lib/format";
import { useOnHide } from "@/lib/useOnHide";
import { useResource } from "@/lib/useResource";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Card } from "../Card";
import { EmptyState, ErrorMessage, Loading } from "../Feedback";
import { Field, Input } from "../Field";
import { Icon, type IconName } from "../Icon";
import { useBusiness } from "./DashboardShell";
import { PageHeader } from "./PageHeader";

export function TodaySection() {
  const business = useBusiness();
  // null means "today", so the page stays right after midnight.
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const today = todayIn(business.timezone);
  const day = pickedDay ?? today;

  const fetcher = useCallback(async () => {
    const [bookings, services] = await Promise.all([
      listBookings(business.id, day),
      listServices(business.id),
    ]);
    bookings.sort((a, b) => a.start.localeCompare(b.start));
    return { bookings, services };
  }, [business.id, day]);
  const { data, error, loading, reload } = useResource(fetcher);

  return (
    <>
      <PageHeader
        title={day === today ? "Today" : "Bookings"}
        description={longDate(day)}
      >
        <div className="flex items-end gap-2">
          <Field label="Date">
            <Input
              type="date"
              value={day}
              onChange={(event) => setPickedDay(event.target.value || null)}
            />
          </Field>
          <Button
            variant="secondary"
            icon="refresh"
            onClick={reload}
            disabled={loading}
          >
            Refresh
          </Button>
        </div>
      </PageHeader>

      <div className="flex flex-col gap-5">
        <WeekStrip day={day} today={today} onPick={setPickedDay} />
        {error && <ErrorMessage message={error} onRetry={reload} />}
        {!data && loading && <Loading label="Loading bookings…" />}
        {data && (
          <DayOverview
            key={day}
            businessId={business.id}
            day={day}
            bookings={data.bookings}
            services={data.services}
            onChange={reload}
          />
        )}
      </div>
    </>
  );
}

function WeekStrip({
  day,
  today,
  onPick,
}: {
  day: string;
  today: string;
  onPick: (day: string) => void;
}) {
  const arrowClass =
    "flex w-8 shrink-0 cursor-pointer items-center justify-center rounded-control text-primary transition-colors hover:bg-soft sm:w-11";
  return (
    <div className="flex gap-1 rounded-card border border-line bg-white p-2">
      <button
        type="button"
        aria-label="Previous week"
        onClick={() => onPick(addDays(day, -7))}
        className={arrowClass}
      >
        <Icon name="left" />
      </button>
      <div className="grid min-w-0 flex-1 grid-cols-7 gap-1">
        {weekOf(day).map((date) => {
          const selected = date === day;
          return (
            <button
              key={date}
              type="button"
              aria-label={longDate(date)}
              aria-pressed={selected}
              onClick={() => onPick(date)}
              className={`flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-control transition-colors ${
                selected ? "bg-primary text-soft" : "text-body hover:bg-soft"
              }`}
            >
              <span className="text-xs font-medium">{shortWeekday(date)}</span>
              <span className="mt-0.5 text-lg font-bold tabular-nums">
                {Number(date.slice(8))}
              </span>
              <span
                aria-hidden
                className={`size-1.5 rounded-full ${
                  date !== today
                    ? "bg-transparent"
                    : selected
                      ? "bg-soft"
                      : "bg-primary"
                }`}
              />
            </button>
          );
        })}
      </div>
      <button
        type="button"
        aria-label="Next week"
        onClick={() => onPick(addDays(day, 7))}
        className={arrowClass}
      >
        <Icon name="right" />
      </button>
    </div>
  );
}

function DayOverview({
  businessId,
  day,
  bookings,
  services,
  onChange,
}: {
  businessId: number;
  day: string;
  bookings: Booking[];
  services: Service[];
  onChange: () => void;
}) {
  const servicesById = new Map(services.map((item) => [item.id, item]));
  const revenue = bookings.reduce(
    (sum, booking) => sum + (servicesById.get(booking.service)?.price ?? 0),
    0,
  );
  const minutes = bookings.reduce((sum, booking) => sum + booking.minutes, 0);

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        <Metric
          icon="calendar"
          label="Bookings"
          value={String(bookings.length)}
        />
        <Metric icon="wallet" label="Revenue" value={formatPrice(revenue)} />
        <Metric
          icon="clock"
          label="Booked time"
          value={formatDuration(minutes)}
          className="col-span-2 lg:col-span-1"
        />
      </dl>
      <Card title="Bookings">
        {bookings.length === 0 ? (
          <EmptyState icon="calendar" title="No bookings on this day">
            Share your link so customers can book by chat.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line">
            {bookings.map((booking) => (
              <BookingRow
                key={booking.start}
                booking={booking}
                service={servicesById.get(booking.service)}
                onCancel={() => cancelBooking(businessId, day, booking.start)}
                onCancelled={onChange}
              />
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function Metric({
  icon,
  label,
  value,
  className = "",
}: {
  icon: IconName;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div
      className={`rounded-card border border-line bg-soft p-4 sm:p-6 ${className}`}
    >
      <dt className="flex items-center gap-2 text-sm font-medium text-muted">
        <Icon name={icon} />
        {label}
      </dt>
      <dd className="mt-3 text-4xl font-bold tracking-tight text-heading">
        {value}
      </dd>
    </div>
  );
}

function BookingRow({
  booking,
  service,
  onCancel,
  onCancelled,
}: {
  booking: Booking;
  service: Service | undefined;
  onCancel: () => Promise<void>;
  onCancelled: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useOnHide(() => setConfirming(false));

  async function handleConfirm() {
    setCancelling(true);
    setError(null);
    try {
      await onCancel();
      onCancelled();
    } catch (failure) {
      setError(errorMessage(failure));
      setCancelling(false);
    }
  }

  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="w-14 tabular-nums">
          <span className="block text-lg font-bold text-heading">
            {booking.start}
          </span>
          <span className="block text-xs text-muted">to {booking.end}</span>
        </p>
        <Avatar name={booking.customer_name} tone="soft" />
        <div className="min-w-0 flex-1 basis-32">
          <p className="font-semibold text-heading wrap-anywhere">
            {booking.customer_name}
          </p>
          <a
            href={`tel:${booking.customer_phone.replace(/[^+0-9]/g, "")}`}
            className="text-sm wrap-anywhere hover:underline"
          >
            {booking.customer_phone}
          </a>
        </div>
        <span className="rounded-control border border-line bg-soft px-2.5 py-1 text-xs font-medium">
          {service
            ? `${service.name} · ${formatPrice(service.price)}`
            : `${booking.service} · price unknown`}
        </span>
        {!confirming && (
          <Button
            variant="dangerText"
            aria-label={`Cancel ${booking.customer_name} at ${booking.start}`}
            onClick={() => setConfirming(true)}
          >
            Cancel
          </Button>
        )}
      </div>

      {confirming && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-danger">
            Cancel this booking? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              autoFocus
              disabled={cancelling}
              onClick={() => {
                setConfirming(false);
                setError(null);
              }}
            >
              Keep it
            </Button>
            <Button
              variant="danger"
              disabled={cancelling}
              onClick={handleConfirm}
            >
              {cancelling ? "Cancelling…" : "Yes, cancel"}
            </Button>
          </div>
        </div>
      )}
      {error && (
        <div className="mt-3">
          <ErrorMessage message={error} />
        </div>
      )}
    </li>
  );
}
