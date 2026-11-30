import fs from "node:fs";
import path from "node:path";
import type { BrowserWindowConstructorOptions } from "electron";
import {
  DEFAULT_MODEL_FILENAME,
  initRepositoryModel,
  loadC4Model,
  saveC4Model,
  type C4Model
} from "@c4atlas/core";
import { exportViews, type ExportFormat } from "@c4atlas/export";
import { C4GraphIndex } from "@c4atlas/index";
import { exportRagFiles, type RagExportFormat } from "@c4atlas/mcp";
import type { ExportRequestDTO, ExportResponseDTO, LoadedRepositoryDTO } from "../shared/ipc.js";

/**
 * Construye las opciones seguras de la ventana principal WIN-MAIN-001.
 */
export function getMainWindowOptions(preloadPath: string): BrowserWindowConstructorOptions {
  return {
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 680,
    title: "C4Atlas",
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  };
}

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
 * Inicializa un proyecto C4Atlas nuevo en disco y sincroniza LadybugDB (REQ-DESK-DESKTOP-006).
 */
export async function createAndIndexRepository(
  projectRoot: string,
  projectName: string,
  activeIndex: C4GraphIndex
): Promise<LoadedRepositoryDTO> {
  const canonicalRoot = fs.realpathSync(path.resolve(projectRoot));
  const init = await initRepositoryModel(canonicalRoot, projectName);
  const syncRes = await activeIndex.syncModel(init.model, init.checksumSha256);

  return {
    projectRoot: canonicalRoot,
    filePath: init.writtenFiles[0] ?? DEFAULT_MODEL_FILENAME,
    model: init.model,
    nodesIndexed: syncRes.nodesIndexed,
    edgesIndexed: syncRes.edgesIndexed
  };
}

/**
 * Carga y valida el modelo C4 desde disco y sincroniza el indice en memoria de LadybugDB.
 */
export async function loadAndIndexRepository(
  projectRoot: string,
  activeIndex: C4GraphIndex,
  modelFile?: string
): Promise<LoadedRepositoryDTO> {
  const canonicalRoot = fs.realpathSync(path.resolve(projectRoot));
  const resolvedFile = resolveDefaultModelFile(canonicalRoot, modelFile);
  const loaded = await loadC4Model(canonicalRoot, resolvedFile);
  const syncRes = await activeIndex.syncModel(loaded.model, loaded.checksumSha256);

  return {
    projectRoot: canonicalRoot,
    filePath: path.relative(canonicalRoot, loaded.filePath),
    model: loaded.model,
    nodesIndexed: syncRes.nodesIndexed,
    edgesIndexed: syncRes.edgesIndexed
  };
}

/**
 * Valida, guarda atomicamente el modelo C4 en disco y re-indexa LadybugDB.
 */
export async function saveAndIndexRepository(
  projectRoot: string,
  model: C4Model,
  activeIndex: C4GraphIndex,
  modelFile?: string
): Promise<LoadedRepositoryDTO> {
  const canonicalRoot = fs.realpathSync(path.resolve(projectRoot));
  const resolvedFile = resolveDefaultModelFile(canonicalRoot, modelFile);
  const saved = await saveC4Model(canonicalRoot, model, { filePath: resolvedFile });
  const syncRes = await activeIndex.syncModel(model, saved.checksumSha256);

  return {
    projectRoot: canonicalRoot,
    filePath: saved.writtenFiles[0] ?? resolvedFile,
    model,
    nodesIndexed: syncRes.nodesIndexed,
    edgesIndexed: syncRes.edgesIndexed
  };
}

/**
 * Ejecuta exportacion visual y/o RAG aplicando politicas de privacidad y anti Path Traversal.
 */
export async function runRepositoryExport(
  request: ExportRequestDTO
): Promise<ExportResponseDTO> {
  const canonicalRoot = fs.realpathSync(path.resolve(request.projectRoot));
  const visualFormats = request.formats.filter(
    (f): f is ExportFormat => f === "svg" || f === "png" || f === "mermaid"
  );
  const ragFormats = request.formats.filter(
    (f): f is RagExportFormat => f === "llm-md" || f === "llm-json"
  );

  const generatedPaths: string[] = [];
  let redactedCount = 0;

  if (visualFormats.length > 0) {
    const visualRes = await exportViews(canonicalRoot, request.model, {
      outputDir: request.outputDir,
      formats: visualFormats
    });
    generatedPaths.push(...visualRes.generatedPaths);
  }

  if (ragFormats.length > 0) {
    const ragRes = await exportRagFiles(canonicalRoot, request.model, {
      outputDir: request.outputDir,
      formats: ragFormats,
      policy: { excludeRestricted: request.excludeRestricted }
    });
    generatedPaths.push(...ragRes.generatedPaths);
    redactedCount = ragRes.redactedCount;
  }

  return { generatedPaths, redactedCount };
}
