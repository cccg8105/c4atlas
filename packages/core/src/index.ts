/**
 * Fachada publica del modulo MOD-CORE (@c4atlas/core).
 * Ningun otro modulo debe importar archivos internos de packages/core/src directamente.
 */
export {
  DEFAULT_MODEL_FILENAME,
  SensitivityLevelSchema,
  C4ElementTypeSchema,
  C4ElementSchema,
  C4RelationSchema,
  DynamicStepSchema,
  C4ViewTypeSchema,
  C4ViewSchema,
  C4ModelSchema,
  parseC4ModelSchema
} from "./schema.js";

export type {
  SensitivityLevel,
  C4ElementType,
  C4Element,
  C4Relation,
  DynamicStep,
  C4ViewType,
  C4View,
  C4Model
} from "./schema.js";

export {
  DomainValidationError,
  validateC4Model,
  assertValidC4Model
} from "./validator.js";

export type { ValidationIssue } from "./validator.js";

export {
  ViewNotFoundError,
  InvalidFlowStepError,
  resolveDynamicView
} from "./dynamic-views.js";

export type { FlowStepDTO, DynamicSequenceDTO } from "./dynamic-views.js";

export {
  PathSecurityError,
  coreEventBus,
  resolveSafePath,
  serializeC4Model,
  computeModelChecksum,
  loadC4Model,
  saveC4Model
} from "./persistence.js";

export type {
  ModelFileFormat,
  ModelSavedEvent,
  LoadedModelResult,
  SaveModelResult
} from "./persistence.js";

export {
  RepositoryAlreadyInitializedError,
  initRepositoryModel,
  addElement,
  addRelation,
  addView,
  ensureChildView,
  previewElementRemoval,
  removeElement
} from "./manual-model.js";

export type {
  InitRepositoryModelOptions,
  InitRepositoryModelResult,
  AddElementInput,
  AddRelationInput,
  AddViewInput,
  ModelMutationResult,
  EnsureChildViewResult,
  ElementRemovalPreview,
  RemoveElementResult
} from "./manual-model.js";
