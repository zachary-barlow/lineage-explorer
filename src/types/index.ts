// ─── Core pipeline types ───────────────────────────────────────────────────
// These are the building blocks for every stage in the pipeline.
// Add new stages by extending PipelineStage and adding entries to STAGE_ORDER.

export type FieldType = 'string' | 'integer' | 'decimal' | 'date' | 'boolean' | 'json';

// A single field as it arrives from raw ingestion (Step 1)
export interface IngestedFile {
  filename: string;
  format: 'CSV' | 'JSON' | 'XML' | 'Parquet' | 'AVRO';
  rowCount: number;
  columnCount: number;
}

// Step 2 — schema assignment: maps a raw source column to a typed schema field
export interface SchemaField {
  field: string;        // canonical schema name  e.g. "customer_id"
  sourceColumn: string; // raw column name        e.g. "cust_id"
  type: FieldType;
  nullable: boolean;
  group: string;        // logical group / domain e.g. "customer"
  description?: string;
}

// Step 3 — enrichment: what transformation is applied to a schema field
export interface EnrichmentRule {
  field: string;        // matches SchemaField.field
  rule: string;         // human-readable rule label e.g. "CRM tier lookup"
  outputField: string;  // the new/derived field produced
  isPassThrough: boolean; // true = field passes unchanged, false = produces a derived field
}

// Step 4 — common model: how a schema field maps to the canonical data model
export interface ModelMapping {
  fields: string[];       // one or more source schema fields
  modelPath: string;      // dot-path in the model e.g. "entity.contact.email"
  nullable: boolean;
  schema: string;         // which output schema this belongs to e.g. 'order' | 'status' | 'execution'
  combineRule?: string;   // e.g. 'concat' | 'coalesce' | 'sum'
  combineExpression?: string; // e.g. '{first_name} {last_name}'
}

// Step 5 — report transformation: how a model path maps to a report column
export interface ReportColumn {
  field: string;        // matches SchemaField.field
  reportColumn: string; // human-readable column label e.g. "Email Address"
  format: string;       // e.g. "lowercase", "$#,##0.00", "MM/DD/YYYY"
}

// ─── Full lineage for a single field ──────────────────────────────────────
// This is what the app resolves when a user selects a field.
// Stages are optional because not every field appears in every step.
export interface FieldLineage {
  schema:        SchemaField;
  enrichment:    EnrichmentRule | null;
  modelMappings: ModelMapping[];   // all schemas this field contributes to
  report:        ReportColumn | null;
}

// ─── Group / domain ────────────────────────────────────────────────────────
export interface FieldGroup {
  id: string;
  label: string;
  color: string; // hex, used for the dot in the sidebar
}

// ─── App-level config ─────────────────────────────────────────────────────
// Load this from a JSON/YAML file in a real integration.
// Replace the static import in data/pipeline.ts with a fetch() call.
export interface PipelineConfig {
  groups: FieldGroup[];
  ingestedFiles: IngestedFile[];
  schemaFields: SchemaField[];
  enrichmentRules: EnrichmentRule[];
  modelMappings: ModelMapping[];
  reportColumns: ReportColumn[];
}

// ─── UI state ─────────────────────────────────────────────────────────────
export type TabId = 'lineage' | 'schema' | 'enrichment' | 'model' | 'report';

export interface AppState {
  selectedField: string | null;
  selectedGroup: string | null;
  searchTerm: string;
  activeTab: TabId;
  visibleStages: Record<string, boolean>;
}
