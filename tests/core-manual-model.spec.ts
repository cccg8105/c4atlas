import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  addElement,
  addRelation,
  addView,
  DomainValidationError,
  ensureChildView,
  initRepositoryModel,
  loadC4Model,
  previewElementRemoval,
  removeElement,
  RepositoryAlreadyInitializedError
} from "@c4atlas/core";

const tempDirs: string[] = [];

function createTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "c4atlas-manual-core-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("MOD-CORE-001 manual model & project init (REQ-DESK-CORE-003)", () => {
  it("inicializa c4atlas.yaml base y rechaza sobrescribir una carpeta ya inicializada", async () => {
    const dir = createTempDir();

    const init = await initRepositoryModel(dir, "Mi Plataforma");
    expect(init.writtenFiles).toEqual(["c4atlas.yaml"]);
    expect(init.model.projectName).toBe("Mi Plataforma");
    expect(init.model.elements).toHaveLength(1);
    expect(init.model.elements[0]?.type).toBe("SoftwareSystem");
    expect(init.model.views).toHaveLength(1);
    expect(init.model.views[0]?.type).toBe("context");

    const loaded = await loadC4Model(dir);
    expect(loaded.checksumSha256).toBe(init.checksumSha256);

    await expect(initRepositoryModel(dir, "Otro Nombre")).rejects.toThrow(
      RepositoryAlreadyInitializedError
    );
  });

  it("crea elementos respetando jerarquia C4 y rechaza padres invalidos", async () => {
    const dir = createTempDir();
    const { model: base } = await initRepositoryModel(dir, "Billing");
    const systemId = base.elements[0]!.id;

    const withPerson = addElement(base, {
      type: "Person",
      name: "Cliente"
    });
    expect(withPerson.created.id).toBe("cliente");

    const withContainer = addElement(withPerson.model, {
      type: "Container",
      name: "API Gateway",
      parentId: systemId,
      technology: "Node.js"
    });
    expect(withContainer.created.parentId).toBe(systemId);

    const withComponent = addElement(withContainer.model, {
      type: "Component",
      name: "Auth Controller",
      parentId: withContainer.created.id
    });
    expect(withComponent.created.parentId).toBe(withContainer.created.id);

    expect(() =>
      addElement(withComponent.model, {
        type: "Component",
        name: "Invalid Component",
        parentId: systemId
      })
    ).toThrow(DomainValidationError);
  });

  it("crea relaciones, vistas y auto-crea vistas hijas de forma idempotente", async () => {
    const dir = createTempDir();
    const { model: base } = await initRepositoryModel(dir, "Orders");
    const systemId = base.elements[0]!.id;

    const withPerson = addElement(base, { type: "Person", name: "Operador" });
    const withRel = addRelation(withPerson.model, {
      sourceId: withPerson.created.id,
      targetId: systemId,
      description: "Gestiona pedidos"
    });
    expect(withRel.created.sourceId).toBe("operador");

    const customDyn = addView(withRel.model, {
      type: "dynamic",
      title: "Flujo de Compra"
    });
    expect(customDyn.created.type).toBe("dynamic");

    const firstChild = ensureChildView(customDyn.model, systemId);
    expect(firstChild.created).toBe(true);
    expect(firstChild.view.type).toBe("container");
    expect(firstChild.view.scopeElementId).toBe(systemId);

    const secondChild = ensureChildView(firstChild.model, systemId);
    expect(secondChild.created).toBe(false);
    expect(secondChild.view.id).toBe(firstChild.view.id);
  });

  it("previsualiza descendientes/vistas y elimina en cascada limpiando relaciones huerfanas", async () => {
    const dir = createTempDir();
    const { model: base } = await initRepositoryModel(dir, "Atlas");
    const systemId = base.elements[0]!.id;

    const withUser = addElement(base, { type: "Person", name: "Usuario" });
    const withContainer = addElement(withUser.model, {
      type: "Container",
      name: "Backend",
      parentId: systemId
    });
    const withComponent = addElement(withContainer.model, {
      type: "Component",
      name: "Repo Service",
      parentId: withContainer.created.id
    });
    const withRel = addRelation(withComponent.model, {
      sourceId: withUser.created.id,
      targetId: withComponent.created.id,
      description: "Usa servicio"
    });
    const withChildView = ensureChildView(withRel.model, systemId);
    const withCompView = ensureChildView(withChildView.model, withContainer.created.id);

    const preview = previewElementRemoval(withCompView.model, systemId);
    expect(preview.descendantElements.map((e) => e.id).sort()).toEqual([
      "backend",
      "repo-service"
    ]);
    expect(preview.affectedViews).toHaveLength(2);
    expect(preview.affectedRelationIds).toHaveLength(1);

    const removed = removeElement(withCompView.model, systemId);
    expect(removed.removedElementIds.sort()).toEqual([
      "atlas",
      "backend",
      "repo-service"
    ]);
    expect(removed.removedRelationIds).toHaveLength(1);
    expect(removed.removedViewIds).toHaveLength(2);
    expect(removed.model.elements.map((e) => e.id)).toEqual(["usuario"]);
    expect(removed.model.relations).toHaveLength(0);
    expect(removed.model.views.map((v) => v.id)).toEqual(["ctx-main"]);
  });
});
