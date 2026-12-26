/** @startingPoint section="Inputs" subtitle="Date, month, time, and date and time: typed into, or picked from one calendar" viewport="860x980" */
export type DateKind = 'date' | 'month' | 'time' | 'datetime-local';
export interface CalendarPanelProps {
  kind?: DateKind;
  /** The browser's own value: 2026-12-26, 2026-12, 14:05 or 2026-12-26T14:05. Empty when nothing is chosen. */
  value?: string;
  /** Days and months outside these cannot be chosen. */
  min?: string;
  max?: string;
  /** The time in Lusaka, 2026-12-26T14:05. Left out, it is read from the clock. */
  now?: string;
  /** Leaves out Clear. */
  required?: boolean;
  /** The new value, and whether the panel is finished with. */
  onPick: (value: string, done: boolean) => void;
  style?: React.CSSProperties;
}
export function CalendarPanel(props: CalendarPanelProps): JSX.Element;
export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'style' | 'onChange' | 'type' | 'value' | 'size'> {
  kind?: DateKind;
  value?: string;
  onChange?: (value: string) => void;
  now?: string;
  invalid?: boolean;
  style?: React.CSSProperties;
}
export function DateInput(props: DateInputProps): JSX.Element;
export const CALENDAR_MONTHS: string[];
export const CALENDAR_DAYS: string[];
export function calendarDays(month: string): Array<string | null>;
export function calendarMove(month: string, by: number): string;
export function calendarOpen(value: string, min?: string, max?: string): boolean;
export function lusakaNow(at?: Date): string;
