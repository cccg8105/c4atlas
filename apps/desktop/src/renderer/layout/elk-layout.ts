import ELKModule from "elkjs/lib/elk.bundled.js";
import type { ELK as ELKInstance, ElkNode } from "elkjs";
import { MarkerType, type Edge, type Node } from "@xyflow/react";
import type { C4Element, C4Model, C4Relation, DynamicSequenceDTO } from "@c4atlas/core";

const ELK = (
  (ELKModule as unknown as { default?: new () => ELKInstance }).default ??
  (ELKModule as unknown as new () => ELKInstance)
);

const NODE_WIDTH = 220;
const NODE_HEIGHT = 96;

export interface ScopeEntry {
  elementId: string;
  label: string;
}

export interface C4NodeData extends Record<string, unknown> {
  element: C4Element;
  hasChildren: boolean;
}

/**
 * Selecciona los elementos y relaciones visibles segun la profundidad del drill-down y filtros activos.
 */
export function selectVisibleGraph(
  model: C4Model,
  scopeStack: readonly ScopeEntry[],
  matchingIds?: ReadonlySet<string> | null
): { elements: C4Element[]; relations: C4Relation[]; childCountById: Map<string, number> } {
  const childCountById = new Map<string, number>();
  for (const el of model.elements) {
    if (el.parentId) {
      childCountById.set(el.parentId, (childCountById.get(el.parentId) ?? 0) + 1);
    }
  }

  const currentScope = scopeStack[scopeStack.length - 1];
  let levelElements: C4Element[];

  if (matchingIds) {
    levelElements = model.elements.filter((el) => matchingIds.has(el.id));
  } else if (!currentScope) {
    levelElements = model.elements.filter(
      (el) => el.type === "Person" || el.type === "SoftwareSystem"
    );
  } else {
    levelElements = model.elements.filter((el) => el.parentId === currentScope.elementId);
  }

  const visibleIds = new Set(levelElements.map((el) => el.id));
  const visibleRelations = model.relations.filter(
    (rel) => visibleIds.has(rel.sourceId) && visibleIds.has(rel.targetId)
  );

  return {
    elements: levelElements,
    relations: visibleRelations,
    childCountById
  };
}

/**
 * Construye el subgrafo de elementos y pasos numerados para una vista dinamica (UC-CORE-002).
 */
export function selectDynamicViewGraph(
  model: C4Model,
  sequence: DynamicSequenceDTO
): { elements: C4Element[]; relations: C4Relation[]; childCountById: Map<string, number> } {
  const stepElementIds = new Set<string>();
  for (const step of sequence.orderedSteps) {
    stepElementIds.add(step.sourceId);
    stepElementIds.add(step.targetId);
  }

  const elements = model.elements.filter((el) => stepElementIds.has(el.id));
  const relations: C4Relation[] = sequence.orderedSteps.map((step) => ({
    id: `step_${step.order}`,
    sourceId: step.sourceId,
    targetId: step.targetId,
    description: `${step.order}. ${step.description}`,
    ...(step.protocol ? { protocol: step.protocol } : {}),
    tags: [],
    sensitivity: "internal"
  }));

  return {
    elements,
    relations,
    childCountById: new Map<string, number>()
  };
}

/**
 * Resuelve y ordena los pasos de una vista dinamica en el renderer sin importar modulos Node.js.
 */
export function buildDynamicSequence(
  model: C4Model,
  viewId: string
): DynamicSequenceDTO | null {
  const view = model.views.find((v) => v.id === viewId && v.type === "dynamic");
  if (!view) {
    return null;
  }

  const elementsById = new Map(model.elements.map((el) => [el.id, el]));
  const orderedSteps = [...view.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => ({
      order: step.order,
      sourceId: step.sourceId,
      sourceName: elementsById.get(step.sourceId)?.name ?? step.sourceId,
      targetId: step.targetId,
      targetName: elementsById.get(step.targetId)?.name ?? step.targetId,
      description: step.description,
      ...(step.protocol ? { protocol: step.protocol } : {})
    }));

  return {
    viewId: view.id,
    title: view.title,
    orderedSteps
  };
}

/**
 * Calcula posiciones jerarquicas de nodos C4 de forma asincrona con ELK.js (NoMainThreadBlock).
 */
export async function computeC4Layout(
  elements: readonly C4Element[],
  relations: readonly C4Relation[],
  childCountById: ReadonlyMap<string, number>
): Promise<{ nodes: Node<C4NodeData>[]; edges: Edge[] }> {
  if (elements.length === 0) {
    return { nodes: [], edges: [] };
  }

  const elk = new ELK();
  const layout = await elk.layout({
    id: "c4atlas-canvas",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.spacing.nodeNode": "48",
      "elk.layered.spacing.nodeNodeBetweenLayers": "68"
    },
    children: elements.map((el) => ({
      id: el.id,
      width: NODE_WIDTH,
      height: NODE_HEIGHT
    })),
    edges: relations.map((rel) => ({
      id: rel.id,
      sources: [rel.sourceId],
      targets: [rel.targetId]
    }))
  });

  const positions = new Map<string, { x: number; y: number }>(
    (layout.children ?? []).map((child: ElkNode) => [
      child.id,
      { x: child.x ?? 0, y: child.y ?? 0 }
    ])
  );

  const nodes: Node<C4NodeData>[] = elements.map((el) => ({
    id: el.id,
    type: "c4Node",
    position: positions.get(el.id) ?? { x: 0, y: 0 },
    data: {
      element: el,
      hasChildren: (childCountById.get(el.id) ?? 0) > 0
    }
  }));

  const edges: Edge[] = relations.map((rel) => ({
    id: rel.id,
    source: rel.sourceId,
    target: rel.targetId,
    label: rel.protocol ? `${rel.description} [${rel.protocol}]` : rel.description,
    markerEnd: { type: MarkerType.ArrowClosed }
  }));

  return { nodes, edges };
}
