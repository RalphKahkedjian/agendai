"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import { getBusiness, type Business } from "@/lib/api";
import { BUSINESS_ID_KEY, useStored, writeStored } from "@/lib/storage";
import { useResource } from "@/lib/useResource";
import { Button } from "../Button";
import { ErrorMessage, Loading } from "../Feedback";
import { Sidebar } from "../Sidebar";
import { BusinessSetup } from "./BusinessSetup";

const BusinessContext = createContext<Business | null>(null);

/** The selected business. Only for components inside DashboardShell. */
export function useBusiness(): Business {
  const business = useContext(BusinessContext);
  if (!business) throw new Error("useBusiness needs a DashboardShell parent");
  return business;
}

function clearBusiness() {
  writeStored(BUSINESS_ID_KEY, null);
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const storedId = useStored(BUSINESS_ID_KEY);

  if (storedId === undefined) return <CenteredLoading />;

  const businessId = Number(storedId);
  if (!Number.isInteger(businessId) || businessId < 1) return <BusinessSetup />;

  return (
    <BusinessLoader key={businessId} businessId={businessId}>
      {children}
    </BusinessLoader>
  );
}

function CenteredLoading() {
  return (
    <main className="flex min-h-dvh items-center justify-center">
      <Loading />
    </main>
  );
}

function BusinessLoader({
  businessId,
  children,
}: {
  businessId: number;
  children: ReactNode;
}) {
  const fetcher = useCallback(() => getBusiness(businessId), [businessId]);
  const { data: business, error, reload } = useResource(fetcher);

  if (business) {
    return (
      <BusinessContext value={business}>
        <div className="flex min-h-dvh flex-col md:flex-row">
          <Sidebar business={business} onSwitch={clearBusiness} />
          <main className="mx-auto w-full max-w-6xl min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10 lg:px-12">
            {children}
          </main>
        </div>
      </BusinessContext>
    );
  }

  if (error) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-4">
        <h1 className="text-xl font-semibold text-heading">
          Could not open business {businessId}
        </h1>
        <ErrorMessage message={error} onRetry={reload} />
        <Button variant="secondary" onClick={clearBusiness}>
          Choose another business
        </Button>
      </main>
    );
  }

  return <CenteredLoading />;
}
