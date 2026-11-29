---
id: UC-INDEX-001
title: "Sincronizacion e Indexacion en LadybugDB"
module: "index"
actor: "Worker en Segundo Plano | Modulo Invocador"
status: Activo
ocl_applied: true
trigger: "Evento Core.ModelSaved o comando rebuildIndex"
---

# UC-INDEX-01: Sincronizacion e Indexacion en LadybugDB

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `index`
- **Actor Principal:** `Worker en Segundo Plano | Modulo Invocador`
- **Disparador (Trigger):** `Evento interno Core.ModelSaved o apertura inicial de repositorio`
- **Precondiciones:**
  - Los archivos `JSON`/`YAML` en disco han superado la validacion estructural de `UC-CORE-01`.

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Evento ModelSaved o Apertura"]) --> CheckHash{"Checksum igual al indice actual?"}
    CheckHash -- Si --> Skip["Omitir reindexacion"] --> End(["Fin"])
    CheckHash -- No --> OpenLbug["Abrir instancia embebida LadybugDB (memoria o .c4atlas/index)"]
    OpenLbug --> RebuildGraph["Ejecutar transaccion idempotente de nodos, aristas e indices"]
    RebuildGraph --> UpdateChecksum["Actualizar metadata de checksum"]
    UpdateChecksum --> EmitEvent["Publicar evento Index.GraphSynchronized"]
    EmitEvent --> End
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `projectRoot` | String (Path) | Si | Ruta canonicalizada del proyecto |
| `checksumSha256` | String | Si | Hash del estado actual de los archivos `JSON`/`YAML` |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `nodesIndexed` | Integer | Cantidad de elementos C4 indexados |
| `edgesIndexed` | Integer | Cantidad de relaciones indexadas |
| `durationMs` | Integer | Tiempo total de sincronizacion |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Reconstruccion Determinista e Idempotente:**
  - **Descripcion:** El indice de LadybugDB es un artefacto derivado y debe poder reconstruirse desde cero en cualquier momento a partir de los `JSON`/`YAML` sin perdida de informacion.
  - **Contrato Formal OCL:**
    ```ocl
    context GraphIndexService::sync(model: C4Model)
    post ExactNodeCount:
        self.indexedNodeCount = model.elements->size()
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** Actualizacion de tablas de nodos/aristas e indices full-text/vectoriales en **LadybugDB** (en memoria o en carpeta local ignorada por Git).
- **Archivos Locales (`local_files`):** Solo en ruta local excluida en `.gitignore` (`N/A` en archivos versionados).
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** Publica `Index.GraphSynchronized(projectRoot, nodesIndexed, edgesIndexed)`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `IndexCorruptionRecovery`:** Si el archivo de indice local en LadybugDB esta corrupto o bloqueado, eliminarlo y reconstruirlo limpiamente desde los `JSON`/`YAML`.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial para arquitectura hibrida Git + LadybugDB. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
