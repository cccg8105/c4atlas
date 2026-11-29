import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseC4ModelSchema, saveC4Model } from "@c4atlas/core";
import {
  C4GraphIndex,
  ElementNotFoundError,
  filterElements,
  InvalidQueryBoundsError,
  queryDependencies,
  syncProjectIndex
} from "@c4atlas/index";

function createGraphModel() {
  return parseC4ModelSchema({
    projectName: "C4Atlas",
    elements: [
      { id: "user", type: "Person", name: "Arquitecto", tags: ["actor"] },
      { id: "sys", type: "SoftwareSystem", name: "C4Atlas", tags: ["core"] },
      {
        id: "ui",
        type: "Container",
        name: "Desktop UI",
        parentId: "sys",
        technology: "Electron + React",
        ownerTeam: "frontend",
        tags: ["ui", "electron"]
      },
      {
        id: "core_api",
        type: "Container",
        name: "Core Engine",
        parentId: "sys",
        technology: "TypeScript / Node.js",
        ownerTeam: "platform",
        tags: ["core", "node"]
      },
      {
        id: "lbug",
        type: "Container",
        name: "LadybugDB",
        parentId: "sys",
        technology: "Embedded Graph DB",
        ownerTeam: "platform",
        tags: ["db", "graph"]
      }
    ],
    relations: [
      { id: "r1", sourceId: "user", targetId: "ui", description: "Interactua" },
      { id: "r2", sourceId: "ui", targetId: "core_api", description: "Invoca fachada" },
      { id: "r3", sourceId: "core_api", targetId: "lbug", description: "Sincroniza grafo" }
    ]
  });
}

describe("MOD-INDEX: LadybugDB Sync y Consultas Cypher", () => {
  it("sincroniza de forma idempotente y omite reindexacion con mismo checksum", async () => {
    const index = new C4GraphIndex(":memory:");
    try {
      const model = createGraphModel();
      const first = await index.syncModel(model, "sha256-abc");
      expect(first.skipped).toBe(false);
      expect(first.nodesIndexed).toBe(5);
      expect(first.edgesIndexed).toBe(3);

      const second = await index.syncModel(model, "sha256-abc");
      expect(second.skipped).toBe(true);
    } finally {
      await index.close();
    }
  });

  it("sincroniza modelos medianos (150 nodos, 200 relaciones) en menos de 1 segundo", async () => {
    const elements = Array.from({ length: 150 }, (_, i) => ({
      id: `sys_${i}`,
      type: "SoftwareSystem" as const,
      name: `Sistema ${i}`,
      tags: ["perf"]
    }));
    const relations = Array.from({ length: 200 }, (_, i) => ({
      id: `rel_${i}`,
      sourceId: `sys_${i % 149}`,
      targetId: `sys_${(i + 1) % 150}`,
      description: "Depende de"
    }));
    const model = parseC4ModelSchema({
      projectName: "PerfTest",
      elements,
      relations
    });

    const index = new C4GraphIndex(":memory:");
    try {
      const result = await index.syncModel(model, "sha256-perf");
      expect(result.nodesIndexed).toBe(150);
      expect(result.edgesIndexed).toBe(200);
      expect(result.durationMs).toBeLessThan(1000);
    } finally {
      await index.close();
    }
  });

  it("ejecuta consultas de impacto inbound, outbound y both respetando maxDepth", async () => {
    const index = new C4GraphIndex(":memory:");
    try {
      const model = createGraphModel();
      await index.syncModel(model, "sha256-graph");

      const outbound = await queryDependencies(index, {
        targetElementId: "user",
        direction: "outbound",
        maxDepth: 3
      });
      expect(outbound.matchingElementIds).toEqual(["core_api", "lbug", "ui"]);
      expect(outbound.relationIds).toEqual(["r1", "r2", "r3"]);

      const inbound = await queryDependencies(index, {
        targetElementId: "lbug",
        direction: "inbound",
        maxDepth: 2
      });
      expect(inbound.matchingElementIds).toEqual(["core_api", "ui"]);

      await expect(
        queryDependencies(index, { targetElementId: "no_existe" })
      ).rejects.toThrow(ElementNotFoundError);

      await expect(
        queryDependencies(index, { targetElementId: "user", maxDepth: 11 })
      ).rejects.toThrow(InvalidQueryBoundsError);
    } finally {
      await index.close();
    }
  });

  it("filtra elementos por tipo, tecnologia, equipo y etiquetas", async () => {
    const index = new C4GraphIndex(":memory:");
    try {
      await index.syncModel(createGraphModel(), "sha256-filter");

      const byTeam = await filterElements(index, { ownerTeam: "platform" });
      expect(byTeam.matchingElementIds).toEqual(["core_api", "lbug"]);

      const byTech = await filterElements(index, { technology: "electron" });
      expect(byTech.matchingElementIds).toEqual(["ui"]);

      const byTag = await filterElements(index, { tags: ["core", "node"] });
      expect(byTag.matchingElementIds).toEqual(["core_api"]);
    } finally {
      await index.close();
    }
  });

  it("reconstruye automaticamente el indice en disco ante corrupcion ([EX-01])", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-lbug-"));
    try {
      await saveC4Model(tmpDir, createGraphModel());
      const corruptPath = path.join(tmpDir, ".c4atlas", "index.lbug");
      await fsp.mkdir(path.dirname(corruptPath), { recursive: true });
      await fsp.writeFile(corruptPath, "corrupted-binary-header", "utf8");

      const { index, result } = await syncProjectIndex(tmpDir);
      try {
        expect(result.nodesIndexed).toBe(5);
        expect(result.edgesIndexed).toBe(3);
      } finally {
        await index.close();
      }
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
