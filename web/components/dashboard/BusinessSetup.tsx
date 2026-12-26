"use client";

import { useState, type FormEvent } from "react";
import { createBusiness, errorMessage, getBusiness } from "@/lib/api";
import { SLUG_PATTERN, toSlug } from "@/lib/format";
import { BUSINESS_ID_KEY, writeStored } from "@/lib/storage";
import { Button } from "../Button";
import { Card } from "../Card";
import { ChatBubble } from "../ChatBubble";
import { ErrorMessage } from "../Feedback";
import { Field, Input, inputClass } from "../Field";
import { Logo } from "../Logo";

const DEFAULT_TIMEZONE = "Asia/Beirut";

function selectBusiness(id: number) {
  writeStored(BUSINESS_ID_KEY, String(id));
}

export function BusinessSetup() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex flex-col bg-heading px-6 py-8 sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:px-14 lg:py-12">
        <Logo />
        <div className="my-auto max-w-lg pt-8 lg:py-10">
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-soft lg:text-5xl">
            Customers chat. Your calendar fills up.
          </h1>
          <p className="mt-4 text-nav lg:text-lg">
            Add your services and hours, then share one link. The assistant
            checks your free times and books for you.
          </p>
          <ExampleChat />
        </div>
      </section>
      <div className="mx-auto flex w-full max-w-lg flex-col justify-center gap-5 px-4 py-8 lg:py-12">
        <CreateBusinessCard />
        <ExistingBusinessCard />
      </div>
    </main>
  );
}

function ExampleChat() {
  return (
    <figure
      aria-label="Example conversation"
      className="mt-10 hidden flex-col gap-3 rounded-card bg-page p-5 font-chat lg:flex"
    >
      <ChatBubble role="customer" text="Can I get a haircut on Monday?" />
      <ChatBubble
        role="assistant"
        text="Yes! On Monday I have 13:00, 13:15 and 14:00. Which one works for you?"
      />
      <ChatBubble role="customer" text="14:00 please. I'm Rami." />
    </figure>
  );
}

function CreateBusinessCard() {
  const [name, setName] = useState("");
  // null until the slug is edited by hand: until then it follows the name.
  const [customSlug, setCustomSlug] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState(DEFAULT_TIMEZONE);
  const [timezones] = useState(() => [
    ...new Set([DEFAULT_TIMEZONE, ...Intl.supportedValuesOf("timeZone")]),
  ]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slug = customSlug ?? toSlug(name);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const business = await createBusiness({
        name: name.trim(),
        slug,
        phone: phone.trim(),
        timezone,
      });
      selectBusiness(business.id);
    } catch (failure) {
      setError(errorMessage(failure));
      setSaving(false);
    }
  }

  return (
    <Card title="Create a business">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Name">
          <Input
            required
            pattern=".*\S.*"
            title="Enter a name"
            autoComplete="organization"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="Link name" hint={`Your public link: /b/${slug || "…"}`}>
          <Input
            required
            pattern={SLUG_PATTERN}
            title="Use lowercase letters, numbers and single dashes"
            autoCapitalize="none"
            value={slug}
            onChange={(event) => setCustomSlug(event.target.value)}
          />
        </Field>
        <Field label="Phone">
          <Input
            required
            type="tel"
            pattern=".*[0-9].*"
            title="Enter a phone number"
            autoComplete="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </Field>
        <Field label="Time zone">
          <select
            className={inputClass}
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
          >
            {timezones.map((zone) => (
              <option key={zone}>{zone}</option>
            ))}
          </select>
        </Field>
        {error && <ErrorMessage message={error} />}
        <Button type="submit" disabled={saving}>
          {saving ? "Creating…" : "Create business"}
        </Button>
      </form>
    </Card>
  );
}

function ExistingBusinessCard() {
  const [id, setId] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setChecking(true);
    setError(null);
    try {
      const business = await getBusiness(Number(id));
      selectBusiness(business.id);
    } catch (failure) {
      setError(errorMessage(failure));
      setChecking(false);
    }
  }

  return (
    <Card title="Already have a business?">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Business ID">
          <Input
            required
            type="number"
            min={1}
            step={1}
            inputMode="numeric"
            value={id}
            onChange={(event) => setId(event.target.value)}
          />
        </Field>
        {error && <ErrorMessage message={error} />}
        <Button type="submit" variant="secondary" disabled={checking}>
          {checking ? "Opening…" : "Open dashboard"}
        </Button>
      </form>
    </Card>
  );
}
