"use client";

import { useCallback, useState, type FormEvent } from "react";
import {
  errorMessage,
  getHours,
  setHours,
  WEEKDAYS,
  type DayHours,
  type WeekHours,
  type Weekday,
} from "@/lib/api";
import { useOnHide } from "@/lib/useOnHide";
import { useResource } from "@/lib/useResource";
import { Button } from "../Button";
import { Card } from "../Card";
import { ErrorMessage, Loading } from "../Feedback";
import { Input } from "../Field";
import { useBusiness } from "./DashboardShell";
import { PageHeader } from "./PageHeader";

const DEFAULT_HOURS: DayHours = { open: "09:00", close: "17:00" };

export function HoursSection() {
  const business = useBusiness();
  const fetcher = useCallback(() => getHours(business.id), [business.id]);
  const { data: hours, error, loading, reload } = useResource(fetcher);

  return (
    <>
      <PageHeader
        title="Hours"
        description="Customers can only book while you are open."
      />
      <Card title="Weekly hours">
        {error && <ErrorMessage message={error} onRetry={reload} />}
        {!hours && loading && <Loading label="Loading hours…" />}
        {hours && (
          <HoursEditor
            key={business.id}
            businessId={business.id}
            initialHours={hours}
          />
        )}
      </Card>
    </>
  );
}

function dayLabel(day: Weekday): string {
  return day[0].toUpperCase() + day.slice(1);
}

/** The API only checks the HH:MM format, so the order is checked here. */
function findProblem(week: WeekHours): string | null {
  for (const day of WEEKDAYS) {
    const hours = week[day];
    // HH:MM strings sort in time order.
    if (hours && hours.open >= hours.close) {
      return `${dayLabel(day)}: the closing time must be after the opening time.`;
    }
  }
  return null;
}

function HoursEditor({
  businessId,
  initialHours,
}: {
  businessId: number;
  initialHours: WeekHours;
}) {
  const [week, setWeek] = useState(initialHours);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useOnHide(() => setSaved(false));

  function updateDay(day: Weekday, hours: DayHours | null) {
    setWeek((current) => ({ ...current, [day]: hours }));
    setSaved(false);
    setError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = findProblem(week);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      setWeek(await setHours(businessId, week));
      setSaved(true);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <fieldset disabled={saving} className="min-w-0 divide-y divide-line">
        {WEEKDAYS.map((day) => (
          <DayRow
            key={day}
            day={day}
            hours={week[day]}
            onChange={(hours) => updateDay(day, hours)}
          />
        ))}
      </fieldset>
      {error && (
        <div className="mt-4">
          <ErrorMessage message={error} />
        </div>
      )}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save hours"}
        </Button>
        <p role="status" className="text-sm">
          {saved && "Hours saved."}
        </p>
      </div>
    </form>
  );
}

/** Shows the open hours on a midnight-to-midnight track. Decorative. */
function DayBar({ hours }: { hours: DayHours | null }) {
  const start = hours ? dayPercent(hours.open) : 0;
  const end = hours ? dayPercent(hours.close) : 0;
  return (
    <span
      aria-hidden
      className="relative hidden h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-soft lg:block"
    >
      {end > start && (
        <span
          className="absolute inset-y-0 rounded-full bg-primary"
          style={{ left: `${start}%`, width: `${end - start}%` }}
        />
      )}
    </span>
  );
}

/** "12:00" -> 50. An empty time field gives 0. */
function dayPercent(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return ((hours * 60 + (minutes || 0)) / (24 * 60)) * 100;
}

function DayRow({
  day,
  hours,
  onChange,
}: {
  day: Weekday;
  hours: DayHours | null;
  onChange: (hours: DayHours | null) => void;
}) {
  // Brings the times back when "Closed" is switched on and off again.
  const [lastHours, setLastHours] = useState(hours ?? DEFAULT_HOURS);
  const label = dayLabel(day);

  return (
    <div className="flex min-h-19 flex-wrap items-center gap-x-6 gap-y-2 py-4 sm:py-3">
      <p className="w-24 font-semibold text-heading">{label}</p>
      <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          className="peer sr-only"
          aria-label={`${label} closed`}
          checked={hours === null}
          onChange={(event) => {
            if (event.target.checked && hours) setLastHours(hours);
            onChange(event.target.checked ? null : lastHours);
          }}
        />
        <span
          aria-hidden
          className="flex h-6 w-10 items-center rounded-full bg-line p-0.5 transition-colors peer-checked:bg-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary before:size-5 before:rounded-full before:bg-white before:transition-transform peer-checked:before:translate-x-4"
        />
        Closed
      </label>
      <DayBar hours={hours} />
      {hours && (
        <div className="flex w-full flex-wrap items-center gap-2 text-sm sm:w-auto">
          <Input
            required
            type="time"
            aria-label={`${label} opening time`}
            className="min-w-32 flex-1 sm:w-36"
            value={hours.open}
            onChange={(event) =>
              onChange({ ...hours, open: event.target.value })
            }
          />
          to
          <Input
            required
            type="time"
            aria-label={`${label} closing time`}
            className="min-w-32 flex-1 sm:w-36"
            value={hours.close}
            onChange={(event) =>
              onChange({ ...hours, close: event.target.value })
            }
          />
        </div>
      )}
    </div>
  );
}
