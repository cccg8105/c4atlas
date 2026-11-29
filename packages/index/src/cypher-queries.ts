import type { C4ElementType } from "@c4atlas/core";
import { unwrapQueryResult, type C4GraphIndex } from "./ladybug-sync.js";

export type DependencyDirection = "inbound" | "outbound" | "both";

export interface DependencyQueryInput {
  targetElementId: string;
  direction?: DependencyDirection;
  maxDepth?: number;
}

export interface GraphFilterInput {
  type?: C4ElementType;
  technology?: string;
  ownerTeam?: string;
  tags?: string[];
}

export interface GraphQueryResultDTO {
  matchingElementIds: string[];
  relationIds: string[];
}

export class ElementNotFoundError extends Error {
  constructor(elementId: string) {
    super(`El elemento '${elementId}' no existe en el grafo indexado`);
    this.name = "ElementNotFoundError";
  }
}

export class InvalidQueryBoundsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidQueryBoundsError";
  }
}

async function assertElementExists(index: C4GraphIndex, elementId: string): Promise<void> {
  const conn = index.getConnection();
  const stmt = await conn.prepare("MATCH (e:C4Element {id: $id}) RETURN e.id AS id");
  const rows = await unwrapQueryResult(await conn.execute(stmt, { id: elementId }));
  if (rows.length === 0) {
    throw new ElementNotFoundError(elementId);
  }
}

/**
 * Ejecuta consultas Cypher parametrizadas de dependencias entrantes/salientes ([BR-01], UC-INDEX-002).
 */
export async function queryDependencies(
  index: C4GraphIndex,
  input: DependencyQueryInput
): Promise<GraphQueryResultDTO> {
  await index.init();

  const maxDepth = input.maxDepth ?? 3;
  if (!Number.isInteger(maxDepth) || maxDepth < 1 || maxDepth > 10) {
    throw new InvalidQueryBoundsError("maxDepth debe ser un entero entre 1 y 10");
  }

  await assertElementExists(index, input.targetElementId);

  const direction = input.direction ?? "both";
  const conn = index.getConnection();
  const elementIds = new Set<string>();
  const relationIds = new Set<string>();

  const runDirected = async (isOutbound: boolean): Promise<void> => {
    const pattern = isOutbound
      ? `(src:C4Element {id: $targetId})-[r:RELATES_TO*1..${maxDepth}]->(dst:C4Element)`
      : `(dst:C4Element)-[r:RELATES_TO*1..${maxDepth}]->(src:C4Element {id: $targetId})`;

    const stmt = await conn.prepare(`
      MATCH ${pattern}
      RETURN DISTINCT dst.id AS neighborId, properties(rels(r), 'id') AS relIds
    `);
    const rows = await unwrapQueryResult(
      await conn.execute(stmt, { targetId: input.targetElementId })
    );

    for (const row of rows) {
      if (typeof row.neighborId === "string") {
        elementIds.add(row.neighborId);
      }
      if (Array.isArray(row.relIds)) {
        for (const relId of row.relIds) {
          if (typeof relId === "string") {
            relationIds.add(relId);
          }
        }
      }
    }
  };

  if (direction === "outbound" || direction === "both") {
    await runDirected(true);
  }
  if (direction === "inbound" || direction === "both") {
    await runDirected(false);
  }

  return {
    matchingElementIds: [...elementIds].sort((a, b) => a.localeCompare(b)),
    relationIds: [...relationIds].sort((a, b) => a.localeCompare(b))
  };
}

/**
 * Filtra elementos del grafo por tipo, tecnologia, equipo responsable o etiquetas.
 */
export async function filterElements(
  index: C4GraphIndex,
  filters: GraphFilterInput
): Promise<GraphQueryResultDTO> {
  await index.init();
  const conn = index.getConnection();

  const conditions: string[] = [];
  const params: Record<string, string> = {};

  if (filters.type) {
    conditions.push("e.type = $type");
    params.type = filters.type;
  }
  if (filters.ownerTeam) {
    conditions.push("e.ownerTeam = $ownerTeam");
    params.ownerTeam = filters.ownerTeam;
  }
  if (filters.technology) {
    conditions.push("lower(e.technology) CONTAINS lower($technology)");
    params.technology = filters.technology;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const stmt = await conn.prepare(`
    MATCH (e:C4Element)
    ${whereClause}
    RETURN e.id AS id, e.tags AS tags
  `);
  const rows = await unwrapQueryResult(await conn.execute(stmt, params));

  const requiredTags = filters.tags ?? [];
  const matchingIds: string[] = [];

  for (const row of rows) {
    if (typeof row.id !== "string") {
      continue;
    }
    if (requiredTags.length > 0) {
      const nodeTags = Array.isArray(row.tags)
        ? row.tags.filter((t): t is string => typeof t === "string")
        : [];
      const hasAllTags = requiredTags.every((tag) => nodeTags.includes(tag));
      if (!hasAllTags) {
        continue;
      }
    }
    matchingIds.push(row.id);
  }

  return {
    matchingElementIds: matchingIds.sort((a, b) => a.localeCompare(b)),
    relationIds: []
  };
}
