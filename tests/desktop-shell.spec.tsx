// @vitest-environment jsdom
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { parseC4ModelSchema, saveC4Model } from "@c4atlas/core";
import { C4GraphIndex } from "@c4atlas/index";
import {
  getMainWindowOptions,
  loadAndIndexRepository
} from "../apps/desktop/src/main/repo-service.js";
import { App, resolveEffectiveTheme } from "../apps/desktop/src/renderer/App.js";
import type { C4AtlasDesktopApi } from "../apps/desktop/src/shared/ipc.js";

afterEach(() => {
  cleanup();
  delete window.c4atlasApi;
});

describe("MOD-DESKTOP: Shell Electron, IPC Seguro y Temas (REQ-DESK-DESKTOP-001)", () => {
  it("configura WIN-MAIN-001 con contextIsolation, sandbox y sin nodeIntegration", () => {
    const opts = getMainWindowOptions("/tmp/preload.js");
    expect(opts.minWidth).toBe(1024);
    expect(opts.minHeight).toBe(680);
    expect(opts.webPreferences?.contextIsolation).toBe(true);
    expect(opts.webPreferences?.nodeIntegration).toBe(false);
    expect(opts.webPreferences?.sandbox).toBe(true);
    expect(opts.webPreferences?.preload).toBe("/tmp/preload.js");
  });

  it("carga e indexa un repositorio local en LadybugDB desde repo-service", async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "c4atlas-desk-"));
    const index = new C4GraphIndex(":memory:");
    try {
      const model = parseC4ModelSchema({
        projectName: "DeskSample",
        elements: [
          { id: "u", type: "Person", name: "Usuario" },
          { id: "s", type: "SoftwareSystem", name: "Sistema" }
        ],
        relations: [{ id: "r1", sourceId: "u", targetId: "s", description: "Usa" }]
      });
      await saveC4Model(tmpDir, model);

      const loaded = await loadAndIndexRepository(tmpDir, index);
      expect(loaded.model.projectName).toBe("DeskSample");
      expect(loaded.filePath).toBe("c4atlas.yaml");
      expect(loaded.nodesIndexed).toBe(2);
      expect(loaded.edgesIndexed).toBe(1);
    } finally {
      await index.close();
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it("cambia entre temas light, dark, system y high-contrast y abre repositorio via IPC", async () => {
    expect(resolveEffectiveTheme("system", "dark")).toBe("dark");
    expect(resolveEffectiveTheme("high-contrast", "light")).toBe("high-contrast");

    const sampleModel = parseC4ModelSchema({
      projectName: "RepoDemo",
      elements: [{ id: "sys", type: "SoftwareSystem", name: "Demo System" }]
    });

    const mockApi: C4AtlasDesktopApi = {
      openRepository: vi.fn().mockResolvedValue({
        projectRoot: "/repos/demo",
        filePath: "c4atlas.yaml",
        model: sampleModel,
        nodesIndexed: 1,
        edgesIndexed: 0
      }),
      loadModel: vi.fn(),
      saveModel: vi.fn(),
      runExport: vi.fn(),
      toggleMcp: vi.fn(),
      queryDependencies: vi.fn(),
      filterElements: vi.fn(),
      getSystemTheme: vi.fn().mockResolvedValue("dark")
    };
    window.c4atlasApi = mockApi;

    render(<App />);
    const shell = screen.getByTestId("c4atlas-shell");
    expect(shell.getAttribute("data-theme")).toBe("light");

    const themeSelect = screen.getByLabelText("Selector de tema");
    fireEvent.change(themeSelect, { target: { value: "dark" } });
    expect(shell.getAttribute("data-theme")).toBe("dark");

    fireEvent.change(themeSelect, { target: { value: "high-contrast" } });
    expect(shell.getAttribute("data-theme")).toBe("high-contrast");

    fireEvent.change(themeSelect, { target: { value: "system" } });
    await waitFor(() => {
      expect(shell.getAttribute("data-theme")).toBe("dark");
    });

    const openButtons = screen.getAllByRole("button", { name: /Abrir Repositorio/i });
    fireEvent.click(openButtons[0]!);

    await waitFor(() => {
      expect(screen.getByText("RepoDemo")).toBeTruthy();
      expect(screen.getByText(/LadybugDB: 1 nodos, 0 aristas/)).toBeTruthy();
    });
  });
});
