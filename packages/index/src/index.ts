/**
 * Fachada publica del modulo MOD-INDEX (@c4atlas/index).
 */
export { C4GraphIndex, syncProjectIndex } from "./ladybug-sync.js";
export type { SyncIndexResult } from "./ladybug-sync.js";

export {
  ElementNotFoundError,
  InvalidQueryBoundsError,
  queryDependencies,
  filterElements
} from "./cypher-queries.js";

export type {
  DependencyDirection,
  DependencyQueryInput,
  GraphFilterInput,
  GraphQueryResultDTO
} from "./cypher-queries.js";
