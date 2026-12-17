// Sample answers from the public Join form, waiting in the admins' "New sign-ups" list.
// Made-up people with example.com addresses.
import type { Signup } from "./types";

export const sampleSignups: Signup[] = [
  {
    id: "s1", date: "2026-12-14", kind: "player", sport: "Hockey", ageGroup: "Adult (18+)", competition: "Men's",
    teams: "Division 1 Men", position: "Midfielder", name: "Rohan Mistry", email: "rohan.mistry@example.com", phone: "021 555 0141",
    message: "Played for Waitakere until 2024. Keen to get back into it.", status: "new",
  },
  {
    id: "s2", date: "2026-12-15", kind: "youth", sport: "Hockey", ageGroup: "Youth (13 to 17)", competition: "Youth",
    teams: "Youth U18", position: "Defender", name: "Priya Patel", email: "priya.patel@example.com", phone: "022 555 0192",
    playerName: "Arjun Patel", playerAge: "15", status: "new",
  },
  {
    id: "s3", date: "2026-12-15", kind: "youth", sport: "Hockey", ageGroup: "Junior (5 to 12)", competition: "Juniors",
    teams: "Juniors Year 5 to 8", name: "Sunil Naidu", email: "sunil.naidu@example.com", phone: "027 555 0177",
    playerName: "Kavi Naidu", playerAge: "10", message: "Kavi has never played before.", status: "new",
  },
  {
    id: "s4", date: "2026-12-16", kind: "associate", sport: "Associate member (not playing)", name: "Meena Desai",
    email: "meena.desai@example.com", phone: "021 555 0163", connection: "My father played for AISC in the 1970s", status: "new",
  },
];
