import type { C4Element, C4Model } from "./schema.js";

export class ViewNotFoundError extends Error {
  constructor(viewId: string) {
    super(`La vista dinamica '${viewId}' no existe en el modelo`);
    this.name = "ViewNotFoundError";
  }
}

export class InvalidFlowStepError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidFlowStepError";
  }
}

export interface FlowStepDTO {
  order: number;
  sourceId: string;
  sourceName: string;
  targetId: string;
  targetName: string;
  description: string;
  protocol?: string;
}

export interface DynamicSequenceDTO {
  viewId: string;
  title: string;
  orderedSteps: FlowStepDTO[];
}

/**
 * Resuelve y ordena los pasos de una vista dinamica (UC-CORE-002).
 */
export function resolveDynamicView(model: C4Model, viewId: string): DynamicSequenceDTO {
  const view = model.views.find((v) => v.id === viewId && v.type === "dynamic");
  if (!view) {
    throw new ViewNotFoundError(viewId);
  }

  const elementsById = new Map<string, C4Element>(
    model.elements.map((element) => [element.id, element])
  );

  const orderedSteps: FlowStepDTO[] = [...view.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => {
      if (step.order <= 0) {
        throw new InvalidFlowStepError(`El paso ${step.order} debe tener orden positivo`);
      }
      if (step.sourceId === step.targetId) {
        throw new InvalidFlowStepError(
          `El paso ${step.order} no puede tener el mismo origen y destino ('${step.sourceId}')`
        );
      }
      const source = elementsById.get(step.sourceId);
      if (!source) {
        throw new InvalidFlowStepError(
          `El paso ${step.order} referencia un origen inexistente: '${step.sourceId}'`
        );
      }
      const target = elementsById.get(step.targetId);
      if (!target) {
        throw new InvalidFlowStepError(
          `El paso ${step.order} referencia un destino inexistente: '${step.targetId}'`
        );
      }

      return {
        order: step.order,
        sourceId: step.sourceId,
        sourceName: source.name,
        targetId: step.targetId,
        targetName: target.name,
        description: step.description,
        ...(step.protocol ? { protocol: step.protocol } : {})
      };
    });

  return {
    viewId: view.id,
    title: view.title,
    orderedSteps
  };
}
