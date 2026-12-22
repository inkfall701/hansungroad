export const TERMS = ['SPRING', 'SUMMER', 'FALL', 'WINTER'] as const;
export type Term = typeof TERMS[number];
export type Slot = { year: number; term: Term };
export type Entry = Slot & { code: string };
export type Catalog = {
  code: string; name: string; kind: 'COURSE' | 'PROGRAM' | 'EXTERNAL';
  credits: number; points: number; baseCategory: string; tracks: string[];
  prerequisites: string[]; offeredTerms: Term[]; equivalenceGroup: string | null;
  verified: boolean; demo: boolean;
};
export type History = Entry & {
  status: 'DONE' | 'DOING' | 'FAILED' | 'CANCELLED' | 'UNKNOWN';
  recognitionVerified: boolean; grade?: string | null;
};
export type Student = { entryYear: number; currentYear: number; currentTerm: Term; studyTerm: number; track1?: string; track2?: string };
export type Draft = {
  name: string; track1: string; track2: string; goal: string;
  leaveTerms: Slot[]; futureGoals: string[]; items: Entry[];
};
export type Rules = {
  minTotalCredits: number; minGeneralCredits: number; minPoints: number;
  regularLimit: number | null; seasonalLimit: number | null;
  tracks: Record<string, { minCredits: number; required: string[] }>;
};
export type Basis = { id: string; version: number; verified: boolean; rules: Rules; sources: unknown } | null;
export type Context = { profile: Student; history: History[]; catalog: Catalog[]; basis: Basis; actualLeaves?: Slot[] };
export const ordinal = (s: Slot) => s.year * 4 + TERMS.indexOf(s.term);
export const sameSlot = (a: Slot, b: Slot) => ordinal(a) === ordinal(b);
export const current = (c: Context): Slot => ({ year: c.profile.currentYear, term: c.profile.currentTerm });
export const key = (e: Entry) => `${e.code}@${e.year}:${e.term}`;

export function nextRegular(s: Slot): Slot {
  return s.term === 'SPRING' || s.term === 'SUMMER'
    ? { year: s.year, term: 'FALL' } : { year: s.year + 1, term: 'SPRING' };
}
