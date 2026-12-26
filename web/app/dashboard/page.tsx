import type { Metadata } from "next";
import { TodaySection } from "@/components/dashboard/TodaySection";

export const metadata: Metadata = { title: "Today" };

// The section only renders in the browser, once a business is selected, so
// Next.js cannot validate it for instant navigation.
export const instant = false;

export default function TodayPage() {
  return <TodaySection />;
}
