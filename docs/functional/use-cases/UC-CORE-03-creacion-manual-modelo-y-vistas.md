---
id: UC-CORE-003
title: "Inicializacion de Proyecto y Edicion Estructural Manual del Modelo y Vistas C4"
module: "core"
actor: "Arquitecto / Desarrollador"
status: Activo
ocl_applied: true
trigger: "Comandos initRepositoryModel, addElement, addRelation, addView, ensureChildView o removeElement en fachada de core"
---

# UC-CORE-03: Inicializacion de Proyecto y Edicion Estructural Manual del Modelo y Vistas C4

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `core`
- **Actor Principal:** `Arquitecto / Desarrollador`
- **Disparador (Trigger):** `Comandos de aplicacion en fachada de core (invocados por desktop o cli)`
- **Precondiciones:**
  - Existe una ruta de directorio canonicalizada dentro del workspace permitido por el sistema operativo.
  - Para operaciones de mutacion (`addElement`, `addRelation`, `addView`, `removeElement`), el modelo `C4Model` en memoria cumple `schemaVersion` compatible.

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Operacion de Creacion/Edicion Recibida"]) --> CheckOp{"Tipo de operacion"}
    CheckOp -- Inicializar proyecto --> CheckExists{"Existe c4atlas.yaml en carpeta?"}
    CheckExists -- Si --> RejectExists["Abortar con RepositoryAlreadyInitializedError [EX-03]"] --> End(["Fin"])
    CheckExists -- No --> BuildBase["Generar C4Model base y persistir c4atlas.yaml atomicamente"] --> EmitInit["Publicar Core.ModelSaved"] --> End
    CheckOp -- Mutar elementos, relaciones o vistas --> ValidateHierarchy{"Cumple jerarquia C4 y reglas BR-01..BR-03?"}
    ValidateHierarchy -- No --> RejectDomain["Retornar DomainValidationError [EX-01]"] --> End
    ValidateHierarchy -- Si --> ApplyMutation["Aplicar mutacion determinista / limpiar relaciones huerfanas"] --> ReturnModel(["Fin: Retornar MutationResultDTO"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `projectRoot` | String (Path) | Si (para `init`) | Ruta canonicalizada sin Path Traversal |
| `projectName` | String | Si (para `init`) | No vacio, longitud maxima 120 caracteres |
| `model` | Object (`C4Model`) | Si (para mutaciones) | Modelo actual valido segun esquema Zod |
| `mutation` | Union (`AddElement` \| `AddRelation` \| `AddView` \| `EnsureChildView` \| `RemoveElement`) | Si (para mutaciones) | Payload tipado por operacion con IDs unicos |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `model` | Object (`C4Model`) | Modelo resultante determinista tras la inicializacion o mutacion |
| `createdId` | String | Identificador unico generado o reutilizado (`elementId`, `relationId` o `viewId`) |
| `removedElementIds` | Array&lt;String&gt; | Elemento objetivo y descendientes eliminados en cascada (`removeElement`) |
| `removedRelationIds` | Array&lt;String&gt; | Lista de relaciones huerfanas eliminadas en cascada al borrar elementos |
| `removedViewIds` | Array&lt;String&gt; | Vistas hijas cuyo `scopeElementId` pertenecia a elementos eliminados |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Inicializacion Segura sin Sobrescritura Silenciosa:**
  - **Descripcion:** Al inicializar un nuevo proyecto en una carpeta, si ya existe `c4atlas.yaml`, la operacion debe abortar para evitar destruir un modelo existente; si no existe, crea `c4atlas.yaml` con una vista `context` inicial y un elemento `SoftwareSystem` raiz.
  - **Contrato Formal OCL:**
    ```ocl
    context CoreProjectService::initRepositoryModel(projectRoot: String, projectName: String)
    pre NoExistingManifest:
        not self.fileExists(projectRoot + "/c4atlas.yaml")
    post InitialContextViewCreated:
        result.model.views->exists(v | v.type = C4ViewType::context)
    ```

- **[BR-02] Jerarquia C4 Valida en Creacion Manual y Vistas Hijas:**
  - **Descripcion:** Todo `Container` creado manualmente requiere un `parentId` de tipo `SoftwareSystem` o `DeploymentNode`; todo `Component` requiere un `parentId` de tipo `Container`; y `ensureChildView(parentElementId)` crea una vista `container` para `SoftwareSystem` o `component` para `Container` solo si no existe previamente.
  - **Contrato Formal OCL:**
    ```ocl
    context CoreModelMutator::addElement(model: C4Model, element: C4Element)
    inv ValidParentByLevel:
        (element.type = C4ElementType::Container implies
            model.elements->exists(p | p.id = element.parentId and Set{'SoftwareSystem', 'DeploymentNode'}->includes(p.type))) and
        (element.type = C4ElementType::Component implies
            model.elements->exists(p | p.id = element.parentId and p.type = C4ElementType::Container))
    ```

- **[BR-03] Eliminacion en Cascada Previa Inspeccion de Descendientes y Limpieza Determinista:**
  - **Descripcion:** Antes de eliminar un elemento padre (`SoftwareSystem`, `Container` o `DeploymentNode`), el dominio expone una vista previa (`previewElementRemoval`) con la lista exacta de elementos hijos/descendientes y vistas hijas (`scopeElementId`) afectados. Al confirmar `removeElement`, elimina el elemento, sus descendientes recursivos, las vistas hijas asociadas y todas las relaciones huerfanas.
  - **Contrato Formal OCL:**
    ```ocl
    context CoreModelMutator::removeElement(model: C4Model, elementId: String)
    post CascadeDescendantsViewsAndRelationsRemoved:
        not result.model.elements->exists(e |
            e.id = elementId or self.isDescendantOf(e, elementId, model.elements)
        ) and
        result.model.views->forAll(v |
            not result.removedElementIds->includes(v.scopeElementId)
        ) and
        result.model.relations->forAll(r |
            not result.removedElementIds->includes(r.sourceId) and
            not result.removedElementIds->includes(r.targetId)
        )
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** `N/A` directamente (la reindexacion en LadybugDB ocurre al confirmar guardado via `UC-CORE-01` -> `UC-INDEX-01`).
- **Archivos Locales (`local_files`):** En `initRepositoryModel`, escritura atomica de `c4atlas.yaml` base en `projectRoot`; las mutaciones manuales mantienen el estado en memoria hasta el guardado explicito.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** En `initRepositoryModel`, publica `Core.ModelSaved(projectRoot, checksumSha256)`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `DomainValidationError`:** Si un elemento, relacion o vista incumple la jerarquia C4, referencia un padre inexistente o genera un ID invalido/duplicado, rechazar la mutacion conservando el modelo previo intacto.
- **[EX-02] `PathSecurityError`:** Si `projectRoot` intenta escapar fuera del directorio seleccionado o contiene traversal invalido, abortar antes de tocar disco.
- **[EX-03] `RepositoryAlreadyInitializedError`:** Si la carpeta destino ya contiene `c4atlas.yaml`, abortar la inicializacion sugeriendo abrir el repositorio existente.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v1.6.0` | 2026-11-29 | `REQ-DESK-CORE-003` | Definicion de caso de uso para creacion manual de proyectos, elementos, relaciones y niveles C4. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
