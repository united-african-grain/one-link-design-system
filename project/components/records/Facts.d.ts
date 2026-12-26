export interface Fact {
  label: React.ReactNode;
  /** A value that does not exist is blank, never "None". */
  value?: React.ReactNode;
  /** Takes the whole row: a note, an address. */
  wide?: boolean;
}
export interface FactsProps {
  items?: Array<Fact>;
  /** The narrowest a column may get, in px. Default 180. */
  min?: number;
  /** One fact under another, for a narrow side panel. */
  stack?: boolean;
  style?: React.CSSProperties;
}
export function Facts(props: FactsProps): JSX.Element;
