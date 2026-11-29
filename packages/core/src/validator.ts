import type { C4Element, C4ElementType, C4Model } from "./schema.js";

export interface ValidationIssue {
  code: string;
  path: string;
  message: string;
}

/**
 * Error tipado de dominio emitido cuando el modelo incumple [BR-01] o reglas estructurales.
 */
export class DomainValidationError extends Error {
  readonly issues: ValidationIssue[];

  constructor(issues: ValidationIssue[]) {
    super(
      issues.map((issue) => `[${issue.code}] ${issue.path}: ${issue.message}`).join("; ")
    );
    this.name = "DomainValidationError";
    this.issues = issues;
  }
}

const ALLOWED_PARENTS: Record<C4ElementType, ReadonlySet<C4ElementType>> = {
  Person: new Set<C4ElementType>(),
  SoftwareSystem: new Set<C4ElementType>(["DeploymentNode"]),
  Container: new Set<C4ElementType>(["SoftwareSystem", "DeploymentNode"]),
  Component: new Set<C4ElementType>(["Container"]),
  DeploymentNode: new Set<C4ElementType>(["DeploymentNode"])
};

function detectParentCycle(
  elementId: string,
  elementsById: ReadonlyMap<string, C4Element>
): boolean {
  const visited = new Set<string>([elementId]);
  let current = elementsById.get(elementId);

  while (current?.parentId) {
    if (visited.has(current.parentId)) {
      return true;
    }
    visited.add(current.parentId);
    current = elementsById.get(current.parentId);
  }

  return false;
}

/**
 * Valida la integridad referencial, unicidad de IDs y jerarquia C4 de un modelo ([BR-01]).
 */
export function validateC4Model(model: C4Model): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const elementsById = new Map<string, C4Element>();

  for (const element of model.elements) {
    if (elementsById.has(element.id)) {
      issues.push({
        code: "DUPLICATE_ELEMENT_ID",
        path: `elements.${element.id}`,
        message: `El identificador de elemento '${element.id}' esta duplicado`
      });
      continue;
    }
    elementsById.set(element.id, element);
  }

  const relationIds = new Set<string>();
  for (const relation of model.relations) {
    if (relationIds.has(relation.id)) {
      issues.push({
        code: "DUPLICATE_RELATION_ID",
        path: `relations.${relation.id}`,
        message: `El identificador de relacion '${relation.id}' esta duplicado`
      });
    }
    relationIds.add(relation.id);

    if (!elementsById.has(relation.sourceId)) {
      issues.push({
        code: "MISSING_RELATION_SOURCE",
        path: `relations.${relation.id}.sourceId`,
        message: `El origen '${relation.sourceId}' no existe en elements`
      });
    }
    if (!elementsById.has(relation.targetId)) {
      issues.push({
        code: "MISSING_RELATION_TARGET",
        path: `relations.${relation.id}.targetId`,
        message: `El destino '${relation.targetId}' no existe en elements`
      });
    }
  }

  for (const element of model.elements) {
    if (!element.parentId) {
      continue;
    }
    const parent = elementsById.get(element.parentId);
    if (!parent) {
      issues.push({
        code: "MISSING_PARENT",
        path: `elements.${element.id}.parentId`,
        message: `El elemento padre '${element.parentId}' no existe`
      });
      continue;
    }

    if (detectParentCycle(element.id, elementsById)) {
      issues.push({
        code: "PARENT_CYCLE",
        path: `elements.${element.id}.parentId`,
        message: `Se detecto un ciclo de jerarquia en parentId para '${element.id}'`
      });
      continue;
    }

    const allowed = ALLOWED_PARENTS[element.type];
    if (!allowed.has(parent.type)) {
      issues.push({
        code: "INVALID_C4_HIERARCHY",
        path: `elements.${element.id}.parentId`,
        message: `Un elemento '${element.type}' no puede estar contenido dentro de '${parent.type}'`
      });
    }
  }

  const viewIds = new Set<string>();
  for (const view of model.views) {
    if (viewIds.has(view.id)) {
      issues.push({
        code: "DUPLICATE_VIEW_ID",
        path: `views.${view.id}`,
        message: `El identificador de vista '${view.id}' esta duplicado`
      });
    }
    viewIds.add(view.id);

    if (view.scopeElementId && !elementsById.has(view.scopeElementId)) {
      issues.push({
        code: "MISSING_VIEW_SCOPE",
        path: `views.${view.id}.scopeElementId`,
        message: `El elemento scope '${view.scopeElementId}' no existe`
      });
    }
  }

  return issues;
}

/**
 * Lanza DomainValidationError si el modelo contiene errores de integridad.
 */
export function assertValidC4Model(model: C4Model): void {
  const issues = validateC4Model(model);
  if (issues.length > 0) {
    throw new DomainValidationError(issues);
  }
}
