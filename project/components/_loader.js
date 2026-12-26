/* Card-only helper: loads the component sources directly when the compiled bundle isn't present yet.
   Prefers window.<Namespace> from _ds_bundle.js when available. */
(function () {
  // Order matters: a file comes after what it composes (the map's states, UAG-248, then Setup's pieces, UAG-5, then the weighbridge continuity pieces, UAG-32, then the template, upload and counterparty pieces, UAG-41, then the inbound, gate price and stock pieces, UAG-53, then the UAG One Link app's capture tile and PIN pad, UAG-185, then the outbound load meter, count match, reconciles and proof of delivery, UAG-184, then the Managing Director's KPI tile, UAG-139, then the trading margin cell and permit headroom, UAG-82, then the imports checkpoint timeline, UAG-99, then the invoice preparation and settlement pieces, UAG-200, then the record search, UAG-435, come last).
  var FILES = [
    'core/Icon.jsx', 'core/Interaction.jsx', 'core/Text.jsx', 'core/Avatar.jsx', 'core/Logo.jsx',
    'actions/Button.jsx', 'actions/PressButton.jsx', 'actions/Capsule.jsx', 'actions/Segmented.jsx', 'actions/LineStepper.jsx', 'actions/AssistantLauncher.jsx',
    'feedback/StatusMark.jsx', 'feedback/TrustChip.jsx', 'feedback/Banner.jsx', 'feedback/SeverityTag.jsx', 'feedback/EmptyState.jsx', 'feedback/Skeleton.jsx', 'feedback/Dialog.jsx', 'feedback/CitationChip.jsx', 'feedback/AssistantPanel.jsx',
    'inputs/Field.jsx', 'inputs/SearchField.jsx', 'inputs/DateInput.jsx',
    'navigation/Tabs.jsx', 'navigation/SyncStatus.jsx', 'navigation/Header.jsx', 'navigation/AppShell.jsx', 'navigation/AuthShell.jsx', 'navigation/DocsShell.jsx', 'navigation/MobileShell.jsx', 'navigation/CommodityTabs.jsx',
    'data/QuantityChip.jsx', 'data/ShareBar.jsx', 'data/Figure.jsx', 'data/Card.jsx', 'data/RailRow.jsx', 'data/DataTable.jsx', 'data/ChartCard.jsx', 'data/QrCode.jsx', 'data/Ticker.jsx',
    'records/EvidenceTile.jsx', 'records/Timeline.jsx', 'records/ActionPanel.jsx', 'records/ReconcilePanel.jsx', 'records/Facts.jsx',
    'data/Restricted.jsx', 'data/CommodityMarker.jsx', 'feedback/NotSet.jsx', 'feedback/ConditionBanner.jsx', 'navigation/CaptureStatus.jsx',
    'records/ReconcileCard.jsx', 'records/CalculationDetails.jsx', 'records/ImportPreview.jsx',
    'feedback/Refusal.jsx', 'feedback/ReasonDialog.jsx', 'records/RecordHighlights.jsx', 'data/Count.jsx', 'feedback/OneTimeCode.jsx', 'records/ReverseDialog.jsx', 'feedback/ConflictOnSave.jsx',
    'records/ReadinessChip.jsx', 'records/EvidenceViewer.jsx', 'records/FieldCheck.jsx', 'records/SecondConfirmation.jsx', 'records/ExceptionList.jsx',
    'data/SourceLine.jsx', 'records/ColumnMapping.jsx', 'records/VersionCompare.jsx', 'records/CounterpartyOverview.jsx',
    'records/RunningSum.jsx', 'records/ThreeWayReconcile.jsx', 'records/DecisionActions.jsx', 'records/TransitResidue.jsx',
    'records/CaptureTile.jsx', 'inputs/PinPad.jsx',
    'records/LoadMeter.jsx', 'records/CountMatch.jsx', 'records/OutboundReconcile.jsx', 'records/VarianceReconcile.jsx', 'records/ProofOfDelivery.jsx',
    'data/KpiTile.jsx',
    'data/MarginCell.jsx', 'records/PermitHeadroom.jsx',
    'records/CheckpointTimeline.jsx',
    'data/GapBar.jsx', 'data/IndicativeFigure.jsx', 'records/NettingSides.jsx', 'records/MoneyDocument.jsx',
    'inputs/RecordSearch.jsx'
  ];
  function findBundle() {
    try { for (var k in window) { try { var v = window[k]; if (v && typeof v === 'object' && v.Button && v.Icon && v.Text) return v; } catch (e) {} } } catch (e) {}
    return null;
  }
  window.loadDS = async function (base) {
    var b = findBundle(); if (b) { window.DS = b; return b; }
    var src = 'const {useState,useRef,useEffect,useLayoutEffect,useMemo,useCallback}=React;\n';
    var texts = await Promise.all(FILES.map(function (f) { return fetch(base + f).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }); }));
    texts.forEach(function (t) { src += t.replace(/^import[^\n]*$/mg, '').replace(/^export\s+(function|const|let)/mg, '$1') + '\n'; });
    var names = []; src.replace(/^(?:function|const)\s+([A-Za-z_]\w*)/mg, function (m, n) { if (names.indexOf(n) < 0) names.push(n); return m; });
    var code = Babel.transform(src + '\nwindow.DS={' + names.join(',') + '};', { presets: [['react', { runtime: 'classic' }]] }).code;
    (0, eval)(code);
    return window.DS;
  };
  /** Load DS from dsBase, then the kit's own screen files (relative to kitBase). Returns {...DS, ...screens}. */
  window.loadKit = async function (dsBase, kitBase, kitFiles) {
    var DS = await window.loadDS(dsBase);
    var texts = await Promise.all(kitFiles.map(function (f) { return fetch(kitBase + f).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }); }));
    var src = '';
    texts.forEach(function (t) { src += t.replace(/^import[^\n]*$/mg, '').replace(/^export\s+(function|const|let)/mg, '$1') + '\n'; });
    var names = []; src.replace(/^(?:function|const)\s+([A-Za-z_]\w*)/mg, function (m, n) { if (names.indexOf(n) < 0) names.push(n); return m; });
    var pre = 'const {' + Object.keys(DS).join(',') + '}=window.DS;const {useState,useRef,useEffect,useMemo}=React;\n';
    var code = Babel.transform(pre + src + '\nwindow.KIT={' + names.join(',') + '};', { presets: [['react', { runtime: 'classic' }]] }).code;
    (0, eval)(code);
    return Object.assign({}, DS, window.KIT);
  };
})();
