// ─── pipeline.ts ──────────────────────────────────────────────────────────
// This file is the single source of truth for your pipeline configuration.
//
// TO EXPAND:
//   • Replace the static `PIPELINE_CONFIG` export with a fetch() call
//     to a backend API or a local JSON/YAML file.
//   • Add new groups to GROUPS, then add fields to schemaFields that reference them.
//   • Add enrichment rules, model mappings, and report columns to match.
//   • Every stage is independent — a field doesn't have to appear in all stages.
//
// EXAMPLE API integration (replace the export at the bottom):
//   export async function loadPipelineConfig(): Promise<PipelineConfig> {
//     const res = await fetch('/api/pipeline-config');
//     return res.json();
//   }

import type {
  PipelineConfig,
  FieldGroup,
  IngestedFile,
  SchemaField,
  EnrichmentRule,
  ModelMapping,
  ReportColumn,
} from '../types';

// ─── Groups (logical domains) ─────────────────────────────────────────────
export const GROUPS: FieldGroup[] = [
  { id: 'customer',    label: 'Customer',    color: '#534AB7' },
  { id: 'address',     label: 'Address',     color: '#0F6E56' },
  { id: 'order',       label: 'Order',       color: '#993C1D' },
  { id: 'product',     label: 'Product',     color: '#185FA5' },
  { id: 'transaction', label: 'Transaction', color: '#854F0B' },
  { id: 'analytics',   label: 'Analytics',   color: '#3B6D11' },
  { id: 'finance',     label: 'Finance',     color: '#5F5E5A' },
];

// ─── Step 1 — ingested files ──────────────────────────────────────────────
export const INGESTED_FILES: IngestedFile[] = [
  { filename: 'customer_export.csv',  format: 'CSV',     rowCount: 4200,  columnCount: 12 },
  { filename: 'orders_2024.json',     format: 'JSON',    rowCount: 18500, columnCount: 8  },
  { filename: 'products_ref.xml',     format: 'XML',     rowCount: 830,   columnCount: 6  },
  { filename: 'transactions.parquet', format: 'Parquet', rowCount: 92000, columnCount: 11 },
];

