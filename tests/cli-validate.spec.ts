import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseC4ModelSchema, saveC4Model } from "@c4atlas/core";
import { runValidateCommand } from "../apps/cli/src/commands/validate.js";

function createMemoryIO() {
  const out: string[] = [];
  const err: string[] = [];
  return {
    out,
    err,
    io: {
      stdout: (msg: string) => out.push(msg),
      stderr: (msg: string) => err.push(msg)
    }
  };
}

describe("MOD-CLI: comando validate (REQ-DESK-CLI-001)", () => {
  it("retorna 0 cuando el modelo c4atlas.yaml es valido y sincroniza indice con --index", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-cli-ok-"));
    try {
      const model = parseC4ModelSchema({
        projectName: "CliSample",
        elements: [
          { id: "user", type: "Person", name: "Usuario" },
          { id: "app", type: "SoftwareSystem", name: "App" }
        ],
        relations: [
          { id: "r1", sourceId: "user", targetId: "app", description: "Usa" }
        ]
      });
      await saveC4Model(tmpDir, model);

      const { out, err, io } = createMemoryIO();
      const code = await runValidateCommand({ dir: tmpDir, index: true }, io);

      expect(code).toBe(0);
      expect(err).toEqual([]);
      expect(out.some((l) => l.includes("[OK] Modelo valido: CliSample"))).toBe(true);
      expect(out.some((l) => l.includes("[OK] Indice LadybugDB sincronizado"))).toBe(true);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("retorna 1 y reporta ubicacion clara cuando hay errores de integridad o esquema", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-cli-bad-"));
    try {
      await fsp.writeFile(
        path.join(tmpDir, "c4atlas.yaml"),
        `projectName: Broken
elements:
  - id: a
    type: SoftwareSystem
    name: A
relations:
  - id: r_broken
    sourceId: a
    targetId: missing_id
    description: Llama
`,
        "utf8"
      );

      const { out, err, io } = createMemoryIO();
      const code = await runValidateCommand({ dir: tmpDir }, io);

      expect(code).toBe(1);
      expect(out).toEqual([]);
      expect(err.some((l) => l.includes("relations.r_broken.targetId"))).toBe(true);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("retorna 1 ante archivo inexistente o Path Traversal", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-cli-err-"));
    try {
      const { err: errMissing, io: ioMissing } = createMemoryIO();
      expect(await runValidateCommand({ dir: tmpDir }, ioMissing)).toBe(1);
      expect(errMissing.some((l) => l.includes("[ERROR]"))).toBe(true);

      const { err: errTraversal, io: ioTraversal } = createMemoryIO();
      expect(
        await runValidateCommand({ dir: tmpDir, file: "../outside.yaml" }, ioTraversal)
      ).toBe(1);
      expect(errTraversal.some((l) => l.includes("Path Traversal"))).toBe(true);
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });
});
