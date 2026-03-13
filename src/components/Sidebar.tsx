// ─── Sidebar.tsx ──────────────────────────────────────────────────────────
// Left panel: search box, group filters, and a virtualized field list.
//
// WHY react-window HERE:
//   FixedSizeList renders only the rows currently visible in the scrollable
//   area — so 350 fields cost the same as 10 in terms of DOM nodes.
//   To add more fields, just add to SCHEMA_FIELDS in data/pipeline.ts.
//
// TO EXPAND:
//   • Add a "type" filter (string | integer | decimal | date | boolean)
//   • Add a "missing from report" quick-filter button
//   • Replace FixedSizeList with VariableSizeList if rows have variable heights

import React from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import type { SchemaField, FieldGroup } from '../types';

interface SidebarProps {
  groups: FieldGroup[];
  groupCounts: Record<string, number>;
  filteredFields: SchemaField[];
  selectedGroup: string | null;
  selectedField: string | null;
  searchTerm: string;
  enrichedSet: Set<string>;
  reportSet: Set<string>;
  onSelectGroup: (id: string) => void;
  onSelectField: (field: string) => void;
  onSearch: (term: string) => void;
}

// Passed to react-window — renders a single field row
function FieldRow({ index, style, data }: ListChildComponentProps) {
  const { fields, selectedField, enrichedSet, reportSet, onSelectField } =
    data as {
      fields: SchemaField[];
      selectedField: string | null;
      enrichedSet: Set<string>;
      reportSet: Set<string>;
      onSelectField: (f: string) => void;
    };
  const f = fields[index];
  const isSelected = f.field === selectedField;
  const inEnrichment = enrichedSet.has(f.field);
  const inReport = reportSet.has(f.field);

  return (
    <div
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        padding: '0 8px',
        gap: 6,
        cursor: 'pointer',
        background: isSelected ? '#EEEDFE' : 'transparent',
        borderBottom: '0.5px solid var(--color-border)',
        boxSizing: 'border-box',
      }}
      onClick={() => onSelectField(f.field)}
    >
      <span
        style={{
          flex: 1,
          fontSize: 12,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          color: isSelected ? '#26215C' : 'var(--text-primary)',
          fontWeight: isSelected ? 500 : 400,
        }}
      >
        {f.field}
      </span>
      {!inEnrichment && (
        <span style={badgeStyle('#FAEEDA', '#633806')}>skip</span>
      )}
      {!inReport && (
        <span style={badgeStyle('#F1EFE8', '#5F5E5A')}>no rpt</span>
      )}
    </div>
  );
}

function badgeStyle(bg: string, color: string): React.CSSProperties {
  return {
    fontSize: 10,
    padding: '1px 5px',
    borderRadius: 8,
    background: bg,
    color,
    flexShrink: 0,
    whiteSpace: 'nowrap',
  };
}

export function Sidebar({
  groups,
  groupCounts,
  filteredFields,
  selectedGroup,
  selectedField,
  searchTerm,
  enrichedSet,
  reportSet,
  onSelectGroup,
  onSelectField,
  onSearch,
}: SidebarProps) {
  return (
    <aside style={sidebarStyle}>
      {/* Search */}
      <section>
        <Label>Search fields</Label>
        <input
          style={inputStyle}
          placeholder="e.g. customer, order_id…"
          value={searchTerm}
          onChange={e => onSearch(e.target.value)}
        />
      </section>

      {/* Group filters */}
      <section>
        <Label>Groups</Label>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {groups.map(g => (
            <button
              key={g.id}
              onClick={() => onSelectGroup(g.id)}
              style={groupBtnStyle(selectedGroup === g.id)}
            >
              <span
                style={{ width: 8, height: 8, borderRadius: '50%', background: g.color, flexShrink: 0 }}
              />
              <span style={{ flex: 1, textAlign: 'left' }}>{g.label}</span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {groupCounts[g.id] ?? 0}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Virtualized field list */}
      <section style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Label>
          Fields{' '}
          <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>
            ({filteredFields.length})
          </span>
        </Label>
        <div style={{ flex: 1, border: '0.5px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
          {filteredFields.length === 0 ? (
            <div style={{ padding: '24px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
              No fields match
            </div>
          ) : (
            <FixedSizeList
              height={Math.min(filteredFields.length * 34, 300)}
              itemCount={filteredFields.length}
              itemSize={34}
              width="100%"
              itemData={{ fields: filteredFields, selectedField, enrichedSet, reportSet, onSelectField }}
            >
              {FieldRow}
            </FixedSizeList>
          )}
        </div>
      </section>
    </aside>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────

const sidebarStyle: React.CSSProperties = {
  width: 200,
  flexShrink: 0,
  borderRight: '0.5px solid var(--color-border)',
  padding: '12px',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  minHeight: 0,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  fontSize: 12,
  padding: '6px 8px',
  border: '0.5px solid var(--color-border-strong)',
  borderRadius: 8,
  background: 'var(--bg-primary)',
  color: 'var(--text-primary)',
  outline: 'none',
  boxSizing: 'border-box',
};

function groupBtnStyle(active: boolean): React.CSSProperties {
  return {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '4px 6px',
    borderRadius: 6,
    border: 'none',
    background: active ? '#EEEDFE' : 'transparent',
    color: active ? '#3C3489' : 'var(--text-primary)',
    fontWeight: active ? 500 : 400,
    fontSize: 12,
    cursor: 'pointer',
    width: '100%',
  };
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 5 }}>
      {children}
    </div>
  );
}
