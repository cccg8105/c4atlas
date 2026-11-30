import fs from "node:fs";
import {
  DEFAULT_MODEL_FILENAME,
  parseC4ModelSchema,
  type C4Element,
  type C4ElementType,
  type C4Model,
  type C4Relation,
  type C4View,
  type C4ViewType,
  type DynamicStep,
  type SensitivityLevel
} from "./schema.js";
import {
  resolveSafePath,
  saveC4Model,
  type ModelFileFormat
} from "./persistence.js";
import { assertValidC4Model, DomainValidationError } from "./validator.js";

/**
 * Error tipado emitido cuando la carpeta destino ya contiene un manifiesto c4atlas ([EX-03]).
 */
export class RepositoryAlreadyInitializedError extends Error {
  readonly filePath: string;

  constructor(filePath: string) {
    super(`El directorio ya contiene un modelo inicializado en '${filePath}'`);
    this.name = "RepositoryAlreadyInitializedError";
    this.filePath = filePath;
  }
}

export interface InitRepositoryModelOptions {
  filePath?: string;
  format?: ModelFileFormat;
}

export interface InitRepositoryModelResult {
  model: C4Model;
  writtenFiles: string[];
  checksumSha256: string;
}

export interface AddElementInput {
  id?: string;
  type: C4ElementType;
  name: string;
  description?: string;
  technology?: string;
  parentId?: string;
  tags?: string[];
  ownerTeam?: string;
  repository?: string;
  external?: boolean;
  sensitivity?: SensitivityLevel;
}

export interface AddRelationInput {
  id?: string;
  sourceId: string;
  targetId: string;
  description: string;
  protocol?: string;
  technology?: string;
  tags?: string[];
  sensitivity?: SensitivityLevel;
}

export interface AddViewInput {
  id?: string;
  title: string;
  type: C4ViewType;
  scopeElementId?: string;
  includeTags?: string[];
  excludeTags?: string[];
  steps?: DynamicStep[];
}

export interface ModelMutationResult<TCreated> {
  model: C4Model;
  created: TCreated;
}

export interface EnsureChildViewResult {
  model: C4Model;
  view: C4View;
  created: boolean;
}

export interface ElementRemovalPreview {
  targetElement: C4Element;
  descendantElements: C4Element[];
  affectedViews: C4View[];
  affectedRelationIds: string[];
}

export interface RemoveElementResult {
  model: C4Model;
  removedElementIds: string[];
  removedRelationIds: string[];
  removedViewIds: string[];
}

function slugifyIdentifier(raw: string, fallback: string): string {
  const normalized = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized.length > 0 ? normalized : fallback;
}

