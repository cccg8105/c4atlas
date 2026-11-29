import {
  computeModelChecksum,
  serializeC4Model,
  type C4Element,
  type C4ElementType,
  type C4Model
} from "@c4atlas/core";
import {
  C4GraphIndex,
  filterElements,
  queryDependencies,
  type DependencyDirection
} from "@c4atlas/index";
import { applyPrivacyPolicy, type PrivacyPolicy } from "./redaction.js";

export interface SystemOverviewDTO {
  projectName: string;
  schemaVersion: string;
  redactedCount: number;
  people: Array<{ id: string; name: string; external: boolean; description?: string }>;
  systems: Array<{
    id: string;
    name: string;
    external: boolean;
    ownerTeam?: string;
    description?: string;
  }>;
  contextRelations: Array<{
    id: string;
    sourceId: string;
    targetId: string;
    description: string;
    protocol?: string;
  }>;
}

export interface ContainerSummaryDTO {
  id: string;
  name: string;
  parentId?: string;
  technology?: string;
  ownerTeam?: string;
  tags: string[];
  description?: string;
}

export interface DependencyResultDTO {
  targetElementId: string;
  direction: DependencyDirection;
  maxDepth: number;
  elements: Array<{
    id: string;
    type: C4ElementType;
    name: string;
    technology?: string;
  }>;
  relationIds: string[];
}

export interface SearchElementsInput {
  query?: string;
  type?: C4ElementType;
  technology?: string;
  ownerTeam?: string;
  tags?: string[];
}

/**
 * Servicio de consultas de solo lectura para herramientas MCP respaldado por LadybugDB ([BR-01], [BR-02]).
 */
export class C4McpToolService {
  private readonly sanitizedModel: C4Model;
  private readonly redactedCount: number;
  private readonly elementsById: Map<string, C4Element>;
  private readonly index: C4GraphIndex;

  private constructor(
    sanitizedModel: C4Model,
    redactedCount: number,
    index: C4GraphIndex
  ) {
    this.sanitizedModel = sanitizedModel;
    this.redactedCount = redactedCount;
    this.elementsById = new Map(sanitizedModel.elements.map((el) => [el.id, el]));
    this.index = index;
  }

  /**
   * Construye el servicio aplicando primero la politica de privacidad y sincronizando LadybugDB en memoria.
   */
  static async create(
    rawModel: C4Model,
    policy?: Partial<PrivacyPolicy>
  ): Promise<C4McpToolService> {
    const { sanitizedModel, redactedCount } = applyPrivacyPolicy(rawModel, policy);
    const index = new C4GraphIndex(":memory:");
    const checksum = computeModelChecksum(serializeC4Model(sanitizedModel, "yaml"));
    await index.syncModel(sanitizedModel, checksum);
    return new C4McpToolService(sanitizedModel, redactedCount, index);
  }

  getSystemOverview(): SystemOverviewDTO {
    const people = this.sanitizedModel.elements
      .filter((el) => el.type === "Person")
      .map((el) => ({
        id: el.id,
        name: el.name,
        external: el.external,
        ...(el.description ? { description: el.description } : {})
      }));

    const systems = this.sanitizedModel.elements
      .filter((el) => el.type === "SoftwareSystem")
      .map((el) => ({
        id: el.id,
        name: el.name,
        external: el.external,
        ...(el.ownerTeam ? { ownerTeam: el.ownerTeam } : {}),
        ...(el.description ? { description: el.description } : {})
      }));

    const topIds = new Set([...people.map((p) => p.id), ...systems.map((s) => s.id)]);
    const contextRelations = this.sanitizedModel.relations
      .filter((rel) => topIds.has(rel.sourceId) && topIds.has(rel.targetId))
      .map((rel) => ({
        id: rel.id,
        sourceId: rel.sourceId,
        targetId: rel.targetId,
        description: rel.description,
        ...(rel.protocol ? { protocol: rel.protocol } : {})
      }));

    return {
      projectName: this.sanitizedModel.projectName,
      schemaVersion: this.sanitizedModel.schemaVersion,
      redactedCount: this.redactedCount,
      people,
      systems,
      contextRelations
    };
  }

  listContainers(input?: { systemId?: string }): ContainerSummaryDTO[] {
    return this.sanitizedModel.elements
      .filter((el) => {
        if (el.type !== "Container") {
          return false;
        }
        return input?.systemId ? el.parentId === input.systemId : true;
      })
      .map((el) => ({
        id: el.id,
        name: el.name,
        ...(el.parentId ? { parentId: el.parentId } : {}),
        ...(el.technology ? { technology: el.technology } : {}),
        ...(el.ownerTeam ? { ownerTeam: el.ownerTeam } : {}),
        tags: el.tags,
        ...(el.description ? { description: el.description } : {})
      }));
  }

  async getDependencies(input: {
    elementId: string;
    direction?: DependencyDirection;
    maxDepth?: number;
  }): Promise<DependencyResultDTO> {
    const direction = input.direction ?? "both";
    const maxDepth = input.maxDepth ?? 3;

    const result = await queryDependencies(this.index, {
      targetElementId: input.elementId,
      direction,
      maxDepth
    });

    const elements = result.matchingElementIds
      .map((id) => this.elementsById.get(id))
      .filter((el): el is C4Element => el !== undefined)
      .map((el) => ({
        id: el.id,
        type: el.type,
        name: el.name,
        ...(el.technology ? { technology: el.technology } : {})
      }));

    return {
      targetElementId: input.elementId,
      direction,
      maxDepth,
      elements,
      relationIds: result.relationIds
    };
  }

  async searchElements(input: SearchElementsInput): Promise<ContainerSummaryDTO[]> {
    const filtered = await filterElements(this.index, {
      ...(input.type ? { type: input.type } : {}),
      ...(input.technology ? { technology: input.technology } : {}),
      ...(input.ownerTeam ? { ownerTeam: input.ownerTeam } : {}),
      ...(input.tags ? { tags: input.tags } : {})
    });

    const queryText = input.query?.trim().toLowerCase();

    return filtered.matchingElementIds
      .map((id) => this.elementsById.get(id))
      .filter((el): el is C4Element => el !== undefined)
      .filter((el) => {
        if (!queryText) {
          return true;
        }
        return (
          el.id.toLowerCase().includes(queryText) ||
          el.name.toLowerCase().includes(queryText) ||
          (el.description ?? "").toLowerCase().includes(queryText)
        );
      })
      .map((el) => ({
        id: el.id,
        name: el.name,
        ...(el.parentId ? { parentId: el.parentId } : {}),
        ...(el.technology ? { technology: el.technology } : {}),
        ...(el.ownerTeam ? { ownerTeam: el.ownerTeam } : {}),
        tags: el.tags,
        ...(el.description ? { description: el.description } : {})
      }));
  }

  async close(): Promise<void> {
    await this.index.close();
  }
}
