import { describe, expect, it } from "vitest";
import type { C4Model } from "@c4atlas/core";
import { exportModelToStaticWeb } from "../packages/export/src/static-web-exporter.js";

const SAMPLE_MODEL: C4Model = {
  schemaVersion: "1.0.0",
  projectName: "c4atlas",
  elements: [
    {
      id: "user",
      type: "Person",
      name: "Architect",
      description: "Software architect",
      tags: ["internal"],
      external: false,
      sensitivity: "internal"
    },
    {
      id: "c4atlas",
      type: "SoftwareSystem",
      name: "c4atlas",
      description: "C4 modeling desktop app",
      tags: ["core"],
      external: false,
      sensitivity: "public"
    },
    {
      id: "web-ui",
      type: "Container",
      name: "Desktop Renderer",
      description: "React UI",
      parentId: "c4atlas",
      tags: ["ui"],
      external: false,
      sensitivity: "public"
    },
    {
      id: "secret-db",
      type: "Container",
      name: "Restricted Vault",
      description: "Internal credentials",
      parentId: "c4atlas",
      tags: ["restricted"],
      external: false,
      sensitivity: "restricted"
    }
  ],
  relations: [
    {
      id: "rel-1",
      sourceId: "user",
      targetId: "c4atlas",
      description: "Models architecture",
      tags: [],
      sensitivity: "public"
    },
    {
      id: "rel-2",
      sourceId: "web-ui",
      targetId: "secret-db",
      description: "Reads secrets",
      tags: ["restricted"],
      sensitivity: "restricted"
    }
  ],
  views: [
    {
      id: "ctx",
      type: "context",
      title: "System Context",
      includeTags: [],
      excludeTags: [],
      steps: []
    },
    {
      id: "cnt",
      type: "container",
      title: "c4atlas Containers",
      scopeElementId: "c4atlas",
      includeTags: [],
      excludeTags: [],
      steps: []
    },
    {
      id: "dyn",
      type: "dynamic",
      title: "Modeling Flow",
      includeTags: [],
      excludeTags: [],
      steps: [
        {
          order: 1,
          sourceId: "user",
          targetId: "c4atlas",
          description: "Opens workspace"
        }
      ]
    }
  ]
};

describe("exportModelToStaticWeb", () => {
  it("genera un bundle HTML+JS+CSS 100% autocontenido con drill-down, filtros y flujos dinamicos", () => {
    const bundle = exportModelToStaticWeb(SAMPLE_MODEL, {
      title: "c4atlas Portal"
    });

    expect(bundle.viewCount).toBe(3);
    expect(bundle.elementCount).toBe(3);
    expect(bundle.html).toContain("<!doctype html>");
    expect(bundle.html).toContain("<title>c4atlas Portal</title>");
    expect(bundle.html).toContain('id="c4atlas-static-data"');
    expect(bundle.html).toContain('id="search-input"');
    expect(bundle.html).toContain('id="type-filter"');
    expect(bundle.html).toContain('id="dynamic-controls"');
    expect(bundle.html).toContain("Opens workspace");
    expect(bundle.html).not.toContain("https://");
    expect(bundle.html).not.toContain("http://");
  });

  it("excluye elementos y relaciones etiquetados como restricted por defecto", () => {
    const bundle = exportModelToStaticWeb(SAMPLE_MODEL);
    expect(bundle.html).not.toContain("Restricted Vault");
    expect(bundle.html).not.toContain("Reads secrets");

    const unfiltered = exportModelToStaticWeb(SAMPLE_MODEL, {
      excludeRestricted: false
    });
    expect(unfiltered.html).toContain("Restricted Vault");
  });
});
