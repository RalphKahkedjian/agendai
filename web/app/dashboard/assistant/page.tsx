import type { Metadata } from "next";
import { AssistantSection } from "@/components/dashboard/AssistantSection";

export const metadata: Metadata = { title: "Assistant" };

// The section only renders in the browser, once a business is selected, so
// Next.js cannot validate it for instant navigation.
export const instant = false;

export default function AssistantPage() {
  return <AssistantSection />;
}
