import type { Metadata } from "next";
import Shell from "@/components/crm/Shell";

export const metadata: Metadata = { title: "Member area" };

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>{children}</Shell>
  );
}
