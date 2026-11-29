import type { C4Element, C4Model, C4Relation, C4View, SensitivityLevel } from "@c4atlas/core";

export interface PrivacyPolicy {
  excludeRestricted: boolean;
  allowedLevels?: SensitivityLevel[];
}

export interface RedactionResult {
  sanitizedModel: C4Model;
  redactedCount: number;
  redactedElementIds: string[];
}

const DEFAULT_POLICY: PrivacyPolicy = {
  excludeRestricted: true
};

/**
 * Neutraliza caracteres de control y delimitadores en texto libre para mitigar prompt injection.
 */
export function sanitizeTextForLlm(value: string): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/```/g, "'''")
    .replace(/\r?\n/g, " ")
    .trim();
}

function isLevelAllowed(level: SensitivityLevel, policy: PrivacyPolicy): boolean {
  if (policy.allowedLevels && policy.allowedLevels.length > 0) {
    return policy.allowedLevels.includes(level);
  }
  if (policy.excludeRestricted && level === "restricted") {
    return false;
  }
  return true;
}

function sanitizeElement(el: C4Element): C4Element {
  return {
    ...el,
    name: sanitizeTextForLlm(el.name),
    ...(el.description !== undefined ? { description: sanitizeTextForLlm(el.description) } : {}),
    ...(el.technology !== undefined ? { technology: sanitizeTextForLlm(el.technology) } : {}),
    ...(el.ownerTeam !== undefined ? { ownerTeam: sanitizeTextForLlm(el.ownerTeam) } : {}),
    ...(el.repository !== undefined ? { repository: sanitizeTextForLlm(el.repository) } : {}),
    tags: el.tags.map((t) => sanitizeTextForLlm(t))
  };
}

function sanitizeRelation(rel: C4Relation): C4Relation {
  return {
    ...rel,
    description: sanitizeTextForLlm(rel.description),
    ...(rel.protocol !== undefined ? { protocol: sanitizeTextForLlm(rel.protocol) } : {}),
    ...(rel.technology !== undefined ? { technology: sanitizeTextForLlm(rel.technology) } : {}),
    tags: rel.tags.map((t) => sanitizeTextForLlm(t))
  };
}

/**
 * Aplica la politica de privacidad al modelo C4 omitiendo elementos/relaciones restringidos
 * y sus descendientes antes de exponer datos a agentes de IA ([BR-02]).
 */
export function applyPrivacyPolicy(
  model: C4Model,
  policyInput?: Partial<PrivacyPolicy>
): RedactionResult {
  const policy: PrivacyPolicy = { ...DEFAULT_POLICY, ...policyInput };
  const elementsById = new Map<string, C4Element>(model.elements.map((el) => [el.id, el]));
  const excludedIds = new Set<string>();

  for (const el of model.elements) {
    if (!isLevelAllowed(el.sensitivity, policy)) {
      excludedIds.add(el.id);
    }
  }

  // Excluir tambien descendientes cuyo ancestro fue redactado
  let changed = true;
  while (changed) {
    changed = false;
    for (const el of model.elements) {
      if (!excludedIds.has(el.id) && el.parentId && excludedIds.has(el.parentId)) {
        excludedIds.add(el.id);
        changed = true;
      }
    }
  }

  const sanitizedElements = model.elements
    .filter((el) => !excludedIds.has(el.id))
    .map((el) => {
      const safe = sanitizeElement(el);
      if (safe.parentId && !elementsById.has(safe.parentId)) {
        const { parentId: _unused, ...rest } = safe;
        return rest;
      }
      return safe;
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const allowedElementIds = new Set(sanitizedElements.map((el) => el.id));
  let redactedRelations = 0;

  const sanitizedRelations = model.relations
    .filter((rel) => {
      const ok =
        isLevelAllowed(rel.sensitivity, policy) &&
        allowedElementIds.has(rel.sourceId) &&
        allowedElementIds.has(rel.targetId);
      if (!ok) {
        redactedRelations += 1;
      }
      return ok;
    })
    .map(sanitizeRelation)
    .sort((a, b) => a.id.localeCompare(b.id));

  let redactedSteps = 0;
  const sanitizedViews: C4View[] = model.views
    .filter((view) => !view.scopeElementId || allowedElementIds.has(view.scopeElementId))
    .map((view) => {
      const keptSteps = view.steps
        .filter((step) => {
          const ok =
            allowedElementIds.has(step.sourceId) && allowedElementIds.has(step.targetId);
          if (!ok) {
            redactedSteps += 1;
          }
          return ok;
        })
        .map((step) => ({
          ...step,
          description: sanitizeTextForLlm(step.description),
          ...(step.protocol !== undefined ? { protocol: sanitizeTextForLlm(step.protocol) } : {})
        }))
        .sort((a, b) => a.order - b.order);

      return {
        ...view,
        title: sanitizeTextForLlm(view.title),
        steps: keptSteps
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    sanitizedModel: {
      schemaVersion: model.schemaVersion,
      projectName: sanitizeTextForLlm(model.projectName),
      elements: sanitizedElements,
      relations: sanitizedRelations,
      views: sanitizedViews
    },
    redactedCount: excludedIds.size + redactedRelations + redactedSteps,
    redactedElementIds: [...excludedIds].sort((a, b) => a.localeCompare(b))
  };
}
