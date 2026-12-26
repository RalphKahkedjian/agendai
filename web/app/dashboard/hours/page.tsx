import type { Metadata } from "next";
import { HoursSection } from "@/components/dashboard/HoursSection";

export const metadata: Metadata = { title: "Hours" };

// The section only renders in the browser, once a business is selected, so
// Next.js cannot validate it for instant navigation.
export const instant = false;

export default function HoursPage() {
  return <HoursSection />;
}
