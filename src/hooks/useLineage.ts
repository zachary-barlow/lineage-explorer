// ─── useLineage.ts ────────────────────────────────────────────────────────
// Central state hook for the lineage explorer.
//
// TO EXPAND:
//   • Replace PIPELINE_CONFIG with an async fetch and add a `loading` state.
//   • Add a `useEffect` that calls your API when the component mounts.
//   • The resolved `lineage` object is the shape you'd return from a backend
//     "GET /api/lineage/:fieldName" endpoint.

import { useState, useMemo } from 'react';
import { PIPELINE_CONFIG } from '../data/pipeline';
import type { FieldLineage, TabId, AppState } from '../types';

export function useLineage() {
  const config = PIPELINE_CONFIG;

  const [state, setState] = useState<AppState>({
    selectedField: null,
    selectedGroup: null,
    searchTerm: '',
    activeTab: 'lineage',
    visibleStages: { schema: true, enrichment: true, model: true, report: true },
  });

  // ── Derived: filtered field list ────────────────────────────────────────
  const filteredFields = useMemo(() => {
    let fields = config.schemaFields;
    if (state.selectedGroup) {
      fields = fields.filter(f => f.group === state.selectedGroup);
    }
    if (state.searchTerm.trim()) {
      const term = state.searchTerm.toLowerCase();
      fields = fields.filter(
        f =>
          f.field.includes(term) ||
          f.sourceColumn.includes(term) ||
          f.group.includes(term) ||
          (f.description ?? '').toLowerCase().includes(term)
      );
    }
    return fields;
  }, [config.schemaFields, state.selectedGroup, state.searchTerm]);

  // ── Derived: resolved lineage for the selected field ────────────────────
  const lineage = useMemo((): FieldLineage | null => {
    if (!state.selectedField) return null;
    const f = state.selectedField;
    return {
      schema:        config.schemaFields.find(r => r.field === f) ?? null!,
      enrichment:    config.enrichmentRules.find(r => r.field === f) ?? null,
      modelMappings: config.modelMappings.filter(r => r.fields.includes(f)),
      report:        config.reportColumns.find(r => r.field === f) ?? null,
    };
  }, [state.selectedField, config]);

  // ── Derived: per-field coverage flags (used for sidebar badges) ──────────
  const fieldCoverage = useMemo(() => {
    const enrichedSet = new Set(config.enrichmentRules.map(r => r.field));
    const reportSet   = new Set(config.reportColumns.map(r => r.field));
    return { enrichedSet, reportSet };
  }, [config]);

  // ── Derived: group counts ────────────────────────────────────────────────
  const groupCounts = useMemo(() => {
    return Object.fromEntries(
      config.groups.map(g => [
        g.id,
        config.schemaFields.filter(f => f.group === g.id).length,
      ])
    );
  }, [config]);

  // ── Actions ──────────────────────────────────────────────────────────────
  function selectField(field: string) {
    setState(s => ({
      ...s,
      selectedField: s.selectedField === field ? null : field,
      activeTab: 'lineage',
    }));
  }

  function selectGroup(groupId: string) {
    setState(s => ({
      ...s,
      selectedGroup: s.selectedGroup === groupId ? null : groupId,
      searchTerm: '',
    }));
  }

  function setSearchTerm(term: string) {
    setState(s => ({ ...s, searchTerm: term, selectedGroup: null }));
  }

  function setActiveTab(tab: TabId) {
    setState(s => ({ ...s, activeTab: tab }));
  }

  function toggleStage(stage: string) {
    setState(s => ({
      ...s,
      visibleStages: {
        ...s.visibleStages,
        [stage]: !s.visibleStages[stage],
      },
    }));
  }

  return {
    config,
    state,
    filteredFields,
    lineage,
    fieldCoverage,
    groupCounts,
    // actions
    selectField,
    selectGroup,
    setSearchTerm,
    setActiveTab,
    toggleStage,
  };
}
