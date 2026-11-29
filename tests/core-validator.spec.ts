import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  assertValidC4Model,
  computeModelChecksum,
  coreEventBus,
  DomainValidationError,
  InvalidFlowStepError,
  loadC4Model,
  parseC4ModelSchema,
  PathSecurityError,
  resolveDynamicView,
  saveC4Model,
  serializeC4Model,
  validateC4Model,
  ViewNotFoundError,
  type ModelSavedEvent
} from "@c4atlas/core";

function createValidSampleModel() {
  return parseC4ModelSchema({
    projectName: "C4Atlas",
    elements: [
      { id: "user", type: "Person", name: "Usuario" },
      { id: "sys", type: "SoftwareSystem", name: "C4Atlas" },
      { id: "api", type: "Container", name: "Core API", parentId: "sys" },
      { id: "validator", type: "Component", name: "Validator", parentId: "api" }
    ],
    relations: [
      { id: "r1", sourceId: "user", targetId: "sys", description: "Usa" },
      { id: "r2", sourceId: "api", targetId: "validator", description: "Valida modelo" }
    ],
    views: [
      {
        id: "dyn_validate",
        title: "Flujo de Validacion",
        type: "dynamic",
        steps: [
          { order: 2, sourceId: "api", targetId: "validator", description: "Ejecuta reglas" },
          { order: 1, sourceId: "user", targetId: "api", description: "Envia modelo" }
        ]
      }
    ]
  });
}

describe("MOD-CORE: Validador de Integridad ([BR-01])", () => {
  it("acepta un modelo C4 valido sin errores", () => {
    const model = createValidSampleModel();
    expect(validateC4Model(model)).toEqual([]);
    expect(() => assertValidC4Model(model)).not.toThrow();
  });

  it("detecta relaciones hacia IDs inexistentes", () => {
    const model = parseC4ModelSchema({
      projectName: "BrokenRel",
      elements: [{ id: "a", type: "SoftwareSystem", name: "A" }],
      relations: [{ id: "r1", sourceId: "a", targetId: "missing", description: "Llama" }]
    });

    const issues = validateC4Model(model);
    expect(issues.some((i) => i.code === "MISSING_RELATION_TARGET")).toBe(true);
    expect(() => assertValidC4Model(model)).toThrow(DomainValidationError);
  });

  it("detecta jerarquias C4 invalidas y ciclos en parentId", () => {
    const invalidHierarchy = parseC4ModelSchema({
      projectName: "BadHierarchy",
      elements: [
        { id: "p", type: "Person", name: "Persona" },
        { id: "c", type: "Container", name: "Contenedor", parentId: "p" }
      ]
    });

    const hierarchyIssues = validateC4Model(invalidHierarchy);
    expect(hierarchyIssues.some((i) => i.code === "INVALID_C4_HIERARCHY")).toBe(true);

    const cyclic = parseC4ModelSchema({
      projectName: "Cycle",
      elements: [
        { id: "n1", type: "DeploymentNode", name: "N1", parentId: "n2" },
        { id: "n2", type: "DeploymentNode", name: "N2", parentId: "n1" }
      ]
    });

    const cycleIssues = validateC4Model(cyclic);
    expect(cycleIssues.some((i) => i.code === "PARENT_CYCLE")).toBe(true);
  });

  it("detecta identificadores duplicados", () => {
    const model = parseC4ModelSchema({
      projectName: "Dup",
      elements: [
        { id: "dup", type: "SoftwareSystem", name: "S1" },
        { id: "dup", type: "SoftwareSystem", name: "S2" }
      ]
    });

    expect(validateC4Model(model).some((i) => i.code === "DUPLICATE_ELEMENT_ID")).toBe(true);
  });
});

describe("MOD-CORE: Vistas Dinamicas (UC-CORE-002)", () => {
  it("ordena los pasos dinamicos ascendentemente y resuelve nombres", () => {
    const model = createValidSampleModel();
    const resolved = resolveDynamicView(model, "dyn_validate");

    expect(resolved.orderedSteps.map((s) => s.order)).toEqual([1, 2]);
    expect(resolved.orderedSteps[0]?.sourceName).toBe("Usuario");
    expect(resolved.orderedSteps[1]?.targetName).toBe("Validator");
  });

  it("lanza ViewNotFoundError y InvalidFlowStepError segun corresponda", () => {
    const model = createValidSampleModel();
    expect(() => resolveDynamicView(model, "inexistente")).toThrow(ViewNotFoundError);

    const badStepModel = parseC4ModelSchema({
      projectName: "BadFlow",
      elements: [{ id: "a", type: "SoftwareSystem", name: "A" }],
      views: [
        {
          id: "dyn",
          title: "Mal flujo",
          type: "dynamic",
          steps: [{ order: 1, sourceId: "a", targetId: "a", description: "Auto-llamada" }]
        }
      ]
    });

    expect(() => resolveDynamicView(badStepModel, "dyn")).toThrow(InvalidFlowStepError);
  });
});

describe("MOD-CORE: Persistencia Determinista YAML/JSON y Seguridad", () => {
  it("serializa YAML de forma determinista independiente del orden de entrada", () => {
    const modelA = parseC4ModelSchema({
      projectName: "Det",
      elements: [
        { id: "b", type: "SoftwareSystem", name: "B", tags: ["z", "a"] },
        { id: "a", type: "Person", name: "A" }
      ]
    });
    const modelB = parseC4ModelSchema({
      projectName: "Det",
      elements: [
        { id: "a", type: "Person", name: "A" },
        { id: "b", type: "SoftwareSystem", name: "B", tags: ["a", "z"] }
      ]
    });

    const yamlA = serializeC4Model(modelA, "yaml");
    const yamlB = serializeC4Model(modelB, "yaml");
    expect(yamlA).toBe(yamlB);
    expect(computeModelChecksum(yamlA)).toBe(computeModelChecksum(yamlB));
  });

  it("guarda y carga atomicamente en YAML emitiendo Core.ModelSaved", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-core-"));
    const events: ModelSavedEvent[] = [];
    const listener = (ev: ModelSavedEvent) => events.push(ev);
    coreEventBus.on("Core.ModelSaved", listener);

    try {
      const model = createValidSampleModel();
      const saved = await saveC4Model(tmpDir, model);
      expect(saved.writtenFiles).toEqual(["c4atlas.yaml"]);
      expect(events).toHaveLength(1);
      expect(events[0]?.checksumSha256).toBe(saved.checksumSha256);

      const loaded = await loadC4Model(tmpDir);
      expect(loaded.format).toBe("yaml");
      expect(loaded.checksumSha256).toBe(saved.checksumSha256);
      expect(loaded.model.projectName).toBe("C4Atlas");
    } finally {
      coreEventBus.off("Core.ModelSaved", listener);
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("bloquea intentos de Path Traversal al guardar o cargar", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-sec-"));
    try {
      const model = createValidSampleModel();
      await expect(
        saveC4Model(tmpDir, model, { filePath: "../escape.yaml" })
      ).rejects.toThrow(PathSecurityError);
      await expect(loadC4Model(tmpDir, "../../etc/passwd")).rejects.toThrow(PathSecurityError);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
