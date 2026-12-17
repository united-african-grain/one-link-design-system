/** @startingPoint section="Inputs" subtitle="Find one record by typing part of its number, name or plate; open it to check, then choose it (UAG-435)" viewport="420x560" */
export interface RecordSearchResult {
  /** A handle for the record. Never a stored id, and never shown. */
  key: string;
  main: string;
  detail: string;
  /** This login has a page for the record, so the row has Open. */
  open: boolean;
}
export interface RecordSearchAnswer {
  /** At most eight. */
  results: RecordSearchResult[];
  /** More records match, counting only ones this login may see. */
  more?: boolean;
  /** Nothing matched: the results are the nearest names. */
  closest?: boolean;
}
export interface RecordSearchRecord {
  key: string;
  main: string;
  /** The record's page, when this login has one. */
  href?: string | null;
  facts: Array<{ label: string; value: string }>;
}
export const RECORD_SEARCH_WORDS: Readonly<Record<'more' | 'closest' | 'failed' | 'again' | 'open' | 'choose' | 'page', string>>;
export const RECORD_SEARCH_PAUSE: 150;
export function recordSearchNone(word: string, typed: string): string;
export function recordSearchSaid(word: string, typed: string, answer: RecordSearchAnswer | null): string;
export function recordSearchParts(line: string, typed: string): Array<{ text: string; hit: boolean }>;

export interface RecordSearchListProps {
  id?: string;
  word?: string;
  typed?: string;
  answer?: RecordSearchAnswer | null;
  failed?: boolean;
  active?: number;
  onOpenCell?: boolean;
  onPick?: (result: RecordSearchResult) => void;
  onOpen?: (result: RecordSearchResult, newTab: boolean) => void;
  onAgain?: () => void;
  onHover?: (index: number) => void;
  style?: React.CSSProperties;
}
export function RecordSearchList(props: RecordSearchListProps): JSX.Element;

export interface RecordSearchChosenProps { text: string; href?: string | null; word?: string; disabled?: boolean; onClear?: () => void }
export function RecordSearchChosen(props: RecordSearchChosenProps): JSX.Element;

export interface RecordSearchSheetProps { record: RecordSearchRecord | null; word?: string; contained?: boolean; onChoose?: () => void; onClose?: () => void }
export function RecordSearchSheet(props: RecordSearchSheetProps): JSX.Element | null;

export interface RecordSearchProps {
  /** The record's own word in "No customer matches 'lakeveiw'.": customer, truck, sales contract. */
  word?: string;
  /** "Type a name", "Type a number or name" or "Type a plate". */
  hint?: string;
  /** The record already chosen. */
  value?: { text: string; href?: string | null } | null;
  search: (typed: string) => Promise<RecordSearchAnswer>;
  /** Reads the one record, for Open and for a pick. */
  read: (key: string) => Promise<RecordSearchRecord>;
  onPick?: (record: RecordSearchRecord) => void;
  /** The x. The form also clears the fields that depend on this one. */
  onClear?: () => void;
  disabled?: boolean;
  invalid?: boolean;
  style?: React.CSSProperties;
}
export function RecordSearch(props: RecordSearchProps): JSX.Element;
