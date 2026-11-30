import fs from "node:fs";
import path from "node:path";
import type { BrowserWindowConstructorOptions } from "electron";
import { DEFAULT_MODEL_FILENAME, loadC4Model, saveC4Model, type C4Model } from "@c4atlas/core";
import { C4GraphIndex } from "@c4atlas/index";
import type { LoadedRepositoryDTO } from "../shared/ipc.js";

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
