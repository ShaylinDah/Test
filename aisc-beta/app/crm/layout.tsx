import type { Metadata } from "next";
import { CrmProvider } from "@/lib/crm/store";
import Shell from "@/components/crm/Shell";

export const metadata: Metadata = { title: "Member area" };

export default function CrmLayout({ children }: { children: React.ReactNode }) {
  return (
    <CrmProvider>
      <Shell>{children}</Shell>
    </CrmProvider>
  );
}
