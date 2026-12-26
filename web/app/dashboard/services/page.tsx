import type { Metadata } from "next";
import { ServicesSection } from "@/components/dashboard/ServicesSection";

export const metadata: Metadata = { title: "Services" };

// The section only renders in the browser, once a business is selected, so
// Next.js cannot validate it for instant navigation.
export const instant = false;

export default function ServicesPage() {
  return <ServicesSection />;
}
