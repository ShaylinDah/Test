import type { Metadata } from "next";
import { PageHero } from "@/components/ui";
import { EventsList } from "@/components/SiteContent";

export const metadata: Metadata = { title: "Events" };

export default function Events() {
  return (
    <>
      <PageHero eyebrow="Club calendar" title="Events and club days" intro="Socials, prizegivings, tournaments and meetings, all in one place. Admins add and update events from the News and events tool in the member area." />
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EventsList />
      </div>
    </>
  );
}
