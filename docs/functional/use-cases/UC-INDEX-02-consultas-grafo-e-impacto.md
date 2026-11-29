---
id: UC-INDEX-002
title: "Consultas de Grafo, Filtrado y Analisis de Impacto en Cypher"
module: "index"
actor: "Arquitecto / Desarrollador | Lector / Stakeholder | Modulo Invocador"
status: Activo
ocl_applied: true
trigger: "Comando queryDependencies o filterModel en la fachada de index"
---

# UC-INDEX-02: Consultas de Grafo, Filtrado y Analisis de Impacto en Cypher

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `index`
- **Actor Principal:** `Arquitecto / Desarrollador | Lector / Stakeholder | Modulo Invocador`
- **Disparador (Trigger):** `Consulta desde UI (UF-DESKTOP-02) o desde servidor MCP (UC-MCP-01)`
- **Precondiciones:**
  - El indice de LadybugDB esta sincronizado con el modelo actual (`UC-INDEX-01`).

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Consulta de Grafo o Impacto"]) --> ValidateParams{"Parametros e IDs validos?"}
    ValidateParams -- No --> Reject["Retornar ElementNotFoundError [EX-01]"] --> End(["Fin"])
    ValidateParams -- Si --> RunCypher["Ejecutar consulta Cypher parametrizada en LadybugDB"]
    RunCypher --> BuildResult["Construir subgrafo de nodos y relaciones"]
    BuildResult --> ReturnDTO(["Fin: Retornar GraphQueryResultDTO"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `targetElementId` | String | No | Obligatorio en analisis de impacto; identificador existente |
| `direction` | Enum (`inbound` \| `outbound` \| `both`) | No | Direccion del recorrido en el grafo |
| `maxDepth` | Integer | No | Entero entre 1 y 10 para evitar ciclos infinitos |
| `filters` | Object | No | Filtros por `tags`, `technology`, `ownerTeam` o `level` |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `matchingElementIds` | Array&lt;String&gt; | Lista de nodos coincidentes o afectados |
| `relationIds` | Array&lt;String&gt; | Aristas que conectan el subgrafo |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Consultas Parametrizadas de Solo Lectura:**
  - **Descripcion:** Toda consulta Cypher ejecutada por `UC-INDEX-02` debe usar parametros enlazados (sin concatenacion de strings) y estar acotada en profundidad.
  - **Contrato Formal OCL:**
    ```ocl
    context GraphQueryInput
    inv BoundedTraversal:
        self.maxDepth >= 1 and self.maxDepth <= 10
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** Lectura pura en LadybugDB.
- **Archivos Locales (`local_files`):** `N/A`.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** `N/A`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `ElementNotFoundError`:** Si `targetElementId` no existe en el grafo indexado.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial migrada desde CU-05 y CU-07. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
