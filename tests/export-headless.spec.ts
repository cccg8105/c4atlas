import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseC4ModelSchema, PathSecurityError, saveC4Model } from "@c4atlas/core";
import { exportViews } from "@c4atlas/export";
import { runExportCommand } from "../apps/cli/src/commands/export.js";

function createExportSampleModel() {
  return parseC4ModelSchema({
    projectName: "C4Atlas",
    elements: [
      { id: "user", type: "Person", name: "Arquitecto", description: "Modela sistemas" },
      { id: "sys", type: "SoftwareSystem", name: "C4Atlas", description: "App C4" },
      {
        id: "core",
        type: "Container",
        name: "Core Engine",
        parentId: "sys",
        technology: "TypeScript",
        description: "Esquema y validacion"
      },
      {
        id: "ext_git",
        type: "SoftwareSystem",
        name: "GitHub",
        external: true,
        description: "Aloja repositorios"
      }
    ],
    relations: [
      { id: "r1", sourceId: "user", targetId: "sys", description: "Usa", protocol: "GUI" },
      { id: "r2", sourceId: "sys", targetId: "ext_git", description: "Versiona", protocol: "HTTPS" }
    ],
    views: [
      { id: "ctx", title: "Contexto General", type: "context" },
      {
        id: "flow_1",
        title: "Flujo de Guardado",
        type: "dynamic",
        steps: [
          { order: 1, sourceId: "user", targetId: "sys", description: "Guarda modelo", protocol: "IPC" }
        ]
      }
    ]
  });
}

describe("MOD-EXPORT: Exportacion Headless SVG, PNG y Mermaid (REQ-DESK-EXPORT-001)", () => {
  it("exporta SVG, PNG y Mermaid C4 validos y deterministas", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-export-"));
    try {
      const model = createExportSampleModel();
      const result = await exportViews(tmpDir, model, {
        outputDir: "out",
        formats: ["svg", "png", "mermaid"]
      });

      expect(result.exitCode).toBe(0);
      expect(result.generatedPaths).toHaveLength(6);

      const mmdCtx = await fsp.readFile(path.join(tmpDir, "out", "ctx.mmd"), "utf8");
      expect(mmdCtx).toContain("C4Context");
      expect(mmdCtx).toContain("Person(user,");
      expect(mmdCtx).toContain("System_Ext(ext_git,");

      const mmdDyn = await fsp.readFile(path.join(tmpDir, "out", "flow_1.mmd"), "utf8");
      expect(mmdDyn).toContain("C4Dynamic");
      expect(mmdDyn).toContain("RelIndex(1, user, sys,");

      const svgCtx = await fsp.readFile(path.join(tmpDir, "out", "ctx.svg"), "utf8");
      expect(svgCtx).toContain("<svg");
      expect(svgCtx).toContain("Contexto General");

      const pngBytes = await fsp.readFile(path.join(tmpDir, "out", "ctx.png"));
      // Firma magica PNG: 89 50 4E 47 0D 0A 1A 0A
      expect(pngBytes.subarray(0, 4).toString("hex")).toBe("89504e47");
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("bloquea Path Traversal en outputDir", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-export-sec-"));
    try {
      await expect(
        exportViews(tmpDir, createExportSampleModel(), {
          outputDir: "../../outside",
          formats: ["svg"]
        })
      ).rejects.toThrow(PathSecurityError);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("ejecuta el comando CLI export en modo headless retornando 0", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-cli-exp-"));
    try {
      await saveC4Model(tmpDir, createExportSampleModel());
      const out: string[] = [];
      const err: string[] = [];
      const code = await runExportCommand(
        { dir: tmpDir, out: "docs/diagrams", format: "svg,mermaid,png", views: "ctx" },
        { stdout: (m) => out.push(m), stderr: (m) => err.push(m) }
      );

      expect(code).toBe(0);
      expect(err).toEqual([]);
      expect(out.some((l) => l.includes("ctx.svg"))).toBe(true);
      expect(out.some((l) => l.includes("ctx.png"))).toBe(true);
      expect(out.some((l) => l.includes("ctx.mmd"))).toBe(true);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
