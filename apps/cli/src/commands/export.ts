import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_MODEL_FILENAME,
  loadC4Model,
  PathSecurityError
} from "@c4atlas/core";
import { exportViews, type ExportFormat } from "@c4atlas/export";

export interface ExportCommandOptions {
  dir?: string;
  file?: string;
  out?: string;
  format?: string;
  views?: string;
}

export interface ExportIO {
  stdout: (msg: string) => void;
  stderr: (msg: string) => void;
}

const defaultIO: ExportIO = {
  stdout: (msg) => console.log(msg),
  stderr: (msg) => console.error(msg)
};

const VALID_FORMATS = new Set<ExportFormat>(["svg", "png", "mermaid"]);

function resolveDefaultModelFile(projectRoot: string, explicitFile?: string): string {
  if (explicitFile) {
    return explicitFile;
  }
  if (fs.existsSync(path.join(projectRoot, DEFAULT_MODEL_FILENAME))) {
    return DEFAULT_MODEL_FILENAME;
  }
  if (fs.existsSync(path.join(projectRoot, "c4atlas.json"))) {
    return "c4atlas.json";
  }
  return DEFAULT_MODEL_FILENAME;
}

/**
 * Ejecuta la exportacion headless de vistas C4 (UC-EXPORT-001 / REQ-DESK-EXPORT-001).
 */
export async function runExportCommand(
  options: ExportCommandOptions,
  io: ExportIO = defaultIO
): Promise<number> {
  const projectRoot = path.resolve(options.dir ?? process.cwd());
  const modelFile = resolveDefaultModelFile(projectRoot, options.file);
  const outputDir = options.out ?? "docs/diagrams";

  const rawFormats = (options.format ?? "svg,mermaid")
    .split(",")
    .map((f) => f.trim().toLowerCase())
    .filter(Boolean);

  const formats: ExportFormat[] = [];
  for (const fmt of rawFormats) {
    if (!VALID_FORMATS.has(fmt as ExportFormat)) {
      io.stderr(`[ERROR] Formato de exportacion no soportado: '${fmt}'`);
      return 1;
    }
    formats.push(fmt as ExportFormat);
  }

  if (formats.length === 0) {
    io.stderr("[ERROR] Debe especificar al menos un formato valido (svg, png, mermaid)");
    return 1;
  }

  const viewIds = options.views
    ? options.views
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : undefined;

  try {
    const loaded = await loadC4Model(projectRoot, modelFile);
    const result = await exportViews(projectRoot, loaded.model, {
      outputDir,
      formats,
      viewIds
    });

    io.stdout(`[OK] Exportacion completada (${result.generatedPaths.length} archivos):`);
    for (const relPath of result.generatedPaths) {
      io.stdout(`  - ${relPath}`);
    }
    return 0;
  } catch (error) {
    if (error instanceof PathSecurityError) {
      io.stderr(`[ERROR] ${error.message}`);
      return 1;
    }
    const message = error instanceof Error ? error.message : String(error);
    io.stderr(`[ERROR] No se pudo exportar: ${message}`);
    return 1;
  }
}
