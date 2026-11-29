import { createHash } from "node:crypto";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import yaml from "js-yaml";
import {
  DEFAULT_MODEL_FILENAME,
  parseC4ModelSchema,
  type C4Model
} from "./schema.js";
import { assertValidC4Model } from "./validator.js";

export type ModelFileFormat = "yaml" | "json";

export class PathSecurityError extends Error {
  constructor(targetPath: string) {
    super(`Ruta rechazada por politica anti Path Traversal: '${targetPath}'`);
    this.name = "PathSecurityError";
  }
}

export interface ModelSavedEvent {
  projectRoot: string;
  filePath: string;
  checksumSha256: string;
}

export interface LoadedModelResult {
  model: C4Model;
  filePath: string;
  format: ModelFileFormat;
  checksumSha256: string;
}

export interface SaveModelResult {
  writtenFiles: string[];
  checksumSha256: string;
}

/**
 * Bus de eventos interno en memoria para notificar mutaciones de dominio.
 */
export const coreEventBus = new EventEmitter();

/**
 * Canonicaliza una ruta y verifica que permanezca dentro de projectRoot.
 */
export function resolveSafePath(projectRoot: string, targetPath: string): string {
  const canonicalRoot = fs.existsSync(projectRoot)
    ? fs.realpathSync(projectRoot)
    : path.resolve(projectRoot);
  const candidate = path.resolve(canonicalRoot, targetPath);

  const relative = path.relative(canonicalRoot, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new PathSecurityError(targetPath);
  }

  return candidate;
}

function normalizeModelForDeterminism(model: C4Model): C4Model {
  return {
    schemaVersion: model.schemaVersion,
    projectName: model.projectName,
    elements: [...model.elements]
      .map((el) => ({
        ...el,
        tags: [...el.tags].sort((a, b) => a.localeCompare(b))
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    relations: [...model.relations]
      .map((rel) => ({
        ...rel,
        tags: [...rel.tags].sort((a, b) => a.localeCompare(b))
      }))
      .sort((a, b) => a.id.localeCompare(b.id)),
    views: [...model.views]
      .map((view) => ({
        ...view,
        includeTags: [...view.includeTags].sort((a, b) => a.localeCompare(b)),
        excludeTags: [...view.excludeTags].sort((a, b) => a.localeCompare(b)),
        steps: [...view.steps].sort((a, b) => a.order - b.order)
      }))
      .sort((a, b) => a.id.localeCompare(b.id))
  };
}

/**
 * Serializa el modelo C4 de forma determinista para producir diffs limpios en Git.
 */
export function serializeC4Model(model: C4Model, format: ModelFileFormat = "yaml"): string {
  const normalized = normalizeModelForDeterminism(model);
  if (format === "json") {
    return `${JSON.stringify(normalized, null, 2)}\n`;
  }
  return yaml.dump(normalized, {
    sortKeys: true,
    lineWidth: 120,
    noRefs: true
  });
}

export function computeModelChecksum(serialized: string): string {
  return createHash("sha256").update(serialized, "utf8").digest("hex");
}

function detectFormat(filePath: string): ModelFileFormat {
  const ext = path.extname(filePath).toLowerCase();
  return ext === ".json" ? "json" : "yaml";
}

/**
 * Carga, parsea y valida un modelo C4 desde YAML o JSON (por defecto c4atlas.yaml).
 */
export async function loadC4Model(
  projectRoot: string,
  filePath: string = DEFAULT_MODEL_FILENAME
): Promise<LoadedModelResult> {
  const safePath = resolveSafePath(projectRoot, filePath);
  const rawContent = await fsp.readFile(safePath, "utf8");
  const format = detectFormat(safePath);

  const parsedRaw =
    format === "json"
      ? (JSON.parse(rawContent) as unknown)
      : yaml.load(rawContent);

  const model = parseC4ModelSchema(parsedRaw);
  assertValidC4Model(model);

  const canonicalText = serializeC4Model(model, format);
  return {
    model,
    filePath: safePath,
    format,
    checksumSha256: computeModelChecksum(canonicalText)
  };
}

/**
 * Valida, serializa deterministamente y guarda atomicamente el modelo C4 en disco (UC-CORE-001).
 */
export async function saveC4Model(
  projectRoot: string,
  model: C4Model,
  options?: { filePath?: string; format?: ModelFileFormat }
): Promise<SaveModelResult> {
  const validated = parseC4ModelSchema(model);
  assertValidC4Model(validated);

  const format =
    options?.format ?? (options?.filePath ? detectFormat(options.filePath) : "yaml");
  const targetRelPath =
    options?.filePath ?? (format === "json" ? "c4atlas.json" : DEFAULT_MODEL_FILENAME);
  const safePath = resolveSafePath(projectRoot, targetRelPath);

  await fsp.mkdir(path.dirname(safePath), { recursive: true });
  const serialized = serializeC4Model(validated, format);
  const checksumSha256 = computeModelChecksum(serialized);

  const tempPath = `${safePath}.tmp-${process.pid}-${Date.now()}`;
  await fsp.writeFile(tempPath, serialized, "utf8");
  await fsp.rename(tempPath, safePath);

  const relativeWritten = path.relative(path.resolve(projectRoot), safePath);
  const eventPayload: ModelSavedEvent = {
    projectRoot: path.resolve(projectRoot),
    filePath: relativeWritten,
    checksumSha256
  };
  coreEventBus.emit("Core.ModelSaved", eventPayload);

  return {
    writtenFiles: [relativeWritten],
    checksumSha256
  };
}
