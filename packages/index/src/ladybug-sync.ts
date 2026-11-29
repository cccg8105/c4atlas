import fsp from "node:fs/promises";
import path from "node:path";
import { Connection, Database, type QueryResult } from "@ladybugdb/core";
import { loadC4Model, resolveSafePath, type C4Model } from "@c4atlas/core";

export interface SyncIndexResult {
  nodesIndexed: number;
  edgesIndexed: number;
  durationMs: number;
  skipped: boolean;
}

export async function unwrapQueryResult(
  result: QueryResult | QueryResult[]
): Promise<Record<string, unknown>[]> {
  const single = Array.isArray(result) ? result[0] : result;
  if (!single) {
    return [];
  }
  return (await single.getAll()) as Record<string, unknown>[];
}

/**
 * Administra la base de datos embebida LadybugDB como indice derivado del modelo C4 (UC-INDEX-001).
 */
export class C4GraphIndex {
  private readonly db: Database;
  private readonly conn: Connection;
  private initialized = false;

  constructor(databasePath: string = ":memory:") {
    this.db = new Database(databasePath);
    this.conn = new Connection(this.db);
  }

  getConnection(): Connection {
    return this.conn;
  }

  async init(): Promise<void> {
    if (this.initialized) {
      return;
    }
    await this.db.init();
    await this.conn.init();

    await this.conn.query(`
      CREATE NODE TABLE IF NOT EXISTS C4Element (
        id STRING,
        type STRING,
        name STRING,
        description STRING,
        technology STRING,
        ownerTeam STRING,
        tags STRING[],
        sensitivity STRING,
        external BOOLEAN,
        PRIMARY KEY (id)
      );
    `);

    await this.conn.query(`
      CREATE NODE TABLE IF NOT EXISTS IndexMeta (
        key STRING,
        value STRING,
        PRIMARY KEY (key)
      );
    `);

    await this.conn.query(`
      CREATE REL TABLE IF NOT EXISTS RELATES_TO (
        FROM C4Element TO C4Element,
        id STRING,
        description STRING,
        protocol STRING,
        technology STRING,
        sensitivity STRING
      );
    `);

    await this.conn.query(`
      CREATE REL TABLE IF NOT EXISTS CONTAINS (
        FROM C4Element TO C4Element
      );
    `);

    this.initialized = true;
  }

  private async getStoredChecksum(): Promise<string | null> {
    const stmt = await this.conn.prepare(
      "MATCH (m:IndexMeta) WHERE m.key = $key RETURN m.value AS value"
    );
    const rows = await unwrapQueryResult(
      await this.conn.execute(stmt, { key: "model_checksum" })
    );
    const first = rows[0];
    return typeof first?.value === "string" ? first.value : null;
  }

  private async setStoredChecksum(checksumSha256: string): Promise<void> {
    await this.conn.query("MATCH (m:IndexMeta) WHERE m.key = 'model_checksum' DELETE m;");
    const stmt = await this.conn.prepare(
      "CREATE (:IndexMeta {key: $key, value: $value})"
    );
    await this.conn.execute(stmt, { key: "model_checksum", value: checksumSha256 });
  }

  /**
   * Sincroniza de forma idempotente nodos, jerarquias y relaciones en LadybugDB.
   */
  async syncModel(model: C4Model, checksumSha256: string): Promise<SyncIndexResult> {
    const startedAt = Date.now();
    await this.init();

    const currentChecksum = await this.getStoredChecksum();
    if (currentChecksum === checksumSha256) {
      return {
        nodesIndexed: model.elements.length,
        edgesIndexed: model.relations.length,
        durationMs: Date.now() - startedAt,
        skipped: true
      };
    }

    await this.conn.query("MATCH (n:C4Element) DETACH DELETE n;");

    const insertNodeStmt = await this.conn.prepare(`
      CREATE (:C4Element {
        id: $id,
        type: $type,
        name: $name,
        description: $description,
        technology: $technology,
        ownerTeam: $ownerTeam,
        tags: $tags,
        sensitivity: $sensitivity,
        external: $external
      })
    `);

    for (const element of model.elements) {
      await this.conn.execute(insertNodeStmt, {
        id: element.id,
        type: element.type,
        name: element.name,
        description: element.description ?? "",
        technology: element.technology ?? "",
        ownerTeam: element.ownerTeam ?? "",
        tags: element.tags,
        sensitivity: element.sensitivity,
        external: element.external
      });
    }

    const insertContainsStmt = await this.conn.prepare(`
      MATCH (parent:C4Element {id: $parentId}), (child:C4Element {id: $childId})
      CREATE (parent)-[:CONTAINS]->(child)
    `);

    for (const element of model.elements) {
      if (element.parentId) {
        await this.conn.execute(insertContainsStmt, {
          parentId: element.parentId,
          childId: element.id
        });
      }
    }

    const insertRelStmt = await this.conn.prepare(`
      MATCH (src:C4Element {id: $sourceId}), (dst:C4Element {id: $targetId})
      CREATE (src)-[:RELATES_TO {
        id: $id,
        description: $description,
        protocol: $protocol,
        technology: $technology,
        sensitivity: $sensitivity
      }]->(dst)
    `);

    for (const relation of model.relations) {
      await this.conn.execute(insertRelStmt, {
        sourceId: relation.sourceId,
        targetId: relation.targetId,
        id: relation.id,
        description: relation.description,
        protocol: relation.protocol ?? "",
        technology: relation.technology ?? "",
        sensitivity: relation.sensitivity
      });
    }

    await this.setStoredChecksum(checksumSha256);

    return {
      nodesIndexed: model.elements.length,
      edgesIndexed: model.relations.length,
      durationMs: Date.now() - startedAt,
      skipped: false
    };
  }

  async close(): Promise<void> {
    await this.conn.close();
    await this.db.close();
  }
}

/**
 * Abre o reconstruye el indice local en disco (.c4atlas/index) desde YAML/JSON ante corrupcion ([EX-01]).
 */
export async function syncProjectIndex(
  projectRoot: string,
  options?: { modelFile?: string; dbRelativePath?: string }
): Promise<{ index: C4GraphIndex; result: SyncIndexResult }> {
  const loaded = await loadC4Model(projectRoot, options?.modelFile);
  const dbRelPath = options?.dbRelativePath ?? path.join(".c4atlas", "index.lbug");
  const safeDbPath = resolveSafePath(projectRoot, dbRelPath);
  await fsp.mkdir(path.dirname(safeDbPath), { recursive: true });

  try {
    const index = new C4GraphIndex(safeDbPath);
    const result = await index.syncModel(loaded.model, loaded.checksumSha256);
    return { index, result };
  } catch {
    await fsp.rm(safeDbPath, { recursive: true, force: true });
    const rebuiltIndex = new C4GraphIndex(safeDbPath);
    const result = await rebuiltIndex.syncModel(loaded.model, loaded.checksumSha256);
    return { index: rebuiltIndex, result };
  }
}
