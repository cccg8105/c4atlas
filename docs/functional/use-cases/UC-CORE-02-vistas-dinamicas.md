---
id: UC-CORE-002
title: "Resolucion de Vistas Dinamicas sobre el Modelo C4"
module: "core"
actor: "Arquitecto / Desarrollador | Lector / Stakeholder"
status: Activo
ocl_applied: true
trigger: "Comando resolveDynamicView en la fachada de core"
---

# UC-CORE-02: Resolucion de Vistas Dinamicas sobre el Modelo C4

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `core`
- **Actor Principal:** `Arquitecto / Desarrollador | Lector / Stakeholder`
- **Disparador (Trigger):** `Comando resolveDynamicView(viewId)`
- **Precondiciones:**
  - El modelo C4 esta validado (`UC-CORE-01`) y contiene la vista dinamica solicitada.

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Solicitud de Vista Dinamica"]) --> FindView{"Existe vista dinamica?"}
    FindView -- No --> RejectNotFound["Retornar ViewNotFoundError [EX-01]"] --> End(["Fin"])
    FindView -- Si --> ValidateSteps{"Pasos numerados validos segun BR-01?"}
    ValidateSteps -- No --> RejectSteps["Retornar InvalidFlowStepError [EX-02]"] --> End
    ValidateSteps -- Si --> BuildSequence["Ordenar secuencia y resolver metadatos de nodos/relaciones"]
    BuildSequence --> ReturnDTO(["Fin: Retornar DynamicSequenceDTO"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `viewId` | String | Si | Identificador existente en `model.views.dynamic` |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `viewId` | String | Identificador de la vista |
| `orderedSteps` | Array&lt;FlowStepDTO&gt; | Pasos ordenados con `order`, `sourceId`, `targetId`, `description`, `protocol` |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Secuencia Continua y Entidades Existentes:**
  - **Descripcion:** Cada paso de una vista dinamica debe tener un numero de orden positivo y referenciar elementos existentes en el modelo.
  - **Contrato Formal OCL:**
    ```ocl
    context DynamicView
    inv ValidStepReferences:
        self.steps->forAll(s | s.order > 0 and s.sourceId <> s.targetId)
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** `N/A`.
- **Archivos Locales (`local_files`):** `N/A`.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** `N/A`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `ViewNotFoundError`:** Si `viewId` no existe en el modelo.
- **[EX-02] `InvalidFlowStepError`:** Si algun paso referencia elementos inexistentes.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial migrada desde CU-06. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
