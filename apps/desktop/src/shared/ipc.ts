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
  LOAD_MODEL: "c4atlas:model:load",
  SAVE_MODEL: "c4atlas:model:save",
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

export interface C4AtlasDesktopApi {
  openRepository: () => Promise<LoadedRepositoryDTO | null>;
  loadModel: (projectRoot: string, modelFile?: string) => Promise<LoadedRepositoryDTO>;
  saveModel: (
    projectRoot: string,
    model: C4Model,
    modelFile?: string
  ) => Promise<LoadedRepositoryDTO>;
  queryDependencies: (input: DependencyQueryInput) => Promise<GraphQueryResultDTO>;
  filterElements: (filters: GraphFilterInput) => Promise<GraphQueryResultDTO>;
  getSystemTheme: () => Promise<ResolvedTheme>;
}
