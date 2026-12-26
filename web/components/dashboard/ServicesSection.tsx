"use client";

import { useCallback, useState, type FormEvent } from "react";
import {
  createService,
  errorMessage,
  listServices,
  type Service,
} from "@/lib/api";
import { formatPrice, SLUG_PATTERN, toSlug } from "@/lib/format";
import { useOnHide } from "@/lib/useOnHide";
import { useResource } from "@/lib/useResource";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Card } from "../Card";
import { EmptyState, ErrorMessage, Loading } from "../Feedback";
import { Field, Input } from "../Field";
import { useBusiness } from "./DashboardShell";
import { PageHeader } from "./PageHeader";

export function ServicesSection() {
  const business = useBusiness();
  const fetcher = useCallback(() => listServices(business.id), [business.id]);
  const { data: services, error, loading, reload } = useResource(fetcher);

  return (
    <>
      <PageHeader
        title="Services"
        description="What customers can book, with its length and price."
      />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_22rem]">
        <Card title="Your services">
          {error && <ErrorMessage message={error} onRetry={reload} />}
          {!services && loading && <Loading label="Loading services…" />}
          {services && <ServiceList services={services} />}
        </Card>
        <AddServiceCard businessId={business.id} onAdded={reload} />
      </div>
    </>
  );
}

function ServiceList({ services }: { services: Service[] }) {
  if (services.length === 0) {
    return (
      <EmptyState icon="list" title="No services yet">
        Add your first one so customers can book.
      </EmptyState>
    );
  }
  return (
    <ul className="divide-y divide-line">
      {services.map((service) => (
        <li
          key={service.id}
          className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
        >
          <Avatar name={service.name} tone="soft" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-heading wrap-anywhere">
              {service.name}
            </p>
            <p className="mt-0.5 text-xs text-muted wrap-anywhere">
              ID: {service.id}
            </p>
          </div>
          <span className="shrink-0 rounded-control border border-line bg-soft px-2.5 py-1 text-xs font-medium">
            {service.minutes} min
          </span>
          <span className="min-w-10 shrink-0 text-right text-lg font-bold text-heading tabular-nums">
            {formatPrice(service.price)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function AddServiceCard({
  businessId,
  onAdded,
}: {
  businessId: number;
  onAdded: () => void;
}) {
  const [name, setName] = useState("");
  // null until the ID is edited by hand: until then it follows the name.
  const [customId, setCustomId] = useState<string | null>(null);
  const [minutes, setMinutes] = useState("30");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);
  useOnHide(() => setAdded(null));

  const id = customId ?? toSlug(name);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setAdded(null);
    try {
      const service = await createService(businessId, {
        id,
        name: name.trim(),
        minutes: Number(minutes),
        price: Number(price),
      });
      setAdded(service.name);
      setName("");
      setCustomId(null);
      setMinutes("30");
      setPrice("");
      onAdded();
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card title="Add a service">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Field label="Name">
            <Input
              required
              pattern=".*\S.*"
              title="Enter a name"
              placeholder="Haircut"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Field label="ID" hint="Must be unique, and cannot be changed later.">
            <Input
              required
              pattern={SLUG_PATTERN}
              title="Use lowercase letters, numbers and single dashes"
              autoCapitalize="none"
              placeholder="haircut"
              value={id}
              onChange={(event) => setCustomId(event.target.value)}
            />
          </Field>
          <Field label="Length (minutes)">
            <Input
              required
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={minutes}
              onChange={(event) => setMinutes(event.target.value)}
            />
          </Field>
          <Field label="Price">
            <Input
              required
              type="number"
              min={0}
              step="0.01"
              inputMode="decimal"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </Field>
        </div>
        {error && <ErrorMessage message={error} />}
        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" icon="plus" disabled={saving}>
            {saving ? "Adding…" : "Add service"}
          </Button>
          <p role="status" className="text-sm">
            {added && `${added} was added.`}
          </p>
        </div>
      </form>
    </Card>
  );
}