function generateUniqueId(base: string, existingIds: ReadonlySet<string>): string {
  if (!existingIds.has(base)) {
    return base;
  }
  let suffix = 2;
  while (existingIds.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

/**
 * Inicializa un proyecto C4 nuevo generando c4atlas.yaml base sin sobrescribir archivos existentes ([BR-01]).
 */
export async function initRepositoryModel(
  projectRoot: string,
  projectName: string,
  options: InitRepositoryModelOptions = {}
): Promise<InitRepositoryModelResult> {
  const trimmedName = projectName.trim();
  if (!trimmedName) {
    throw new DomainValidationError([
      {
        code: "INVALID_PROJECT_NAME",
        path: "projectName",
        message: "El nombre del proyecto es obligatorio"
      }
    ]);
  }

  const format: ModelFileFormat = options.format ?? "yaml";
  const targetRelPath =
    options.filePath ?? (format === "json" ? "c4atlas.json" : DEFAULT_MODEL_FILENAME);
  const safePath = resolveSafePath(projectRoot, targetRelPath);

  if (fs.existsSync(safePath)) {
    throw new RepositoryAlreadyInitializedError(safePath);
  }

  const rootSystemId = slugifyIdentifier(trimmedName, "system");
  const initialModel: C4Model = parseC4ModelSchema({
    schemaVersion: "1.0.0",
    projectName: trimmedName,
    elements: [
      {
        id: rootSystemId,
        type: "SoftwareSystem",
        name: trimmedName,
        description: "Sistema principal",
        tags: [],
        external: false,
        sensitivity: "internal"
      }
    ],
    relations: [],
    views: [
      {
        id: "ctx-main",
        title: `Contexto - ${trimmedName}`,
        type: "context",
        includeTags: [],
        excludeTags: [],
        steps: []
      }
    ]
  });

  const saved = await saveC4Model(projectRoot, initialModel, {
    filePath: targetRelPath,
    format
  });

  return {
    model: initialModel,
    writtenFiles: saved.writtenFiles,
    checksumSha256: saved.checksumSha256
  };
}

/**
 * Agrega un nuevo elemento al modelo C4 validando esquema y jerarquia C4 ([BR-02]).
 */
export function addElement(
  model: C4Model,
  input: AddElementInput
): ModelMutationResult<C4Element> {
  const existingIds = new Set(model.elements.map((el) => el.id));
  const id =
    input.id?.trim() ||
    generateUniqueId(slugifyIdentifier(input.name, input.type.toLowerCase()), existingIds);

  const candidateElement: C4Element = {
    id,
    type: input.type,
    name: input.name.trim(),
    description: input.description,
    technology: input.technology,
    parentId: input.parentId,
    tags: input.tags ?? [],
    ownerTeam: input.ownerTeam,
    repository: input.repository,
    external: input.external ?? false,
    sensitivity: input.sensitivity ?? "internal"
  };

  const nextModel = parseC4ModelSchema({
    ...model,
    elements: [...model.elements, candidateElement]
  });
  assertValidC4Model(nextModel);

  const created = nextModel.elements.find((el) => el.id === id)!;
  return {
    model: nextModel,
    created
  };
}

/**
 * Agrega una relacion dirigida entre dos elementos existentes del modelo C4.
 */
export function addRelation(
  model: C4Model,
  input: AddRelationInput
): ModelMutationResult<C4Relation> {
  const existingIds = new Set(model.relations.map((rel) => rel.id));
  const id =
    input.id?.trim() ||
    generateUniqueId(
      slugifyIdentifier(`${input.sourceId}-to-${input.targetId}`, "rel"),
      existingIds
    );

  const candidateRelation: C4Relation = {
    id,
    sourceId: input.sourceId,
    targetId: input.targetId,
    description: input.description.trim(),
    protocol: input.protocol,
    technology: input.technology,
    tags: input.tags ?? [],
    sensitivity: input.sensitivity ?? "internal"
  };

  const nextModel = parseC4ModelSchema({
    ...model,
    relations: [...model.relations, candidateRelation]
  });
  assertValidC4Model(nextModel);

  const created = nextModel.relations.find((rel) => rel.id === id)!;
  return {
    model: nextModel,
    created
  };
}

/**
 * Agrega una nueva vista C4 (context, container, component, dynamic o deployment).
 */
export function addView(
  model: C4Model,
  input: AddViewInput
): ModelMutationResult<C4View> {
  const existingIds = new Set(model.views.map((v) => v.id));
  const id =
    input.id?.trim() ||
    generateUniqueId(slugifyIdentifier(`${input.type}-${input.title}`, "view"), existingIds);

  const candidateView: C4View = {
    id,
    title: input.title.trim(),
    type: input.type,
    scopeElementId: input.scopeElementId,
    includeTags: input.includeTags ?? [],
    excludeTags: input.excludeTags ?? [],
    steps: input.steps ?? []
  };

  const nextModel = parseC4ModelSchema({
    ...model,
    views: [...model.views, candidateView]
  });
  assertValidC4Model(nextModel);

  const created = nextModel.views.find((v) => v.id === id)!;
  return {
    model: nextModel,
    created
  };
}

/**
 * Garantiza la existencia de una vista hija para drill-down desde SoftwareSystem o Container ([BR-02]).
 */
export function ensureChildView(
  model: C4Model,
  parentElementId: string
): EnsureChildViewResult {
  const parent = model.elements.find((el) => el.id === parentElementId);
  if (!parent) {
    throw new DomainValidationError([
      {
        code: "MISSING_PARENT",
        path: `elements.${parentElementId}`,
        message: `El elemento '${parentElementId}' no existe`
      }
    ]);
  }

  let childViewType: C4ViewType;
  if (parent.type === "SoftwareSystem") {
    childViewType = "container";
  } else if (parent.type === "Container") {
    childViewType = "component";
  } else {
    throw new DomainValidationError([
      {
        code: "INVALID_CHILD_VIEW_PARENT",
        path: `elements.${parentElementId}`,
        message: `Un elemento de tipo '${parent.type}' no admite vista hija de drill-down`
      }
    ]);
  }

  const existing = model.views.find(
    (v) => v.type === childViewType && v.scopeElementId === parentElementId
  );
  if (existing) {
    return {
      model,
      view: existing,
      created: false
    };
  }

  const label = childViewType === "container" ? "Contenedores" : "Componentes";
  const result = addView(model, {
    title: `${label} - ${parent.name}`,
    type: childViewType,
    scopeElementId: parentElementId
  });

  return {
    model: result.model,
    view: result.created,
    created: true
  };
}

function collectSubtreeIds(model: C4Model, rootId: string): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const el of model.elements) {
    if (!el.parentId) {
      continue;
    }
    const list = childrenByParent.get(el.parentId) ?? [];
    list.push(el.id);
    childrenByParent.set(el.parentId, list);
  }

  const collected: string[] = [];
  const visited = new Set<string>();
  const queue: string[] = [rootId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) {
      continue;
    }
    visited.add(current);
    collected.push(current);

    const children = childrenByParent.get(current) ?? [];
    for (const childId of children) {
      if (!visited.has(childId)) {
        queue.push(childId);
      }
    }
  }

  return collected;
}

