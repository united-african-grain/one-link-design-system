/** Desktop page shell: the AppShell frame (260px sidebar with the modules, 56px toolbar with breadcrumb and the account
    menu) around a centred content column with the chart attribution below it. `module`, `onModule`, `sync`, `syncLabel`
    and `children` work as they always did; `nav`, `section`, `onSection`, `breadcrumb`, `user`, `menu` and `foot` are
    optional and default to MODULES and the design system's placeholder user, so every kit screen gets the frame for free. */
export function Page({ module, onModule, sync = 'live', syncLabel, nav, section, onSection, breadcrumb, user, menu, foot, children }) {
  const groups = nav || [{ items: MODULES }];
  const active = groups.flatMap((g) => g.items).find((m) => m.value === module) || groups[0].items[0];
  const activeSection = active.sections ? active.sections.find((s) => s.value === section) : null;
  const crumbs = breadcrumb || (activeSection ? [active.label, activeSection.label] : [active.label]);
  const go = (v) => { if (active.sections && active.sections.some((s) => s.value === v)) { if (onSection) onSection(v); } else if (onModule) onModule(v); };
  return (
    <AppShell nav={groups} module={active.value} section={section} onNavigate={go} home={groups[0].items[0].value} breadcrumb={crumbs} sync={sync} syncLabel={syncLabel}
      user={user || { initials: 'TM', name: 'T. Mwila', meta: 'Owner' }} menu={menu} foot={foot} footer={<ChartAttribution />}>
      {children}
    </AppShell>
  );
}

/** Vertical stack with the section gap: --section-gap, --section-gap-desktop from 1024px. A ListBar or Filters sits 16px from the list
    under it; when a plain div of cards stands between them, the section gap stays. */
export function Sections({ children, style }) {
  const desktop = useMinWidth(1024);
  const items = React.Children.toArray(children);
  return <div style={{ display: 'flex', flexDirection: 'column', gap: desktop ? 'var(--section-gap-desktop)' : 'var(--section-gap)', minWidth: 0, ...style }}>
    {items.map((c, i) => (React.isValidElement(c) && (c.type === ListBar || c.type === Filters) && items[i + 1]?.type !== 'div'
      ? <div key={c.key} data-list-head style={{ minWidth: 0, marginBottom: `calc(16px - var(${desktop ? '--section-gap-desktop' : '--section-gap'}))` }}>{c}</div> : c))}
  </div>;
}

/** Content column + sticky rail (top 128px), 40px gap. Rail 320px from 1152px, 358px from 1280px; below 1152px a single column with the rail stacked first, under the page head. */
export function WithRail({ rail, railWidth, children }) {
  const two = useMinWidth(1152);
  const wide = useMinWidth(1280);
  const w = railWidth || (wide ? 358 : 320);
  if (!two) {
    return <Sections><Sections>{rail}</Sections>{children}</Sections>;
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `minmax(0,1fr) ${w}px`, gap: 'var(--rail-gap)', alignItems: 'start' }}>
      <Sections>{children}</Sections>
      <aside style={{ position: 'sticky', top: 128, minWidth: 0 }}><Sections>{rail}</Sections></aside>
    </div>
  );
}

/** Detail page: content column + 350px action panel (sticky, top 128px). Below 1024px the panel goes full width under the content. */
export function WithPanel({ panel, children }) {
  const two = useMinWidth(1024);
  if (!two) return <Sections><Sections>{children}</Sections>{panel}</Sections>;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) var(--panel-w)', gap: 'var(--rail-gap)', alignItems: 'start' }}>
      <Sections>{children}</Sections>
      <div style={{ position: 'sticky', top: 128 }}>{panel}</div>
    </div>
  );
}

/** true when a desktop screen should use its one-column arrangement (mobile kit, or a viewport under 720px). */
export function useCompact(mobile) {
  const roomy = useMinWidth(720);
  return mobile || !roomy;
}

