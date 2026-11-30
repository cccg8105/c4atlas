import type { ComponentType } from "react";
import EditorModule from "@monaco-editor/react";
import type { ResolvedTheme } from "../../shared/ipc.js";

interface MonacoEditorProps {
  height?: string;
  language?: string;
  theme?: string;
  value?: string;
  options?: Record<string, unknown>;
  onChange?: (value: string | undefined) => void;
}

const MonacoEditor = (
  (EditorModule as unknown as { default?: ComponentType<MonacoEditorProps> }).default ??
  (EditorModule as unknown as ComponentType<MonacoEditorProps>)
);

export interface CodeSidePanelProps {
  value: string;
  format: "yaml" | "json";
  theme: ResolvedTheme;
  syntaxError: string | null;
  disabled?: boolean;
  onChange: (nextValue: string) => void;
}

function mapMonacoTheme(theme: ResolvedTheme): string {
  if (theme === "dark") return "vs-dark";
  if (theme === "high-contrast") return "hc-black";
  return "light";
}

/**
 * Panel lateral con Monaco Editor para edicion en tiempo real de YAML/JSON (REQ-DESK-DESKTOP-004).
 */
export function CodeSidePanel({
  value,
  format,
  theme,
  syntaxError,
  disabled = false,
  onChange
}: CodeSidePanelProps) {
  return (
    <aside className="c4-code-panel" aria-label="Editor de codigo YAML/JSON" data-testid="code-side-panel">
      <div className="c4-code-panel-header">
        <span>Codigo ({format.toUpperCase()})</span>
        {syntaxError ? (
          <span className="c4-code-error-badge" role="status">
            Error de sintaxis
          </span>
        ) : null}
      </div>

      {syntaxError ? (
        <div className="c4-error-banner" role="alert">
          {syntaxError}
        </div>
      ) : null}

      <div className="c4-code-editor-host">
        <MonacoEditor
          height="100%"
          language={format}
          theme={mapMonacoTheme(theme)}
          value={value}
          options={{
            minimap: { enabled: false },
            fontSize: 12,
            lineNumbers: "on",
            scrollBeyondLastLine: false,
            readOnly: disabled,
            wordWrap: "on"
          }}
          onChange={(next: string | undefined) => {
            if (next !== undefined) {
              onChange(next);
            }
          }}
        />
      </div>
    </aside>
  );
}