/**
 * Calcula los descendientes, vistas hijas y relaciones afectadas antes de confirmar eliminacion ([BR-03]).
 */
export function previewElementRemoval(
  model: C4Model,
  elementId: string
): ElementRemovalPreview {
  const targetElement = model.elements.find((el) => el.id === elementId);
  if (!targetElement) {
    throw new DomainValidationError([
      {
        code: "ELEMENT_NOT_FOUND",
        path: `elements.${elementId}`,
        message: `El elemento '${elementId}' no existe`
      }
    ]);
  }

  const subtreeIds = collectSubtreeIds(model, elementId);
  const subtreeSet = new Set(subtreeIds);

  const descendantElements = model.elements.filter(
    (el) => el.id !== elementId && subtreeSet.has(el.id)
  );
  const affectedViews = model.views.filter(
    (v) => v.scopeElementId !== undefined && subtreeSet.has(v.scopeElementId)
  );
  const affectedRelationIds = model.relations
    .filter((rel) => subtreeSet.has(rel.sourceId) || subtreeSet.has(rel.targetId))
    .map((rel) => rel.id);

  return {
    targetElement,
    descendantElements,
    affectedViews,
    affectedRelationIds
  };
}

/**
 * Elimina en cascada un elemento, sus descendientes, vistas hijas y relaciones huerfanas ([BR-03]).
 */
export function removeElement(
  model: C4Model,
  elementId: string
): RemoveElementResult {
  const preview = previewElementRemoval(model, elementId);
  const removedElementSet = new Set<string>([
    preview.targetElement.id,
    ...preview.descendantElements.map((el) => el.id)
  ]);
  const removedViewSet = new Set<string>(preview.affectedViews.map((v) => v.id));
  const removedRelationSet = new Set<string>(preview.affectedRelationIds);

  const nextModel = parseC4ModelSchema({
    ...model,
    elements: model.elements.filter((el) => !removedElementSet.has(el.id)),
    relations: model.relations.filter((rel) => !removedRelationSet.has(rel.id)),
    views: model.views.filter((v) => !removedViewSet.has(v.id))
  });
  assertValidC4Model(nextModel);

  return {
    model: nextModel,
    removedElementIds: [...removedElementSet],
    removedRelationIds: [...removedRelationSet],
    removedViewIds: [...removedViewSet]
  };
}
