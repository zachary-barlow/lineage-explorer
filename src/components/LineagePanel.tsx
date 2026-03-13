// ─── LineagePanel.tsx ──────────────────────────────────────────────────────
// Renders the full end-to-end lineage for a single selected field.
// This is the "Full lineage" tab — the primary view in the app.
//
// TO EXPAND:
//   • Add a "copy to clipboard" button next to each hop
//   • Add an "impact analysis" section: which reports would break if this field changed?
//   • Add validation warnings (e.g. source is nullable but model marks it non-nullable)

import React from 'react';
import type { FieldLineage, FieldGroup } from '../types';

interface LineagePanelProps {
  lineage: FieldLineage | null;
  groups: FieldGroup[];
  visibleStages: Record<string, boolean>;
}

export function LineagePanel({ lineage, groups, visibleStages }: LineagePanelProps) {
  if (!lineage) {
    return (
      <div style={emptyStyle}>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          Select a field from the left panel to trace its lineage
        </div>
      </div>
    );
  }

  const group = groups.find(g => g.id === lineage.schema.group);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header */}
      <div style={headerStyle}>
        <span style={{ fontSize: 15, fontWeight: 500 }}>{lineage.schema.field}</span>
        {group && (
          <span style={{ ...groupPillStyle, background: group.color + '22', color: group.color }}>
            {group.label}
          </span>
        )}
        {lineage.schema.description && (
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 4 }}>
            — {lineage.schema.description}
          </span>
        )}
      </div>

      {/* Hop flow */}
      <div style={hopFlowStyle}>
        <Hop label="schema" value={lineage.schema.field} color="#534AB7" bg="#EEEDFE" visible={visibleStages.schema} />
        {visibleStages.enrichment && (
          <>
            <Arrow />
            {lineage.enrichment ? (
              <Hop label="enrich" value={lineage.enrichment.outputField} color="#085041" bg="#E1F5EE" visible />
            ) : (
              <Hop label="not enriched" value="" color="#5F5E5A" bg="#F1EFE8" visible />
            )}
          </>
        )}
        {/* One hop per model schema this field contributes to */}
        {visibleStages.model && lineage.modelMappings.length === 0 && (
          <>
            <Arrow />
            <Hop label="not in model" value="" color="#5F5E5A" bg="#F1EFE8" visible />
          </>
        )}
        {visibleStages.model && lineage.modelMappings.map(m => (
          <React.Fragment key={m.schema + m.modelPath}>
            <Arrow />
            <Hop
              label={`model · ${m.schema}`}
              value={m.modelPath}
              subValue={m.fields.length > 1 ? m.fields.join(' + ') : undefined}
              color="#0C447C"
              bg="#E6F1FB"
              visible
            />
          </React.Fragment>
        ))}
        {visibleStages.report && (
          <>
            <Arrow />
            {lineage.report ? (
              <Hop label="report" value={lineage.report.reportColumn} color="#633806" bg="#FAEEDA" visible />
            ) : (
              <Hop label="excluded" value="" color="#5F5E5A" bg="#F1EFE8" visible />
            )}
          </>
        )}
      </div>

      {/* Detail cards — schema + enrichment */}
      <div style={detailGridStyle}>
        <DetailCard label="Source column"   value={lineage.schema.sourceColumn} />
        <DetailCard label="Type"            value={lineage.schema.type} />
        <DetailCard label="Nullable"        value={lineage.schema.nullable ? 'Yes' : 'No'} />
        <DetailCard label="Group"           value={group?.label ?? lineage.schema.group} />
        <DetailCard label="Enrichment rule" value={lineage.enrichment?.rule ?? '—'} />
        <DetailCard label="Enriched output" value={lineage.enrichment?.outputField ?? '—'} />
        <DetailCard label="Report column"   value={lineage.report?.reportColumn ?? 'Excluded'} />
        <DetailCard label="Report format"   value={lineage.report?.format ?? '—'} />
      </div>

      {/* Model mappings — one card group per schema */}
      {lineage.modelMappings.length === 0 ? (
        <div style={detailGridStyle}>
          <DetailCard label="Common model" value="Not mapped" />
        </div>
      ) : (
        lineage.modelMappings.map(m => (
          <div key={m.schema + m.modelPath}>
            <div style={schemaGroupLabelStyle}>{m.schema} schema</div>
            <div style={detailGridStyle}>
              <DetailCard label="Model path"    value={m.modelPath} />
              <DetailCard label="Source fields" value={m.fields.join(', ')} />
              <DetailCard label="Nullable"      value={m.nullable ? 'Yes' : 'No'} />
              {m.combineRule && (
                <DetailCard label="Combine rule" value={m.combineExpression ?? m.combineRule} />
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────────

function Hop({
  label, value, subValue, color, bg, visible,
}: {
  label: string; value: string; subValue?: string; color: string; bg: string; visible: boolean;
}) {
  if (!visible) return null;
  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
      <span style={{ fontSize: 10, fontWeight: 500, color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {label}
      </span>
      {value && (
        <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 500, background: bg, color }}>
          {value}
        </span>
      )}
      {subValue && (
        <span style={{ fontSize: 11, color, opacity: 0.7, paddingLeft: 4 }}>
          {subValue}
        </span>
      )}
    </div>
  );
}

function Arrow() {
  return <span style={{ color: 'var(--text-muted)', fontSize: 16, margin: '0 4px', alignSelf: 'flex-end', marginBottom: 4 }}>→</span>;
}

function DetailCard({ label, value }: { label: string; value: string }) {
  return (
    <div style={detailCardStyle}>
      <div style={{ fontSize: 10, fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 3 }}>
        {label}
      </div>
      <div style={{ fontSize: 12, color: 'var(--text-primary)', wordBreak: 'break-all' }}>
        {value}
      </div>
    </div>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────

const emptyStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '40px 0',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
};

const groupPillStyle: React.CSSProperties = {
  fontSize: 11,
  padding: '2px 8px',
  borderRadius: 20,
  fontWeight: 500,
};

const hopFlowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-end',
  gap: 4,
  flexWrap: 'wrap',
  padding: '12px 14px',
  background: 'var(--bg-secondary)',
  borderRadius: 8,
  border: '0.5px solid var(--color-border)',
};

const detailGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
  gap: 8,
};

const schemaGroupLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 500,
  color: 'var(--text-muted)',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.04em',
  marginBottom: 6,
  marginTop: 4,
  paddingRight: 2,
  borderLeft: '2px solid #378ADD',
  paddingLeft: 6,
};

const detailCardStyle: React.CSSProperties = {
  background: 'var(--bg-secondary)',
  borderRadius: 8,
  padding: '8px 10px',
};
