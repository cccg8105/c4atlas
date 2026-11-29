import { z } from "zod";

export const DEFAULT_MODEL_FILENAME = "c4atlas.yaml";

/**
 * Niveles de sensibilidad permitidos para politicas de privacidad hacia IA ([BR-02]).
 */
export const SensitivityLevelSchema = z.enum(["public", "internal", "restricted"]);
export type SensitivityLevel = z.infer<typeof SensitivityLevelSchema>;

/**
 * Tipos de elementos C4 soportados por C4Atlas (Niveles 1-3 y Despliegue).
 */
export const C4ElementTypeSchema = z.enum([
  "Person",
  "SoftwareSystem",
  "Container",
  "Component",
  "DeploymentNode"
]);
export type C4ElementType = z.infer<typeof C4ElementTypeSchema>;

const IdentifierSchema = z
  .string()
  .trim()
  .min(1, "El identificador no puede estar vacio")
  .regex(/^[a-zA-Z0-9._-]+$/, "El identificador solo puede contener letras, numeros, '.', '_' o '-'");

/**
 * Elemento individual dentro del modelo C4.
 */
export const C4ElementSchema = z.object({
  id: IdentifierSchema,
  type: C4ElementTypeSchema,
  name: z.string().trim().min(1, "El nombre es obligatorio").max(120),
  description: z.string().max(1000).optional(),
  technology: z.string().max(120).optional(),
  parentId: IdentifierSchema.optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  ownerTeam: z.string().trim().max(120).optional(),
  repository: z.string().trim().max(300).optional(),
  external: z.boolean().default(false),
  sensitivity: SensitivityLevelSchema.default("internal")
});
export type C4Element = z.infer<typeof C4ElementSchema>;

/**
 * Relacion dirigida entre dos elementos C4.
 */
export const C4RelationSchema = z.object({
  id: IdentifierSchema,
  sourceId: IdentifierSchema,
  targetId: IdentifierSchema,
  description: z.string().trim().min(1, "La descripcion de la relacion es obligatoria").max(240),
  protocol: z.string().trim().max(64).optional(),
  technology: z.string().trim().max(120).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  sensitivity: SensitivityLevelSchema.default("internal")
});
export type C4Relation = z.infer<typeof C4RelationSchema>;

/**
 * Paso numerado dentro de una vista dinamica.
 */
export const DynamicStepSchema = z.object({
  order: z.number().int().positive("El orden del paso debe ser un entero positivo"),
  sourceId: IdentifierSchema,
  targetId: IdentifierSchema,
  description: z.string().trim().min(1).max(240),
  protocol: z.string().trim().max(64).optional()
});
export type DynamicStep = z.infer<typeof DynamicStepSchema>;

export const C4ViewTypeSchema = z.enum([
  "context",
  "container",
  "component",
  "dynamic",
  "deployment"
]);
export type C4ViewType = z.infer<typeof C4ViewTypeSchema>;

/**
 * Definicion de una vista sobre el modelo unico C4.
 */
export const C4ViewSchema = z.object({
  id: IdentifierSchema,
  title: z.string().trim().min(1).max(160),
  type: C4ViewTypeSchema,
  scopeElementId: IdentifierSchema.optional(),
  includeTags: z.array(z.string().trim().min(1)).default([]),
  excludeTags: z.array(z.string().trim().min(1)).default([]),
  steps: z.array(DynamicStepSchema).default([])
});
export type C4View = z.infer<typeof C4ViewSchema>;

/**
 * Raiz del modelo C4 almacenado en YAML o JSON dentro del repositorio Git.
 */
export const C4ModelSchema = z.object({
  schemaVersion: z.string().trim().default("1.0.0"),
  projectName: z.string().trim().min(1, "El nombre del proyecto es obligatorio").max(120),
  elements: z.array(C4ElementSchema).default([]),
  relations: z.array(C4RelationSchema).default([]),
  views: z.array(C4ViewSchema).default([])
});
export type C4Model = z.infer<typeof C4ModelSchema>;

/**
 * Parsea y valida la estructura sintactica de un objeto contra el esquema C4ModelSchema.
 */
export function parseC4ModelSchema(raw: unknown): C4Model {
  return C4ModelSchema.parse(raw);
}
