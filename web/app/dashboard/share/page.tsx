import type { Metadata } from "next";
import { ShareSection } from "@/components/dashboard/ShareSection";

export const metadata: Metadata = { title: "Share" };

// The section only renders in the browser, once a business is selected, so
// Next.js cannot validate it for instant navigation.
export const instant = false;

export default function SharePage() {
  return <ShareSection />;
}
