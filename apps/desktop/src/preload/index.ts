import { contextBridge, ipcRenderer } from "electron";
import type { C4AtlasDesktopApi, IPC_CHANNELS } from "../shared/ipc.js";

const CHANNELS: typeof IPC_CHANNELS = {
  OPEN_REPO_DIALOG: "c4atlas:dialog:openRepo",
  CREATE_PROJECT_DIALOG: "c4atlas:dialog:createProject",
  LOAD_MODEL: "c4atlas:model:load",
  SAVE_MODEL: "c4atlas:model:save",
  RUN_EXPORT: "c4atlas:export:run",
  TOGGLE_MCP: "c4atlas:mcp:toggle",
  QUERY_DEPENDENCIES: "c4atlas:index:queryDependencies",
  FILTER_ELEMENTS: "c4atlas:index:filterElements",
  GET_SYSTEM_THEME: "c4atlas:theme:getSystem"
};

const api: C4AtlasDesktopApi = {
  openRepository: () => ipcRenderer.invoke(CHANNELS.OPEN_REPO_DIALOG),
  createProject: (projectName) =>
    ipcRenderer.invoke(CHANNELS.CREATE_PROJECT_DIALOG, projectName),
  loadModel: (projectRoot, modelFile) =>
    ipcRenderer.invoke(CHANNELS.LOAD_MODEL, projectRoot, modelFile),
  saveModel: (projectRoot, model, modelFile) =>
    ipcRenderer.invoke(CHANNELS.SAVE_MODEL, projectRoot, model, modelFile),
  runExport: (request) => ipcRenderer.invoke(CHANNELS.RUN_EXPORT, request),
  toggleMcp: (projectRoot, enable) =>
    ipcRenderer.invoke(CHANNELS.TOGGLE_MCP, projectRoot, enable),
  queryDependencies: (input) =>
    ipcRenderer.invoke(CHANNELS.QUERY_DEPENDENCIES, input),
  filterElements: (filters) =>
    ipcRenderer.invoke(CHANNELS.FILTER_ELEMENTS, filters),
  getSystemTheme: () => ipcRenderer.invoke(CHANNELS.GET_SYSTEM_THEME)
};

contextBridge.exposeInMainWorld("c4atlasApi", api);
