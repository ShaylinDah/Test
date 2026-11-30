import Capabilities from "@/components/crm/Capabilities";
import { H1 } from "@/components/crm/ui";

export default function About() {
  return (
    <div className="rounded-2xl border border-club-900/10 bg-white p-6 sm:p-8">
      <H1 sub="This is a working demo of the member database. Here's what's real and what isn't.">About this preview</H1>
      <Capabilities />
    </div>
  );
}
