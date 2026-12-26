"use client";

import { ChatWindow } from "../ChatWindow";
import { useBusiness } from "./DashboardShell";
import { PageHeader } from "./PageHeader";

export function AssistantSection() {
  const business = useBusiness();
  return (
    <>
      <PageHeader
        title="Test your assistant"
        description="Chat as a customer would. Bookings made here are real, so cancel your tests in Today."
      />
      <div className="h-[70dvh] min-h-110 overflow-hidden rounded-card border border-line">
        <ChatWindow
          key={business.slug}
          slug={business.slug}
          name={business.name}
        />
      </div>
    </>
  );
}