// ─── Step 2 — schema fields ───────────────────────────────────────────────
// Add your 350 fields here. Each entry is one row in the schema table.
export const SCHEMA_FIELDS: SchemaField[] = [
  // Customer
  { field: 'customer_id',       sourceColumn: 'cust_id',        type: 'string',  nullable: false, group: 'customer',    description: 'Unique customer identifier' },
  { field: 'first_name',        sourceColumn: 'fname',          type: 'string',  nullable: true,  group: 'customer' },
  { field: 'last_name',         sourceColumn: 'lname',          type: 'string',  nullable: true,  group: 'customer' },
  { field: 'email',             sourceColumn: 'email_addr',     type: 'string',  nullable: true,  group: 'customer' },
  { field: 'phone',             sourceColumn: 'phone_num',      type: 'string',  nullable: true,  group: 'customer' },
  { field: 'date_of_birth',     sourceColumn: 'dob',            type: 'date',    nullable: true,  group: 'customer' },
  { field: 'loyalty_tier',      sourceColumn: 'loyalty_lvl',   type: 'string',  nullable: true,  group: 'customer' },
  { field: 'signup_date',       sourceColumn: 'created_at',     type: 'date',    nullable: false, group: 'customer' },
  { field: 'last_login',        sourceColumn: 'last_login_ts',  type: 'date',    nullable: true,  group: 'customer' },
  { field: 'marketing_opt_in',  sourceColumn: 'mkt_opt',        type: 'boolean', nullable: false, group: 'customer' },
  { field: 'account_status',    sourceColumn: 'acct_status',    type: 'string',  nullable: false, group: 'customer' },
  // Address
  { field: 'billing_street',    sourceColumn: 'bill_st',        type: 'string',  nullable: true,  group: 'address' },
  { field: 'billing_city',      sourceColumn: 'bill_city',      type: 'string',  nullable: true,  group: 'address' },
  { field: 'billing_state',     sourceColumn: 'bill_state',     type: 'string',  nullable: true,  group: 'address' },
  { field: 'billing_zip',       sourceColumn: 'bill_zip',       type: 'string',  nullable: true,  group: 'address' },
  { field: 'billing_country',   sourceColumn: 'bill_ctry',      type: 'string',  nullable: true,  group: 'address' },
  { field: 'shipping_street',   sourceColumn: 'ship_st',        type: 'string',  nullable: true,  group: 'address' },
  { field: 'shipping_city',     sourceColumn: 'ship_city',      type: 'string',  nullable: true,  group: 'address' },
  { field: 'shipping_state',    sourceColumn: 'ship_state',     type: 'string',  nullable: true,  group: 'address' },
  { field: 'shipping_zip',      sourceColumn: 'ship_zip',       type: 'string',  nullable: true,  group: 'address' },
  { field: 'shipping_country',  sourceColumn: 'ship_ctry',      type: 'string',  nullable: true,  group: 'address' },
  // Order
  { field: 'order_id',          sourceColumn: 'ord_id',         type: 'string',  nullable: false, group: 'order' },
  { field: 'order_date',        sourceColumn: 'trans_date',     type: 'date',    nullable: false, group: 'order' },
  { field: 'order_status',      sourceColumn: 'ord_status',     type: 'string',  nullable: false, group: 'order' },
  { field: 'order_total',       sourceColumn: 'total_amt',      type: 'decimal', nullable: false, group: 'order' },
  { field: 'discount_amount',   sourceColumn: 'disc_amt',       type: 'decimal', nullable: true,  group: 'order' },
  { field: 'tax_amount',        sourceColumn: 'tax_amt',        type: 'decimal', nullable: true,  group: 'order' },
  { field: 'shipping_cost',     sourceColumn: 'ship_cost',      type: 'decimal', nullable: true,  group: 'order' },
  { field: 'payment_method',    sourceColumn: 'pay_method',     type: 'string',  nullable: true,  group: 'order' },
  { field: 'promo_code',        sourceColumn: 'promo_cd',       type: 'string',  nullable: true,  group: 'order' },
  // Product
  { field: 'product_sku',       sourceColumn: 'sku_code',       type: 'string',  nullable: false, group: 'product' },
  { field: 'product_name',      sourceColumn: 'prod_name',      type: 'string',  nullable: false, group: 'product' },
  { field: 'product_category',  sourceColumn: 'prod_cat',       type: 'string',  nullable: true,  group: 'product' },
  { field: 'unit_price',        sourceColumn: 'unit_prc',       type: 'decimal', nullable: false, group: 'product' },
  { field: 'cost_price',        sourceColumn: 'cost_prc',       type: 'decimal', nullable: true,  group: 'product' },
  { field: 'stock_level',       sourceColumn: 'stock_qty',      type: 'integer', nullable: true,  group: 'product' },
  { field: 'supplier_id',       sourceColumn: 'supp_id',        type: 'string',  nullable: true,  group: 'product' },
  { field: 'brand',             sourceColumn: 'brand_nm',       type: 'string',  nullable: true,  group: 'product' },
  { field: 'is_active',         sourceColumn: 'active_flag',    type: 'boolean', nullable: false, group: 'product' },
  // Transaction
  { field: 'transaction_id',    sourceColumn: 'txn_id',         type: 'string',  nullable: false, group: 'transaction' },
  { field: 'transaction_date',  sourceColumn: 'txn_date',       type: 'date',    nullable: false, group: 'transaction' },
  { field: 'transaction_type',  sourceColumn: 'txn_type',       type: 'string',  nullable: false, group: 'transaction' },
  { field: 'amount',            sourceColumn: 'txn_amt',        type: 'decimal', nullable: false, group: 'transaction' },
  { field: 'currency_code',     sourceColumn: 'ccy_cd',         type: 'string',  nullable: false, group: 'transaction' },
  { field: 'payment_gateway',   sourceColumn: 'gw_name',        type: 'string',  nullable: true,  group: 'transaction' },
  { field: 'refund_status',     sourceColumn: 'refund_flg',     type: 'string',  nullable: true,  group: 'transaction' },
  // Analytics
  { field: 'session_id',        sourceColumn: 'sess_id',        type: 'string',  nullable: true,  group: 'analytics' },
  { field: 'utm_source',        sourceColumn: 'utm_src',        type: 'string',  nullable: true,  group: 'analytics' },
  { field: 'utm_medium',        sourceColumn: 'utm_med',        type: 'string',  nullable: true,  group: 'analytics' },
  { field: 'utm_campaign',      sourceColumn: 'utm_cmp',        type: 'string',  nullable: true,  group: 'analytics' },
  { field: 'device_type',       sourceColumn: 'dev_type',       type: 'string',  nullable: true,  group: 'analytics' },
  { field: 'page_views',        sourceColumn: 'pv_count',       type: 'integer', nullable: true,  group: 'analytics' },
  // Finance
  { field: 'gl_account',        sourceColumn: 'gl_acct',        type: 'string',  nullable: true,  group: 'finance' },
  { field: 'cost_centre',       sourceColumn: 'cost_ctr',       type: 'string',  nullable: true,  group: 'finance' },
  { field: 'department',        sourceColumn: 'dept_nm',        type: 'string',  nullable: true,  group: 'finance' },
  { field: 'invoice_id',        sourceColumn: 'inv_id',         type: 'string',  nullable: true,  group: 'finance' },
  { field: 'po_number',         sourceColumn: 'po_num',         type: 'string',  nullable: true,  group: 'finance' },
  { field: 'outstanding_balance', sourceColumn: 'out_bal',      type: 'decimal', nullable: true,  group: 'finance' },
  // → Add more fields here. Keep grouping consistent.
];

