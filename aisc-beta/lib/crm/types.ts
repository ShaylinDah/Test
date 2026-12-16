export type HistoryItem = { date: string; text: string; by?: string };
export type Member = { id: string; f: Record<string, string>; history: HistoryItem[]; source: "sample" | "sheet" | "import" };
export type Session = { id: string; team: string; kind: "Training" | "Game" | "Event"; date: string; present: string[] };
export type Issue = { id: string; memberId: string; item: string; size: string; date: string; returned: boolean };
export type Message = { id: string; date: string; from: string; to: string; subject: string; body: string; recipients: number };
export type Account = { username: string; hash: string };
/** A game-day line-up: who starts in each position, who is on the bench, and who can't play. */
export type Lineup = { id: string; team: string; date: string; time?: string; opponent: string; venue?: string; formation: string; spots: Record<string, string>; bench: string[]; unavailable: string[]; published: boolean; by?: string; updated: string };
