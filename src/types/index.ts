export type PracticeType =
  | "woodfish"
  | "incense"
  | "sutra_copy"
  | "sutra_read"
  | "sit";

export interface PracticeEvent {
  id: string;
  type: PracticeType;
  sutraId?: string;
  durationSeconds: number;
  timestamp: number;
}

export interface Lamp {
  id: string;
  wish: string;
  x: number;
  z: number;
  ts: number;
}

export interface SutraParagraph {
  id: string;
  original: string;
  plain: string;
}

export interface Sutra {
  id: string;
  title: string;
  translator: string;
  category: string;
  paragraphs: SutraParagraph[];
}

export interface CbetaSearchItem {
  n: string;
  label: string;
  work: string | null;
}
