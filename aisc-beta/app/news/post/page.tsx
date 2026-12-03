import type { Metadata } from "next";
import { NewsArticleFromQuery } from "@/components/SiteContent";

export const metadata: Metadata = { title: "News" };

// Posts added from the member area's News and events tool open here.
export default function Page() {
  return <NewsArticleFromQuery />;
}
