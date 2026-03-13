// ─── StageTable.tsx ────────────────────────────────────────────────────────
// Generic virtualized table for any pipeline stage tab.
// Passes only the filtered rows to react-window so large schemas stay fast.
//
// TO EXPAND:
//   • Add column sorting (click a header to sort asc/desc)
//   • Add column pinning (keep "field" column fixed while scrolling right)
//   • Add inline editing: double-click a cell to edit the mapping

import React from 'react';
import { FixedSizeList, ListChildComponentProps } from 'react-window';
import type { TabId, SchemaField, EnrichmentRule, ModelMapping, ReportColumn } from '../types';
import type { PipelineConfig } from '../types';

// All stage row types share a `field` key — this is the common interface
// the table uses to filter and highlight rows. The rest of the keys are
// rendered generically via the column config, so `string` is sufficient.
type StageRow = { field: string } & Record<string, unknown>;

interface Column {
  key: string;
  label: string;
  width: string;
}

const STAGE_COLUMNS: Record<string, Column[]> = {
  schema:     [{ key: 'field', label: 'Schema field', width: '30%' }, { key: 'sourceColumn', label: 'Source column', width: '30%' }, { key: 'type', label: 'Type', width: '20%' }, { key: 'nullable', label: 'Nullable', width: '20%' }],
  enrichment: [{ key: 'field', label: 'Input field', width: '30%' }, { key: 'rule', label: 'Rule', width: '35%' }, { key: 'outputField', label: 'Output', width: '35%' }],
  model:      [{ key: 'field', label: 'Field', width: '30%' }, { key: 'modelPath', label: 'Model path', width: '50%' }, { key: 'nullable', label: 'Nullable', width: '20%' }],
  report:     [{ key: 'field', label: 'Field', width: '25%' }, { key: 'reportColumn', label: 'Report column', width: '40%' }, { key: 'format', label: 'Format', width: '35%' }],
};

// Maps each tab to its config array. The cast to StageRow[] is safe because
// every stage type (SchemaField, EnrichmentRule, etc.) has a `field: string`
// property — the only key the table accesses by name. All other keys are
// accessed via the column config and rendered as strings.
function getStageRows(tab: Exclude<TabId, 'lineage'>, config: PipelineConfig): StageRow[] {
  const map: Record<Exclude<TabId, 'lineage'>, (SchemaField | EnrichmentRule | ModelMapping | ReportColumn)[]> = {
    schema:     config.schemaFields,
    enrichment: config.enrichmentRules,
    model:      config.modelMappings,
    report:     config.reportColumns,
  };
  return map[tab] as StageRow[];
}

interface StageTableProps {
  tab: Exclude<TabId, 'lineage'>;
  config: PipelineConfig;
  filteredFieldNames: Set<string>;
  selectedField: string | null;
  onSelectField: (field: string) => void;
}

interface RowData {
  rows: StageRow[];
  columns: Column[];
  selectedField: string | null;
  onSelectField: (field: string) => void;
}

function TableRow({ index, style, data }: ListChildComponentProps) {
  const { rows, columns, selectedField, onSelectField } = data as RowData;
  const row = rows[index];
  const field = row.field;
  const isSelected = field === selectedField;

  return (
    <div
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        background: isSelected ? '#E1F5EE' : index % 2 === 0 ? 'transparent' : 'var(--bg-secondary)',
        borderBottom: '0.5px solid var(--color-border)',
        boxSizing: 'border-box',
      }}
      onClick={() => onSelectField(field)}
    >
      {columns.map(col => (
        <div
          key={col.key}
          style={{
            width: col.width,
            padding: '0 8px',
            fontSize: 12,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: isSelected ? '#04342C' : 'var(--text-primary)',
            fontWeight: col.key === 'field' ? 500 : 400,
          }}
        >
          {String(row[col.key] ?? '—')}
        </div>
      ))}
    </div>
  );
}

export function StageTable({
  tab,
  config,
  filteredFieldNames,
  selectedField,
  onSelectField,
}: StageTableProps) {
  const columns = STAGE_COLUMNS[tab];
  const allRows = getStageRows(tab, config);

  // Only show rows whose field is in the current sidebar filter
  const rows = allRows.filter(r => filteredFieldNames.has(r.field));

  const rowData: RowData = { rows, columns, selectedField, onSelectField };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 0, border: '0.5px solid var(--color-border)', borderRadius: 8, overflow: 'hidden' }}>
      {/* Sticky header */}
      <div style={{ display: 'flex', background: 'var(--bg-secondary)', borderBottom: '0.5px solid var(--color-border)' }}>
        {columns.map(col => (
          <div
            key={col.key}
            style={{ width: col.width, padding: '6px 8px', fontSize: 11, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}
          >
            {col.label}
          </div>
        ))}
      </div>

      {/* Virtualized body */}
      {rows.length === 0 ? (
        <div style={{ padding: '24px 0', textAlign: 'center', fontSize: 12, color: 'var(--text-muted)' }}>
          No rows match current filter
        </div>
      ) : (
        <>
          <FixedSizeList
            height={Math.min(rows.length * 36, 400)}
            itemCount={rows.length}
            itemSize={36}
            width="100%"
            itemData={rowData}
          >
            {TableRow}
          </FixedSizeList>
          {rows.length > 0 && (
            <div style={{ padding: '5px 8px', fontSize: 11, color: 'var(--text-muted)', borderTop: '0.5px solid var(--color-border)', textAlign: 'right' }}>
              {rows.length} row{rows.length !== 1 ? 's' : ''}
            </div>
          )}
        </>
      )}
    </div>
  );
}