// ─── Step 3 — enrichment rules ────────────────────────────────────────────
// Not every field needs an enrichment rule.
// isPassThrough: true means the field flows through unchanged (no derived output).
export const ENRICHMENT_RULES: EnrichmentRule[] = [
  { field: 'customer_id',    rule: 'CRM tier lookup',      outputField: 'crm_tier',         isPassThrough: false },
  { field: 'email',          rule: 'Validate + SHA-256',   outputField: 'email_hash',        isPassThrough: false },
  { field: 'order_total',    rule: 'Band classification',  outputField: 'revenue_band',      isPassThrough: false },
  { field: 'order_date',     rule: 'Fiscal calendar map',  outputField: 'fiscal_quarter',    isPassThrough: false },
  { field: 'product_sku',    rule: 'Catalog lookup',       outputField: 'category',          isPassThrough: false },
  { field: 'billing_country', rule: 'Territory mapping',   outputField: 'sales_territory',   isPassThrough: false },
  { field: 'date_of_birth',  rule: 'Age band derive',      outputField: 'age_band',          isPassThrough: false },
  { field: 'transaction_id', rule: 'Pass through',         outputField: 'transaction_id',    isPassThrough: true  },
  { field: 'amount',         rule: 'Currency normalise',   outputField: 'amount_usd',        isPassThrough: false },
  { field: 'session_id',     rule: 'Pass through',         outputField: 'session_id',        isPassThrough: true  },
  // → Add rules for every field that enters the enrichment stage
];

// ─── Step 4 — common model mappings ──────────────────────────────────────
// Each entry declares:
//   fields  — one or more source schema fields feeding this mapping (input)
//   modelPath — where it lands in the common model (output)
//   schema  — which output schema this belongs to
// The same source field can appear in multiple schemas (e.g. order_id in
// both 'order' and 'execution'). useLineage resolves all matches.
export const MODEL_MAPPINGS: ModelMapping[] = [

  // ── Order schema ───────────────────────────────────────────────────────
  { schema: 'order', fields: ['customer_id'],                            modelPath: 'entity.id',                  nullable: false },
  { schema: 'order', fields: ['first_name', 'last_name'],                modelPath: 'entity.full_name',           nullable: true,  combineRule: 'concat',   combineExpression: '{first_name} {last_name}' },
  { schema: 'order', fields: ['email'],                                  modelPath: 'entity.contact.email',       nullable: true  },
  { schema: 'order', fields: ['phone'],                                  modelPath: 'entity.contact.phone',       nullable: true  },
  { schema: 'order', fields: ['order_id'],                               modelPath: 'transaction.id',             nullable: false },
  { schema: 'order', fields: ['order_date'],                             modelPath: 'transaction.ts',             nullable: false },
  { schema: 'order', fields: ['order_total'],                            modelPath: 'transaction.amount',         nullable: false },
  { schema: 'order', fields: ['discount_amount'],                        modelPath: 'transaction.discount',       nullable: true  },
  { schema: 'order', fields: ['tax_amount'],                             modelPath: 'transaction.tax',            nullable: true  },
  { schema: 'order', fields: ['payment_method'],                         modelPath: 'transaction.payment_method', nullable: true  },
  { schema: 'order', fields: ['product_sku'],                            modelPath: 'product.sku',                nullable: false },
  { schema: 'order', fields: ['product_name'],                           modelPath: 'product.name',               nullable: false },
  { schema: 'order', fields: ['product_category'],                       modelPath: 'product.category',           nullable: true  },
  { schema: 'order', fields: ['unit_price'],                             modelPath: 'product.unit_price',         nullable: false },
  { schema: 'order', fields: ['billing_street', 'billing_city', 'billing_state', 'billing_zip'],
                                                                         modelPath: 'entity.billing.full_address',nullable: true,  combineRule: 'concat',   combineExpression: '{billing_street}, {billing_city}, {billing_state} {billing_zip}' },
  { schema: 'order', fields: ['billing_country'],                        modelPath: 'entity.billing.country',     nullable: true  },
  { schema: 'order', fields: ['shipping_country', 'billing_country'],   modelPath: 'entity.country',             nullable: true,  combineRule: 'coalesce', combineExpression: 'shipping_country ?? billing_country' },

  // ── Status schema ──────────────────────────────────────────────────────
  { schema: 'status', fields: ['order_id'],                              modelPath: 'order.id',                   nullable: false },
  { schema: 'status', fields: ['order_status'],                          modelPath: 'order.status',               nullable: false },
  { schema: 'status', fields: ['customer_id'],                           modelPath: 'customer.id',                nullable: false },
  { schema: 'status', fields: ['account_status'],                        modelPath: 'customer.account_status',    nullable: false },
  { schema: 'status', fields: ['refund_status'],                         modelPath: 'payment.refund_status',      nullable: true  },
  { schema: 'status', fields: ['loyalty_tier'],                          modelPath: 'customer.loyalty_tier',      nullable: true  },
  { schema: 'status', fields: ['marketing_opt_in'],                      modelPath: 'customer.marketing_opt_in',  nullable: false },

  // ── Execution schema ───────────────────────────────────────────────────
  { schema: 'execution', fields: ['transaction_id'],                     modelPath: 'run.transaction_id',         nullable: false },
  { schema: 'execution', fields: ['transaction_date'],                   modelPath: 'run.ts',                     nullable: false },
  { schema: 'execution', fields: ['transaction_type'],                   modelPath: 'run.type',                   nullable: false },
  { schema: 'execution', fields: ['payment_gateway'],                    modelPath: 'run.gateway',                nullable: true  },
  { schema: 'execution', fields: ['order_id'],                           modelPath: 'run.order_ref',              nullable: false },
  { schema: 'execution', fields: ['amount'],                             modelPath: 'run.amount',                 nullable: false },
  { schema: 'execution', fields: ['currency_code'],                      modelPath: 'run.currency',               nullable: false },
  { schema: 'execution', fields: ['gl_account'],                         modelPath: 'run.finance.gl_account',     nullable: true  },
  { schema: 'execution', fields: ['cost_centre'],                        modelPath: 'run.finance.cost_centre',    nullable: true  },
  // → Add mappings here. A field can appear in multiple schemas.
];

