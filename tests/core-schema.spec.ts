import { describe, expect, it } from "vitest";
import {
  DEFAULT_MODEL_FILENAME,
  parseC4ModelSchema,
  SensitivityLevelSchema,
  C4ElementTypeSchema
} from "@c4atlas/core";

describe("MOD-CORE: C4ModelSchema", () => {
  it("usa c4atlas.yaml como nombre de archivo por defecto", () => {
    expect(DEFAULT_MODEL_FILENAME).toBe("c4atlas.yaml");
  });

  it("valida un modelo C4 completo con elementos, relaciones, vistas y sensibilidad", () => {
    const model = parseC4ModelSchema({
      projectName: "C4Atlas",
      elements: [
        {
          id: "architect",
          type: "Person",
          name: "Arquitecto",
          sensitivity: "public"
        },
        {
          id: "c4atlas_app",
          type: "SoftwareSystem",
          name: "C4Atlas Desktop",
          tags: ["core", "desktop"],
          sensitivity: "internal"
        },
        {
          id: "mcp_server",
          type: "Container",
          name: "MCP Server",
          parentId: "c4atlas_app",
          technology: "TypeScript / Node.js",
          sensitivity: "restricted"
        }
      ],
      relations: [
        {
          id: "rel_1",
          sourceId: "architect",
          targetId: "c4atlas_app",
          description: "Modela y explora diagramas",
          protocol: "IPC",
          sensitivity: "public"
        }
      ],
      views: [
        {
          id: "context_main",
          title: "Contexto Principal",
          type: "context"
        },
        {
          id: "flow_query",
          title: "Consulta MCP",
          type: "dynamic",
          steps: [
            {
              order: 1,
              sourceId: "architect",
              targetId: "c4atlas_app",
              description: "Solicita analisis de impacto"
            }
          ]
        }
      ]
    });

    expect(model.schemaVersion).toBe("1.0.0");
    expect(model.elements).toHaveLength(3);
    expect(model.elements[2]?.sensitivity).toBe("restricted");
    expect(model.relations).toHaveLength(1);
    expect(model.views).toHaveLength(2);
  });

  it("asigna valores por defecto seguros a sensibilidad, external y listas", () => {
    const model = parseC4ModelSchema({
      projectName: "Minimal",
      elements: [
        {
          id: "sys_1",
          type: "SoftwareSystem",
          name: "Sistema Base"
        }
      ]
    });

    expect(model.elements[0]?.sensitivity).toBe("internal");
    expect(model.elements[0]?.external).toBe(false);
    expect(model.elements[0]?.tags).toEqual([]);
    expect(model.relations).toEqual([]);
    expect(model.views).toEqual([]);
  });

  it("rechaza niveles de sensibilidad y tipos de elementos invalidos", () => {
    expect(() => SensitivityLevelSchema.parse("top-secret")).toThrow();
    expect(() => C4ElementTypeSchema.parse("Microservice")).toThrow();

    expect(() =>
      parseC4ModelSchema({
        projectName: "Invalid",
        elements: [
          {
            id: "bad id with spaces",
            type: "SoftwareSystem",
            name: "Sistema"
          }
        ]
      })
    ).toThrow();
  });

  it("rechaza pasos dinamicos con orden no positivo", () => {
    expect(() =>
      parseC4ModelSchema({
        projectName: "BadStep",
        views: [
          {
            id: "dyn_1",
            title: "Flujo",
            type: "dynamic",
            steps: [
              {
                order: 0,
                sourceId: "a",
                targetId: "b",
                description: "Paso invalido"
              }
            ]
          }
        ]
      })
    ).toThrow();
  });
});
