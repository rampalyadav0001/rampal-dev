import type { Metadata } from "next";
import AdminConsole from "@/components/AdminConsole";

export const metadata: Metadata = {
  title: "Studio Admin Panel",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}
