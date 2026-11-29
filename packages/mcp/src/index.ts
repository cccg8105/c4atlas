/**
 * Fachada publica del modulo MOD-MCP (@c4atlas/mcp).
 */
export { sanitizeTextForLlm, applyPrivacyPolicy } from "./redaction.js";
export type { PrivacyPolicy, RedactionResult } from "./redaction.js";

export {
  exportToLlmMarkdown,
  exportToLlmJson,
  exportRagFiles
} from "./rag-exporter.js";
export type {
  RagExportFormat,
  RagExportOutput,
  ExportRagFilesOptions,
  ExportRagFilesResult
} from "./rag-exporter.js";
