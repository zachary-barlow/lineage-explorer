// ─── App.tsx ───────────────────────────────────────────────────────────────
// Root component. Composes Sidebar + main panel.
// All state lives in useLineage() — this component is intentionally thin.
//
// TO EXPAND:
//   • Wrap in a React Router to support deep-linking to a specific field:
//       /lineage/customer_id  → pre-selects that field
//   • Add a top nav bar for switching between multiple pipeline configs
//   • Add a "Settings" panel for stage visibility toggles

import React from 'react';
import { useLineage } from './hooks/useLineage';
import { Sidebar } from './components/Sidebar';
import { LineagePanel } from './components/LineagePanel';
import { StageTable } from './components/StageTable';
import type { TabId } from './types';

const TABS: { id: TabId; label: string }[] = [
  { id: 'lineage',    label: 'Full lineage'   },
  { id: 'schema',     label: 'Assign schema'  },
  { id: 'enrichment', label: 'Enrichment'     },
  { id: 'model',      label: 'Common model'   },
  { id: 'report',     label: 'Report'         },
];

export default function App() {
  const {
    config,
    state,
    filteredFields,
    lineage,
    fieldCoverage,
    groupCounts,
    selectField,
    selectGroup,
    setSearchTerm,
    setActiveTab,
    toggleStage,
  } = useLineage();

  const filteredFieldNames = new Set(filteredFields.map(f => f.field));

  return (
    <div style={appStyle}>
      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <Sidebar
        groups={config.groups}
        groupCounts={groupCounts}
        filteredFields={filteredFields}
        selectedGroup={state.selectedGroup}
        selectedField={state.selectedField}
        searchTerm={state.searchTerm}
        enrichedSet={fieldCoverage.enrichedSet}
        reportSet={fieldCoverage.reportSet}
        onSelectGroup={selectGroup}
        onSelectField={selectField}
        onSearch={setSearchTerm}
      />

      {/* ── Main area ───────────────────────────────────────────────────── */}
      <main style={mainStyle}>
        {/* Header row */}
        <div style={topBarStyle}>
          <span style={{ fontSize: 15, fontWeight: 500 }}>Pipeline lineage explorer</span>
          <span style={pillStyle}>
            {config.schemaFields.length} fields · {config.groups.length} groups · 5 stages
          </span>
          {state.selectedField && (
            <span style={{ ...pillStyle, background: '#EEEDFE', color: '#3C3489' }}>
              Tracing: {state.selectedField}
            </span>
          )}
          {/* Stage visibility toggles */}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
            {['enrichment', 'model', 'report'].map(stage => (
              <label key={stage} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, cursor: 'pointer', color: 'var(--text-muted)' }}>
                <input
                  type="checkbox"
                  checked={state.visibleStages[stage] ?? true}
                  onChange={() => toggleStage(stage)}
                  style={{ accentColor: '#534AB7', cursor: 'pointer' }}
                />
                {stage}
              </label>
            ))}
          </div>
        </div>

        {/* Tab bar */}
        <div style={tabBarStyle}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={tabStyle(state.activeTab === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ flex: 1, minHeight: 0 }}>
          {state.activeTab === 'lineage' ? (
            <LineagePanel
              lineage={lineage}
              groups={config.groups}
              visibleStages={state.visibleStages}
            />
          ) : (
            <StageTable
              tab={state.activeTab as Exclude<TabId, 'lineage'>}
              config={config}
              filteredFieldNames={filteredFieldNames}
              selectedField={state.selectedField}
              onSelectField={selectField}
            />
          )}
        </div>
      </main>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const appStyle: React.CSSProperties = {
  display: 'flex',
  height: '100vh',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  color: 'var(--text-primary, #1a1a1a)',
  background: 'var(--bg-primary, #ffffff)',
};

const mainStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  padding: '14px 16px',
  gap: 12,
  overflow: 'auto',
};

const topBarStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
};

const pillStyle: React.CSSProperties = {
  fontSize: 11,
  padding: '3px 9px',
  borderRadius: 20,
  background: 'var(--bg-secondary, #f5f5f5)',
  color: 'var(--text-muted, #666)',
  fontWeight: 500,
};

const tabBarStyle: React.CSSProperties = {
  display: 'flex',
  border: '0.5px solid var(--color-border, #e0e0e0)',
  borderRadius: 8,
  overflow: 'hidden',
};

function tabStyle(active: boolean): React.CSSProperties {
  return {
    flex: 1,
    padding: '6px 4px',
    fontSize: 12,
    fontWeight: 500,
    textAlign: 'center',
    cursor: 'pointer',
    border: 'none',
    borderRight: '0.5px solid var(--color-border, #e0e0e0)',
    background: active ? '#534AB7' : 'transparent',
    color: active ? '#fff' : 'var(--text-muted, #666)',
  };
}
