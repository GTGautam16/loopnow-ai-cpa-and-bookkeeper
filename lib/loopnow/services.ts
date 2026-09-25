import { agentRuns, auditEvents, evaluationCases, expenses, initialReceipts, securityChecks } from "./mock-data";
import type { AgentRun, AuditEvent, EvaluationCase, Expense, Receipt, SecurityCheck } from "./types";

export interface ReceiptService { list(): Receipt[]; get(id: string): Receipt | undefined; }
export interface ExpenseService { list(): Expense[]; }
export interface AgentService { listRuns(): AgentRun[]; }
export interface AuditService { listEvents(): AuditEvent[]; }
export interface EvaluationService { listCases(): EvaluationCase[]; }
export interface SecurityService { listChecks(): SecurityCheck[]; }

export const receiptService: ReceiptService = { list: () => initialReceipts, get: (id) => initialReceipts.find((receipt) => receipt.id === id) };
export const expenseService: ExpenseService = { list: () => expenses };
export const agentService: AgentService = { listRuns: () => agentRuns };
export const auditService: AuditService = { listEvents: () => auditEvents };
export const evaluationService: EvaluationService = { listCases: () => evaluationCases };
export const securityService: SecurityService = { listChecks: () => securityChecks };
