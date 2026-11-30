import type { C4Model } from "@c4atlas/core";
import type {
  DependencyQueryInput,
  GraphFilterInput,
  GraphQueryResultDTO
} from "@c4atlas/index";

export type ThemeMode = "light" | "dark" | "system" | "high-contrast";
export type ResolvedTheme = "light" | "dark" | "high-contrast";
export type DensityMode = "compact" | "standard" | "comfortable";

export const IPC_CHANNELS = {
  OPEN_REPO_DIALOG: "c4atlas:dialog:openRepo",
  CREATE_PROJECT_DIALOG: "c4atlas:dialog:createProject",
  LOAD_MODEL: "c4atlas:model:load",
  SAVE_MODEL: "c4atlas:model:save",
  RUN_EXPORT: "c4atlas:export:run",
  TOGGLE_MCP: "c4atlas:mcp:toggle",
  QUERY_DEPENDENCIES: "c4atlas:index:queryDependencies",
  FILTER_ELEMENTS: "c4atlas:index:filterElements",
  GET_SYSTEM_THEME: "c4atlas:theme:getSystem"
} as const;

export interface LoadedRepositoryDTO {
  projectRoot: string;
  filePath: string;
  model: C4Model;
  nodesIndexed: number;
  edgesIndexed: number;
}

export type DesktopExportFormat = "svg" | "png" | "mermaid" | "llm-md" | "llm-json";

export interface ExportRequestDTO {
  projectRoot: string;
  model: C4Model;
  outputDir: string;
  formats: DesktopExportFormat[];
  excludeRestricted: boolean;
}

export interface ExportResponseDTO {
  generatedPaths: string[];
  redactedCount: number;
}

export interface McpStatusDTO {
  active: boolean;
  commandHint: string;
}

export interface C4AtlasDesktopApi {
  openRepository: () => Promise<LoadedRepositoryDTO | null>;
  createProject?: (projectName: string) => Promise<LoadedRepositoryDTO | null>;
  loadModel: (projectRoot: string, modelFile?: string) => Promise<LoadedRepositoryDTO>;
  saveModel: (
    projectRoot: string,
    model: C4Model,
    modelFile?: string
  ) => Promise<LoadedRepositoryDTO>;
  runExport: (request: ExportRequestDTO) => Promise<ExportResponseDTO>;
  toggleMcp: (projectRoot: string, enable: boolean) => Promise<McpStatusDTO>;
  queryDependencies: (input: DependencyQueryInput) => Promise<GraphQueryResultDTO>;
  filterElements: (filters: GraphFilterInput) => Promise<GraphQueryResultDTO>;
  getSystemTheme: () => Promise<ResolvedTheme>;
}
