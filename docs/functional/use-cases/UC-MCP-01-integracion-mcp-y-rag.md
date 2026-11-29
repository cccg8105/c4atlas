---
id: UC-MCP-001
title: "Exposicion Segura a Agentes de IA (MCP Solo Lectura, RAG y Redaccion)"
module: "mcp"
actor: "Agente de IA | Arquitecto / Desarrollador | Pipeline CI/CD"
status: Activo
ocl_applied: true
trigger: "Peticion de herramienta MCP o comando de exportacion RAG"
---

# UC-MCP-01: Exposicion Segura a Agentes de IA (MCP Solo Lectura, RAG y Redaccion)

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `mcp`
- **Actor Principal:** `Agente de IA | Arquitecto / Desarrollador | Pipeline CI/CD`
- **Disparador (Trigger):** `Invocacion de herramienta MCP (stdio/HTTP local) o exportacion llm-md / llm-json`
- **Precondiciones:**
  - El indice de LadybugDB esta sincronizado (`UC-INDEX-01`) y las politicas de sensibilidad estan cargadas.

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Consulta MCP o Exportacion RAG"]) --> CheckReadOnly{"Herramienta de solo lectura permitida?"}
    CheckReadOnly -- No --> RejectWrite["Rechazar mutacion [EX-01]"] --> End(["Fin"])
    CheckReadOnly -- Si --> QueryIndex["Consultar LadybugDB via UC-INDEX-02 o leer modelo"]
    QueryIndex --> ApplyRedaction["Aplicar politica de privacidad: omitir/enmascarar restricted"]
    ApplyRedaction --> SanitizeOutput["Formatear datos estructurados evitando prompt injection"]
    SanitizeOutput --> ReturnDTO(["Fin: Retornar Respuesta MCP / Archivo RAG"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `toolOrFormat` | String | Si | Herramienta MCP (`get_system_overview`, `list_containers`, `get_dependencies`, `search_elements`) o formato (`llm-md`, `llm-json`) |
| `privacyPolicy` | Object | Si | Niveles permitidos (por defecto excluye `restricted`) |
| `queryArgs` | Object | No | Parametros validados por esquema de la herramienta |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `payload` | Object \| String | Respuesta JSON MCP o documento Markdown/JSON compacto |
| `redactedCount` | Integer | Cantidad de elementos o campos omitidos por privacidad |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Modo Estricto de Solo Lectura en MCP:**
  - **Descripcion:** Ninguna herramienta expuesta por el servidor MCP puede crear, modificar o eliminar archivos o nodos del modelo.
  - **Contrato Formal OCL:**
    ```ocl
    context McpServerCapability
    inv ReadOnlyToolsOnly:
        self.tools->forAll(t | t.mutatesState = false)
    ```

- **[BR-02] Redaccion Previa Obligatoria:**
  - **Descripcion:** Ningun elemento o atributo marcado como `restricted` puede incluirse en la salida hacia IA cuando la politica lo excluye.
  - **Contrato Formal OCL:**
    ```ocl
    context AiExportPayload
    inv NoRestrictedLeak:
        self.policy.excludeRestricted implies
            self.elements->forAll(e | e.sensitivity <> 'restricted')
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** Lectura pura sobre LadybugDB (`UC-INDEX-02`).
- **Archivos Locales (`local_files`):** Escritura opcional solo en exportacion estatica `llm-md` / `llm-json`.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** `N/A`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `UnauthorizedMutationError`:** Si se intenta invocar una accion de escritura sobre el servidor MCP.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial migrada desde CU-11, CU-12 y CU-13. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
