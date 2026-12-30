export interface WrongBookEntry {
  n: number;
  ts: number;
}

export type WrongBook = Record<string, WrongBookEntry>;

export interface DifficultyStat {
  attempts: number;
  best: number;
}

export type Stats = Record<string, DifficultyStat>;