/** Page title block: condensed title, meta line (a string splits on " · " into dot-separated parts), and optional right-side controls. */
export function PageHead({ title, meta, right, intro, breadcrumb, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
      {breadcrumb ? <span style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 4, ...textStyle('body-3', { tone: 'tertiary' }) }}>{breadcrumb.map((b, i) => <React.Fragment key={i}>{i > 0 ? <Icon name="chevron-right" size={14} /> : null}<span>{b}</span></React.Fragment>)}</span> : null}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap', minHeight: 36 }}>
        <div style={{ flex: '1 1 240px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Text variant="page-title" style={{ overflowWrap: 'anywhere' }}>{title}</Text>
          {meta ? <span style={{ display: 'block', ...textStyle('body-3', { tone: 'secondary' }), fontVariantNumeric: 'tabular-nums' }}><MetaParts meta={meta} /></span> : null}
        </div>
        {right ? <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>{right}</div> : null}
      </div>
      {intro ? <span style={{ ...textStyle('body-3', { tone: 'secondary' }), maxWidth: 640, textWrap: 'pretty' }}>{intro}</span> : null}
      {children}
    </div>
  );
}

/** The row a page lays out itself (Setup): its title at the left, its buttons at the right. When they do not fit the buttons go under
    the title; a button is never squashed beside it. */
export function TitleRow({ title, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px 10px', minWidth: 0, minHeight: 36 }}>
      <Text variant="page-title" style={{ minWidth: 0, marginRight: 'auto', overflowWrap: 'anywhere' }}>{title}</Text>
      {children}
    </div>
  );
}

/** The row over a list: its views, then any choice, then Search this list, which always ends the row at the right. The views come first;
    the last child is the search. On a phone each takes the full width, one under the other. */
export function ListBar({ children }) {
  const wide = useMinWidth(640);
  const items = React.Children.toArray(children);
  return (
    <div data-list-bar style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 12, minWidth: 0 }}>
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return <div key={i} style={{ minWidth: 0, flex: !wide ? '1 1 100%' : last ? '0 1 320px' : i === 0 ? '1 1 auto' : '0 1 200px' }}>{c}</div>;
      })}
    </div>
  );
}

/** Labelled filters over a list, in even columns; the search is last and two columns wide. Two to a row on a phone, the search on a row
    of its own. */
export function Filters({ children, search }) {
  const wide = useMinWidth(640);
  return (
    <div data-filters style={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(auto-fill, minmax(160px, 1fr))' : 'repeat(2, minmax(0, 1fr))', gap: 12, alignItems: 'end', minWidth: 0 }}>
      {children}
      {search ? <div style={{ gridColumn: wide ? 'span 2' : '1 / -1', minWidth: 0 }}>{search}</div> : null}
    </div>
  );
}

/** Section label above a group: caption-1 secondary, as a table's headings. */
export function SectionLabel({ children, right }) {
  return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}><Text variant="caption-1" tone="secondary">{children}</Text>{right}</div>;
}

/** Figure cells between two lines, split by 1px dividers, no box. Cells wrap onto more rows when the strip is narrower than ~150px per cell. */
export function FigureStrip({ cells, padding = 20 }) {
  const ref = useRef(null);
  const width = useElementWidth(ref);
  const perRow = width ? Math.max(1, Math.min(cells.length, Math.floor(width / 150))) : cells.length;
  return (
    <div ref={ref} style={{ padding: `${padding}px 0`, boxShadow: 'inset 0 1px 0 var(--border), inset 0 -1px 0 var(--border)', display: 'grid', gridTemplateColumns: `repeat(${perRow}, minmax(0,1fr))`, rowGap: 16 }}>
      {cells.map((c, i) => { const col = i % perRow; return <div key={i} style={{ paddingLeft: col ? 20 : 0, paddingRight: col < perRow - 1 && i < cells.length - 1 ? 20 : 0, borderLeft: col ? '1px solid var(--border-light)' : 0, minWidth: 0 }}>{c}</div>; })}
    </div>
  );
}

/** Horizontal scroller for a control row that may be wider than a phone (segmented controls with many options). */
export function ScrollRow({ children, align = 'flex-start', style }) {
  return (
    <div style={{ overflowX: 'auto', scrollbarWidth: 'none', maxWidth: '100%', ...style }}>
      <div style={{ display: 'flex', gap: 8, width: 'max-content', marginLeft: align === 'flex-end' ? 'auto' : 0 }}>{children}</div>
    </div>
  );
}
