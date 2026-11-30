import { useEffect, useState } from "react";
import { Download, ShieldCheck, Terminal, X } from "lucide-react";
import type { DesktopExportFormat, McpStatusDTO } from "../../shared/ipc.js";

export interface ExportAndPrivacyDialogProps {
  projectRoot: string;
  mcpStatus: McpStatusDTO;
  isExporting: boolean;
  lastExportSummary: string | null;
  onExport: (options: {
    outputDir: string;
    formats: DesktopExportFormat[];
    excludeRestricted: boolean;
  }) => void;
  onToggleMcp: (enable: boolean) => void;
  onClose: () => void;
}

const ALL_FORMATS: Array<{ id: DesktopExportFormat; label: string }> = [
  { id: "svg", label: "SVG (Vectorial)" },
  { id: "png", label: "PNG (Imagen)" },
  { id: "mermaid", label: "Mermaid C4 (.mmd)" },
  { id: "llm-md", label: "RAG Markdown (architecture.llm.md)" },
  { id: "llm-json", label: "RAG JSON (architecture.llm.json)" }
];

/**
 * Dialogo modal de exportacion, politicas de privacidad y control MCP (UF-DESKTOP-003).
 */
export function ExportAndPrivacyDialog({
  projectRoot,
  mcpStatus,
  isExporting,
  lastExportSummary,
  onExport,
  onToggleMcp,
  onClose
}: ExportAndPrivacyDialogProps) {
  const [selectedFormats, setSelectedFormats] = useState<DesktopExportFormat[]>([
    "svg",
    "mermaid"
  ]);
  const [outputDir, setOutputDir] = useState("docs/diagrams");
  const [excludeRestricted, setExcludeRestricted] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const toggleFormat = (fmt: DesktopExportFormat) => {
    setSelectedFormats((prev) =>
      prev.includes(fmt) ? prev.filter((item) => item !== fmt) : [...prev, fmt]
    );
  };

  return (
    <div
      className="c4-modal-backdrop"
      role="dialog"
      aria-label="Exportacion, Privacidad y Control MCP"
      data-testid="export-privacy-dialog"
    >
      <div className="c4-modal-card" style={{ width: 480 }}>
        <div className="c4-inspector-header" style={{ marginBottom: 4 }}>
          <strong style={{ fontSize: 15 }}>Exportacion, Privacidad y Control MCP</strong>
          <button type="button" className="c4-btn" aria-label="Cerrar dialogo" onClick={onClose}>
            <X size={14} />
          </button>
        </div>

        <div className="c4-field">
          <label htmlFor="export-outdir">Directorio de salida (relativo al proyecto)</label>
          <input
            id="export-outdir"
            type="text"
            className="c4-field-input"
            value={outputDir}
            onChange={(e) => setOutputDir(e.target.value)}
          />
        </div>

        <div className="c4-field">
          <span>Formatos de exportacion</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4 }}>
            {ALL_FORMATS.map((fmt) => (
              <label key={fmt.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input
                  type="checkbox"
                  checked={selectedFormats.includes(fmt.id)}
                  onChange={() => toggleFormat(fmt.id)}
                />
                <span>{fmt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="c4-field">
          <label style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-main)" }}>
            <input
              type="checkbox"
              checked={excludeRestricted}
              onChange={(e) => setExcludeRestricted(e.target.checked)}
            />
            <ShieldCheck size={14} />
            <span>Excluir elementos y campos restricted hacia IA</span>
          </label>
        </div>

        <div className="c4-impact-controls">
          <div className="c4-impact-heading">
            <Terminal size={13} />
            <span>Servidor MCP Local (Solo Lectura)</span>
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <input
              type="checkbox"
              aria-label="Activar servidor MCP local"
              checked={mcpStatus.active}
              onChange={(e) => onToggleMcp(e.target.checked)}
            />
            <span>{mcpStatus.active ? "MCP Activo" : "MCP Inactivo"}</span>
          </label>
          <code style={{ fontSize: 11, color: "var(--text-muted)" }}>
            {mcpStatus.commandHint || `c4atlas mcp --dir "${projectRoot}"`}
          </code>
        </div>

        {lastExportSummary ? (
          <div role="status" style={{ fontSize: 12, color: "var(--success)" }}>
            {lastExportSummary}
          </div>
        ) : null}

        <div className="c4-modal-actions">
          <button type="button" className="c4-btn" onClick={onClose}>
            Cerrar
          </button>
          <button
            type="button"
            className="c4-btn c4-btn-primary"
            disabled={selectedFormats.length === 0 || isExporting}
            onClick={() =>
              onExport({
                outputDir,
                formats: selectedFormats,
                excludeRestricted
              })
            }
          >
            <Download size={14} />
            <span>{isExporting ? "Exportando..." : "Exportar"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
