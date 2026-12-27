/** @startingPoint section="Data" subtitle="Dense register with ref links, restricted cells, derived cells and correction rows" viewport="900x360" */
export interface DataColumn<Row = any> {
  key: string;
  label: React.ReactNode;
  /** Numbers right-aligned and tabular. */
  align?: 'left' | 'right';
  /** CSS grid track, e.g. '120px' or 'max-content'. */
  width?: string;
  tone?: 'primary' | 'secondary' | 'tertiary';
  tabular?: boolean;
  /** Long text wraps onto more lines instead of being cut; the row grows from 48px. For names, wording and references. */
  wrap?: boolean;
  render?: (row: Row, index: number) => React.ReactNode;
}
export interface DataTableProps<Row = any> {
  columns: DataColumn<Row>[];
  /** row.closed dims the row; row.correction = {reason, actor, time} adds a compensating row beneath. */
  rows: Array<Row & { closed?: boolean; correction?: { reason: string; actor: string; time: string } }>;
  footer?: React.ReactNode;
  total?: number;
  page?: number;
  pageSize?: number;
  onPage?: (page: number) => void;
  /** The field that tells rows apart (default 'id'), or a function of the row when no one field does. */
  rowKey?: string | ((row: Row) => string | number);
  /** Optional caption-1-condensed column-group labels above the header: [{label, span}]. */
  groupLabels?: Array<{ label: string; span?: number }>;
  /** Below this container width (default 80px × columns) the table scrolls in its own overflow-x container. */
  minWidth?: number;
  /** What a row opens to (Inventory by site: its contracts), or nothing for a row that does not expand (a Total).
      Given, a chevron button leads each expandable row, with aria-expanded, and the content sits under the row. */
  expand?: (row: Row) => React.ReactNode | null | undefined;
  /** The keys of the open rows: makes expansion controlled. Left out, the table holds it. */
  expanded?: Array<string | number>;
  /** A chevron was pressed: the row's key and whether it is now open. */
  onExpand?: (key: string | number, open: boolean) => void;
  /** The chevron's accessible name: "Show contracts", or a function of the row. Default "Show details". */
  expandLabel?: string | ((row: Row) => string);
  /** From 1024px a table wider than its page keeps its last column in view. false for a table that is typed into. Default true. */
  keepLast?: boolean;
  style?: React.CSSProperties;
}
export function DataTable<Row = any>(props: DataTableProps<Row>): JSX.Element;
export function RestrictedCell(props: { tooltip?: string }): JSX.Element;
export function DerivedCell(props: { children: React.ReactNode; rows?: Array<{ label: React.ReactNode; value: React.ReactNode; total?: boolean }> }): JSX.Element;
export function RefCell(props: { children: React.ReactNode; href?: string; onOpen?: () => void }): JSX.Element;
/** A figure that opens its working: dark and plain, underlined when pointed at. */
export function FigureCell(props: { children: React.ReactNode; onOpen?: () => void }): JSX.Element;
