import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type C4AtlasDesktopApi } from "../shared/ipc.js";

const api: C4AtlasDesktopApi = {
  openRepository: () => ipcRenderer.invoke(IPC_CHANNELS.OPEN_REPO_DIALOG),
  createProject: (projectName) =>
    ipcRenderer.invoke(IPC_CHANNELS.CREATE_PROJECT_DIALOG, projectName),
  loadModel: (projectRoot, modelFile) =>
    ipcRenderer.invoke(IPC_CHANNELS.LOAD_MODEL, projectRoot, modelFile),
  saveModel: (projectRoot, model, modelFile) =>
    ipcRenderer.invoke(IPC_CHANNELS.SAVE_MODEL, projectRoot, model, modelFile),
  runExport: (request) => ipcRenderer.invoke(IPC_CHANNELS.RUN_EXPORT, request),
  toggleMcp: (projectRoot, enable) =>
    ipcRenderer.invoke(IPC_CHANNELS.TOGGLE_MCP, projectRoot, enable),
  queryDependencies: (input) =>
    ipcRenderer.invoke(IPC_CHANNELS.QUERY_DEPENDENCIES, input),
  filterElements: (filters) =>
    ipcRenderer.invoke(IPC_CHANNELS.FILTER_ELEMENTS, filters),
  getSystemTheme: () => ipcRenderer.invoke(IPC_CHANNELS.GET_SYSTEM_THEME)
};

contextBridge.exposeInMainWorld("c4atlasApi", api);
