"use client";

import { useState } from "react";
import { useOnHide } from "@/lib/useOnHide";
import { Avatar } from "../Avatar";
import { Button } from "../Button";
import { Card } from "../Card";
import { ChatBubble } from "../ChatBubble";
import { WELCOME } from "../ChatWindow";
import { ErrorMessage } from "../Feedback";
import { Field, Input } from "../Field";
import { Icon } from "../Icon";
import { useBusiness } from "./DashboardShell";
import { PageHeader } from "./PageHeader";

export function ShareSection() {
  const business = useBusiness();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  useOnHide(() => setStatus("idle"));
  // Safe to read here: DashboardShell only renders its children in the browser.
  const url = `${window.location.origin}/b/${encodeURIComponent(business.slug)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <>
      <PageHeader
        title="Share"
        description="Send this link to your customers, or add it to your social pages."
      />
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_20rem]">
        <Card title="Your booking link">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Field label="Public link">
                <Input
                  readOnly
                  value={url}
                  onFocus={(event) => event.target.select()}
                />
              </Field>
            </div>
            <Button
              icon={status === "copied" ? "check" : "copy"}
              onClick={handleCopy}
            >
              {status === "copied" ? "Copied" : "Copy"}
            </Button>
            <span role="status" className="sr-only">
              {status === "copied" && "Link copied."}
            </span>
          </div>
          {status === "failed" && (
            <div className="mt-4">
              <ErrorMessage message="Your browser blocked copying. Select the link and copy it by hand." />
            </div>
          )}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-primary underline underline-offset-4 hover:text-body"
          >
            Open the chat page
            <Icon name="open" className="size-4.5" />
          </a>
        </Card>
        <ChatPreview name={business.name} />
      </div>
    </>
  );
}

function ChatPreview({ name }: { name: string }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-card border border-line font-chat">
        <div className="flex items-center gap-3 bg-heading px-4 py-3">
          <Avatar name={name} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-soft">{name}</p>
            <p className="text-xs text-nav">Booking assistant</p>
          </div>
        </div>
        <div className="flex min-h-56 flex-col justify-end gap-3 p-4">
          <ChatBubble role="assistant" text={WELCOME} />
        </div>
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted">
        What customers see first
      </figcaption>
    </figure>
  );
}
