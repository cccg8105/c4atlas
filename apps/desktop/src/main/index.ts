import path from "node:path";
import { fileURLToPath } from "node:url";
import { app, BrowserWindow, dialog, ipcMain, nativeTheme } from "electron";
import type {
  DependencyQueryInput,
  GraphFilterInput
} from "@c4atlas/index";
import { IPC_CHANNELS, type ResolvedTheme } from "../shared/ipc.js";
import { NodeIndexClient } from "./index-client.js";
import {
  createAndIndexRepository,
  getMainWindowOptions,
  loadAndIndexRepository,
  runRepositoryExport,
  saveAndIndexRepository
} from "./repo-service.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let mainWindow: BrowserWindow | null = null;
const graphIndex = new NodeIndexClient();

function resolveOsTheme(): ResolvedTheme {
  if (nativeTheme.shouldUseHighContrastColors) {
    return "high-contrast";
  }
  return nativeTheme.shouldUseDarkColors ? "dark" : "light";
}

function createMainWindow(): void {
  const preloadPath = path.join(__dirname, "../../dist-preload/preload/index.js");
  mainWindow = new BrowserWindow(getMainWindowOptions(preloadPath));

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    const rendererIndex = path.join(__dirname, "../../dist-renderer/index.html");
    void mainWindow.loadFile(rendererIndex);
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle(IPC_CHANNELS.OPEN_REPO_DIALOG, async () => {
    const targetWindow = mainWindow ?? BrowserWindow.getFocusedWindow();
    const result = targetWindow
      ? await dialog.showOpenDialog(targetWindow, {
          title: "Abrir repositorio C4Atlas",
          properties: ["openDirectory"]
        })
      : await dialog.showOpenDialog({
          title: "Abrir repositorio C4Atlas",
          properties: ["openDirectory"]
        });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const selectedDir = result.filePaths[0];
    if (!selectedDir) {
      return null;
    }
    return loadAndIndexRepository(selectedDir, graphIndex);
  });

  ipcMain.handle(
    IPC_CHANNELS.CREATE_PROJECT_DIALOG,
    async (_event, projectName: string) => {
      const targetWindow = mainWindow ?? BrowserWindow.getFocusedWindow();
      const result = targetWindow
        ? await dialog.showOpenDialog(targetWindow, {
            title: "Seleccionar carpeta para nuevo proyecto C4Atlas",
            properties: ["openDirectory", "createDirectory"]
          })
        : await dialog.showOpenDialog({
            title: "Seleccionar carpeta para nuevo proyecto C4Atlas",
            properties: ["openDirectory", "createDirectory"]
          });

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }

      const selectedDir = result.filePaths[0];
      if (!selectedDir) {
        return null;
      }
      return createAndIndexRepository(selectedDir, projectName, graphIndex);
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.LOAD_MODEL,
    async (_event, projectRoot: string, modelFile?: string) => {
      return loadAndIndexRepository(projectRoot, graphIndex, modelFile);
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.SAVE_MODEL,
    async (_event, projectRoot: string, model: unknown, modelFile?: string) => {
      return saveAndIndexRepository(
        projectRoot,
        model as Parameters<typeof saveAndIndexRepository>[1],
        graphIndex,
        modelFile
      );
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.RUN_EXPORT,
    async (_event, request: Parameters<typeof runRepositoryExport>[0]) => {
      return runRepositoryExport(request, graphIndex);
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.TOGGLE_MCP,
    async (_event, projectRoot: string, enable: boolean) => {
      return {
        active: Boolean(enable),
        commandHint: `c4atlas mcp --dir "${projectRoot}"`
      };
    }
  );

  ipcMain.handle(
    IPC_CHANNELS.QUERY_DEPENDENCIES,
    async (_event, input: DependencyQueryInput) => {
      return graphIndex.queryDependencies(input);
    }
  );

  ipcMain.handle(IPC_CHANNELS.FILTER_ELEMENTS, async (_event, filters: GraphFilterInput) => {
    return graphIndex.filterElements(filters);
  });

  ipcMain.handle(IPC_CHANNELS.GET_SYSTEM_THEME, async () => {
    return resolveOsTheme();
  });
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerIpcHandlers();
    createMainWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
      app.quit();
    }
  });

  app.on("before-quit", () => {
    void graphIndex.close();
  });
}
