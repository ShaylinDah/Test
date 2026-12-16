export type HistoryItem = { date: string; text: string; by?: string };
export type Member = { id: string; f: Record<string, string>; history: HistoryItem[]; source: "sample" | "sheet" | "import" };
export type Session = { id: string; team: string; kind: "Training" | "Game" | "Event"; date: string; present: string[] };
export type Issue = { id: string; memberId: string; item: string; size: string; date: string; returned: boolean };
export type Message = { id: string; date: string; from: string; to: string; subject: string; body: string; recipients: number };
export type Account = { username: string; hash: string };
/** Answers from the public Join form, waiting for an admin to approve them. */
export type Signup = {
  id: string; date: string; kind: "player" | "youth" | "associate";
  sport: string; ageGroup?: string; competition?: string; teams?: string; position?: string;
  name: string; email: string; phone: string; playerName?: string; playerAge?: string;
  connection?: string; message?: string;
  status: "new" | "approved" | "declined"; memberId?: string; parentId?: string; decidedBy?: string; decided?: string;
};
/** A sign-in invite emailed to a new member (or a junior's parent). */
export type Invite = { username: string; to: string; sent: string; count: number; accepted?: string };
/** A game-day line-up: who starts in each position, who is on the bench, and who can't play. */
export type Lineup = { id: string; team: string; date: string; time?: string; opponent: string; venue?: string; formation: string; spots: Record<string, string>; bench: string[]; unavailable: string[]; published: boolean; by?: string; updated: string };
