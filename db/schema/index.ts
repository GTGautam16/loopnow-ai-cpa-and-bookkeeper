import {
  boolean,
  decimal,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const receiptStatus = pgEnum("receipt_status", [
  "pending",
  "processing",
  "processed",
  "review",
  "approved",
  "failed",
]);

export const agentRunStatus = pgEnum("agent_run_status", [
  "running",
  "completed",
  "failed",
  "interrupted",
]);

export const toolCallStatus = pgEnum("tool_call_status", [
  "pending",
  "running",
  "success",
  "failed",
]);

export const approvalStatus = pgEnum("approval_status", [
  "pending",
  "approved",
  "edited",
  "rejected",
]);

export const auditActor = pgEnum("audit_actor", [
  "user",
  "agent",
  "system",
]);

export const receipts = pgTable("receipts", {
  id: uuid("id").defaultRandom().primaryKey(),
  receiptNumber: text("receipt_number").notNull().unique(),

  vendorName: text("vendor_name"),
  gstHstNumber: text("gst_hst_number"),
  receiptDate: timestamp("receipt_date", { withTimezone: true }),
  currency: text("currency").notNull().default("CAD"),

  subtotal: decimal("subtotal", { precision: 12, scale: 2 }),
  gstAmount: decimal("gst_amount", { precision: 12, scale: 2 }),
  pstAmount: decimal("pst_amount", { precision: 12, scale: 2 }),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }),

  imageUrl: text("image_url"),
  rawText: text("raw_text"),

  status: receiptStatus("status").notNull().default("pending"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const gifiCodes = pgTable("gifi_codes", {
  id: uuid("id").defaultRandom().primaryKey(),

  code: text("code").notNull().unique(),
  description: text("description").notNull(),

  category: text("category"),
  active: boolean("active").notNull().default(true),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const expenses = pgTable("expenses", {
  id: uuid("id").defaultRandom().primaryKey(),

  receiptId: uuid("receipt_id")
    .notNull()
    .references(() => receipts.id),

  description: text("description").notNull(),

  amount: decimal("amount", {
    precision: 12,
    scale: 2,
  }).notNull(),

  currency: text("currency").notNull().default("CAD"),

  gifiCodeId: uuid("gifi_code_id").references(() => gifiCodes.id),

  gstAmount: decimal("gst_amount", {
    precision: 12,
    scale: 2,
  }),

  eligibleItcAmount: decimal("eligible_itc_amount", {
    precision: 12,
    scale: 2,
  }),

  classificationConfidence: decimal("classification_confidence", {
    precision: 5,
    scale: 4,
  }),

  classificationReason: text("classification_reason"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const complianceRules = pgTable("compliance_rules", {
  id: uuid("id").defaultRandom().primaryKey(),

  ruleId: text("rule_id").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull(),

  ruleVersion: text("rule_version").notNull(),

  authority: text("authority").notNull().default("CRA"),
  sourceUrl: text("source_url"),

  configuration: jsonb("configuration"),

  active: boolean("active").notNull().default(true),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const agentRuns = pgTable("agent_runs", {
  id: uuid("id").defaultRandom().primaryKey(),

  receiptId: uuid("receipt_id").references(() => receipts.id),

  status: agentRunStatus("status").notNull().default("running"),

  model: text("model"),
  ruleVersion: text("rule_version"),

  startedAt: timestamp("started_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  completedAt: timestamp("completed_at", { withTimezone: true }),

  errorMessage: text("error_message"),

  finalResult: jsonb("final_result"),
});

export const toolCalls = pgTable("tool_calls", {
  id: uuid("id").defaultRandom().primaryKey(),

  agentRunId: uuid("agent_run_id")
    .notNull()
    .references(() => agentRuns.id),

  toolName: text("tool_name").notNull(),

  status: toolCallStatus("status").notNull().default("pending"),

  input: jsonb("input"),
  output: jsonb("output"),

  errorMessage: text("error_message"),

  startedAt: timestamp("started_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  completedAt: timestamp("completed_at", { withTimezone: true }),
});

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),

  actor: auditActor("actor").notNull(),

  receiptId: uuid("receipt_id").references(() => receipts.id),
  agentRunId: uuid("agent_run_id").references(() => agentRuns.id),

  action: text("action").notNull(),

  inputHash: text("input_hash"),
  resultHash: text("result_hash"),

  ruleVersion: text("rule_version"),
  model: text("model"),

  status: text("status").notNull(),

  metadata: jsonb("metadata"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const approvals = pgTable("approvals", {
  id: uuid("id").defaultRandom().primaryKey(),

  receiptId: uuid("receipt_id")
    .notNull()
    .references(() => receipts.id),

  expenseId: uuid("expense_id").references(() => expenses.id),

  status: approvalStatus("status").notNull().default("pending"),

  requestedBy: text("requested_by"),
  reviewedBy: text("reviewed_by"),

  reason: text("reason"),
  reviewerComment: text("reviewer_comment"),

  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),

  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});