// ─── Step 5 — report columns ──────────────────────────────────────────────
// Not every model field ends up in a report.
export const REPORT_COLUMNS: ReportColumn[] = [
  { field: 'customer_id',     reportColumn: 'Customer ID',     format: 'as-is'       },
  { field: 'first_name',      reportColumn: 'First Name',      format: 'title case'  },
  { field: 'last_name',       reportColumn: 'Last Name',       format: 'title case'  },
  { field: 'email',           reportColumn: 'Email Address',   format: 'lowercase'   },
  { field: 'phone',           reportColumn: 'Phone',           format: 'as-is'       },
  { field: 'account_status',  reportColumn: 'Status',          format: 'uppercase'   },
  { field: 'order_id',        reportColumn: 'Order ID',        format: 'as-is'       },
  { field: 'order_date',      reportColumn: 'Order Date',      format: 'MM/DD/YYYY'  },
  { field: 'order_status',    reportColumn: 'Order Status',    format: 'title case'  },
  { field: 'order_total',     reportColumn: 'Order Value',     format: '$#,##0.00'   },
  { field: 'discount_amount', reportColumn: 'Discount',        format: '$#,##0.00'   },
  { field: 'tax_amount',      reportColumn: 'Tax',             format: '$#,##0.00'   },
  { field: 'product_sku',     reportColumn: 'SKU',             format: 'uppercase'   },
  { field: 'product_name',    reportColumn: 'Product',         format: 'title case'  },
  { field: 'product_category', reportColumn: 'Category',       format: 'title case'  },
  { field: 'unit_price',      reportColumn: 'Unit Price',      format: '$#,##0.00'   },
  { field: 'transaction_id',  reportColumn: 'Transaction ID',  format: 'as-is'       },
  { field: 'amount',          reportColumn: 'Amount (USD)',     format: '$#,##0.00'   },
  { field: 'currency_code',   reportColumn: 'Currency',        format: 'uppercase'   },
  { field: 'utm_source',      reportColumn: 'Traffic Source',  format: 'as-is'       },
  { field: 'utm_campaign',    reportColumn: 'Campaign',        format: 'as-is'       },
  { field: 'gl_account',      reportColumn: 'GL Account',      format: 'as-is'       },
  { field: 'invoice_id',      reportColumn: 'Invoice',         format: 'as-is'       },
  // → Add report columns for every field that surfaces in a report
];

// ─── Assembled config export ──────────────────────────────────────────────
export const PIPELINE_CONFIG: PipelineConfig = {
  groups:          GROUPS,
  ingestedFiles:   INGESTED_FILES,
  schemaFields:    SCHEMA_FIELDS,
  enrichmentRules: ENRICHMENT_RULES,
  modelMappings:   MODEL_MAPPINGS,
  reportColumns:   REPORT_COLUMNS,
};
