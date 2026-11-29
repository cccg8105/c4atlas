import type { C4Element, C4Model, C4Relation, C4View } from "@c4atlas/core";

export interface ResolvedViewGraph {
  view: C4View;
  elements: C4Element[];
  relations: C4Relation[];
}

function matchesTagFilters(tags: readonly string[], view: C4View): boolean {
  if (view.includeTags.length > 0 && !view.includeTags.some((t) => tags.includes(t))) {
    return false;
  }
  if (view.excludeTags.length > 0 && view.excludeTags.some((t) => tags.includes(t))) {
    return false;
  }
  return true;
}

/**
 * Selecciona de forma determinista los elementos y relaciones pertenecientes a una vista C4.
 */
export function resolveViewGraph(model: C4Model, view: C4View): ResolvedViewGraph {
  let selected: C4Element[];

  if (view.type === "dynamic") {
    const stepElementIds = new Set<string>();
    for (const step of view.steps) {
      stepElementIds.add(step.sourceId);
      stepElementIds.add(step.targetId);
    }
    selected = model.elements.filter((el) => stepElementIds.has(el.id));
  } else if (view.type === "context") {
    selected = model.elements.filter(
      (el) => el.type === "Person" || el.type === "SoftwareSystem"
    );
  } else if (view.type === "container") {
    selected = model.elements.filter((el) => {
      if (el.type === "Person" || el.type === "SoftwareSystem") {
        return true;
      }
      if (el.type === "Container") {
        return view.scopeElementId ? el.parentId === view.scopeElementId : true;
      }
      return false;
    });
  } else if (view.type === "component") {
    selected = model.elements.filter((el) => {
      if (el.type === "Component") {
        return view.scopeElementId ? el.parentId === view.scopeElementId : true;
      }
      return el.type === "Container" && el.id === view.scopeElementId;
    });
  } else {
    selected = model.elements.filter(
      (el) =>
        el.type === "DeploymentNode" ||
        el.type === "SoftwareSystem" ||
        el.type === "Container"
    );
  }

  const filteredElements = selected
    .filter((el) => matchesTagFilters(el.tags, view))
    .sort((a, b) => a.id.localeCompare(b.id));

  const elementIds = new Set(filteredElements.map((el) => el.id));
  const filteredRelations = model.relations
    .filter((rel) => elementIds.has(rel.sourceId) && elementIds.has(rel.targetId))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    view,
    elements: filteredElements,
    relations: filteredRelations
  };
}

/**
 * Retorna las vistas solicitadas o una vista de contexto sintetizada si el modelo no define vistas.
 */
export function selectViewsForExport(model: C4Model, viewIds?: string[]): C4View[] {
  if (viewIds && viewIds.length > 0) {
    const idSet = new Set(viewIds);
    return model.views
      .filter((v) => idSet.has(v.id))
      .sort((a, b) => a.id.localeCompare(b.id));
  }
  if (model.views.length > 0) {
    return [...model.views].sort((a, b) => a.id.localeCompare(b.id));
  }
  return [
    {
      id: "context_default",
      title: `${model.projectName} - Context`,
      type: "context",
      includeTags: [],
      excludeTags: [],
      steps: []
    }
  ];
}
