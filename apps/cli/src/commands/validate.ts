import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_MODEL_FILENAME,
  DomainValidationError,
  loadC4Model,
  PathSecurityError
} from "@c4atlas/core";
import { syncProjectIndex } from "@c4atlas/index";

export interface ValidateCommandOptions {
  dir?: string;
  file?: string;
  index?: boolean;
}

export interface ValidateIO {
  stdout: (msg: string) => void;
  stderr: (msg: string) => void;
}

const defaultIO: ValidateIO = {
  stdout: (msg) => console.log(msg),
  stderr: (msg) => console.error(msg)
};

function resolveDefaultModelFile(projectRoot: string, explicitFile?: string): string {
  if (explicitFile) {
    return explicitFile;
  }
  const yamlPath = path.join(projectRoot, DEFAULT_MODEL_FILENAME);
  if (fs.existsSync(yamlPath)) {
    return DEFAULT_MODEL_FILENAME;
  }
  const jsonPath = path.join(projectRoot, "c4atlas.json");
  if (fs.existsSync(jsonPath)) {
    return "c4atlas.json";
  }
  return DEFAULT_MODEL_FILENAME;
}

/**
 * Ejecuta la validacion headless del modelo C4 en disco (UC-CORE-001 / REQ-DESK-CLI-001).
 */
export async function runValidateCommand(
  options: ValidateCommandOptions,
  io: ValidateIO = defaultIO
): Promise<number> {
  const projectRoot = path.resolve(options.dir ?? process.cwd());
  const modelFile = resolveDefaultModelFile(projectRoot, options.file);

  try {
    const loaded = await loadC4Model(projectRoot, modelFile);
    io.stdout(
      `[OK] Modelo valido: ${loaded.model.projectName} (${loaded.model.elements.length} elementos, ${loaded.model.relations.length} relaciones, ${loaded.model.views.length} vistas)`
    );

    if (options.index) {
      const { index, result } = await syncProjectIndex(projectRoot, { modelFile });
      try {
        io.stdout(
          `[OK] Indice LadybugDB sincronizado (${result.nodesIndexed} nodos, ${result.edgesIndexed} aristas, ${result.durationMs} ms)`
        );
      } finally {
        await index.close();
      }
    }

    return 0;
  } catch (error) {
    if (error instanceof DomainValidationError) {
      io.stderr(`[ERROR] Errores de integridad en el modelo (${error.issues.length}):`);
      for (const issue of error.issues) {
        io.stderr(`  - [${issue.code}] ${issue.path}: ${issue.message}`);
      }
      return 1;
    }

    if (error instanceof PathSecurityError) {
      io.stderr(`[ERROR] ${error.message}`);
      return 1;
    }

    if (error && typeof error === "object" && "issues" in error && Array.isArray(error.issues)) {
      io.stderr("[ERROR] Errores de esquema en el archivo del modelo:");
      for (const issue of error.issues as Array<{ path?: unknown[]; message?: string }>) {
        const loc = Array.isArray(issue.path) && issue.path.length > 0 ? issue.path.join(".") : "root";
        io.stderr(`  - ${loc}: ${issue.message ?? "valor invalido"}`);
      }
      return 1;
    }

    const message = error instanceof Error ? error.message : String(error);
    io.stderr(`[ERROR] No se pudo validar '${modelFile}': ${message}`);
    return 1;
  }
}
