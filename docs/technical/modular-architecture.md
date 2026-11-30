---
artifact_type: modular-architecture
architecture_style: modular-monolith-clean
---

# Arquitectura Modular, Fronteras y Concurrencia — c4atlas

## 1. Diagrama de Modulos y Dependencias (Mermaid)

```mermaid
flowchart TB
    DESKTOP["MOD-DESKTOP-001 (@c4atlas/desktop)\nElectron Main/Preload + React"] --> CORE["MOD-CORE-001 (@c4atlas/core)\nEsquema Zod, Validador, YAML/JSON"]
    DESKTOP --> INDEX["MOD-INDEX-001 (@c4atlas/index)\nLadybugDB + Cypher"]
    CLI["MOD-CLI-001 (@c4atlas/cli)\nvalidate, export, mcp"] --> CORE
    CLI --> INDEX
    CLI --> EXPORT["MOD-EXPORT-001 (@c4atlas/export)\nSVG (ELK.js), PNG (resvg), Mermaid"]
    CLI --> MCP["MOD-MCP-001 (@c4atlas/mcp)\nRedaccion, RAG, Servidor MCP stdio"]
    INDEX --> CORE
    EXPORT --> CORE
    MCP --> CORE
    MCP --> INDEX
```

### Invariantes de Dominio Formales (OCL)
_Las invariantes `inv` de entidades y agregados complejos se documentan aquí siguiendo [`.spec/templates/ocl-guidelines.md`](../../.spec/templates/ocl-guidelines.md) y en sus respectivos casos de uso `UC-*`._

---

## 2. Diagrama de Secuencia: UI Thread, Event Bus y Background Workers (Mermaid)

```mermaid
sequenceDiagram
    autonumber
    actor Usuario
    participant UI as Renderer (React / TypeScript)
    participant IPC as Electron Main (IPC Bridge)
    participant Core as MOD-CORE (@c4atlas/core)
    participant Index as MOD-INDEX (LadybugDB)
    participant Bus as coreEventBus

    Usuario->>UI: Accion de usuario (abrir repo o consulta)
    UI->>IPC: Invoca canal c4atlas:* via contextBridge
    IPC->>Core: loadC4Model / saveC4Model (canonicalizado)
    Core-->>Bus: emit("Core.ModelSaved")
    Core-->>IPC: C4Model + checksumSha256
    IPC->>Index: syncModel / queryDependencies (Cypher)
    Index-->>IPC: GraphQueryResultDTO
    IPC-->>UI: DTO tipado (sin bloquear hilo UI)
```

---

## 3. Catalogo de Modulos de Dominio (`MOD-*`)

| ID | Modulo | Responsabilidad | Fachada Publica | Alcance de Persistencia | Dependencias Permitidas | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `MOD-CORE-001` | `core` | Esquema Zod C4, validacion `[BR-01]`/`[BR-02]`, vistas dinamicas y persistencia determinista `YAML`/`JSON`. | `@c4atlas/core` (`packages/core/src/index.ts`) | Archivos `c4atlas.yaml` / `c4atlas.json` en Git (escritura atomica) | `none` | `Activo` |
| `MOD-INDEX-001` | `index` | Indexacion idempotente en LadybugDB y consultas Cypher parametrizadas de impacto y filtrado. | `@c4atlas/index` (`packages/index/src/index.ts`) | Indice derivado LadybugDB (`:memory:` o `.c4atlas/index.lbug`) | `MOD-CORE-001` | `Activo` |
| `MOD-EXPORT-001` | `export` | Exportacion headless a `SVG` (`elkjs`), `PNG` (`@resvg/resvg-js`) y `Mermaid C4`. | `@c4atlas/export` (`packages/export/src/index.ts`) | Artefactos generados en `outputDir` validado | `MOD-CORE-001` | `Activo` |
| `MOD-MCP-001` | `mcp` | Politicas de privacidad/redaccion (`restricted`), exportacion RAG (`llm-md`/`llm-json`) y servidor MCP `stdio`. | `@c4atlas/mcp` (`packages/mcp/src/index.ts`) | Lectura sobre LadybugDB en memoria; escritura opcional de archivos RAG | `MOD-CORE-001`, `MOD-INDEX-001` | `Activo` |
| `MOD-CLI-001` | `cli` | Binario headless `c4atlas` (`validate`, `export`, `mcp`) para terminal y CI/CD. | `@c4atlas/cli` (`apps/cli/src/index.ts`) | Delegado a fachadas de `core`, `index`, `export`, `mcp` | `MOD-CORE-001`, `MOD-INDEX-001`, `MOD-EXPORT-001`, `MOD-MCP-001` | `Activo` |
| `MOD-DESKTOP-001` | `desktop` | Shell Electron (`WIN-MAIN-001`), puente IPC `contextBridge`, temas por tokens y visor React. | `@c4atlas/desktop` (`apps/desktop/src/shared/ipc.ts`) | Delegado al proceso `main` sobre `core`, `index`, `export` y `mcp` | `MOD-CORE-001`, `MOD-INDEX-001`, `MOD-EXPORT-001`, `MOD-MCP-001` | `Activo` |

---

## 4. Reglas de Dependencia, Event Bus y Concurrencia

### A. Reglas de Frontera Arquitectonica (`dependency_rules`)
- **`acyclic_modules: true`:** El grafo de dependencias entre módulos `MOD-*` es estrictamente acíclico.
- **`forbid_cross_module_internals: true`:** Un módulo solo puede invocar la fachada pública o escuchar eventos publicados de otro módulo; prohibido importar entidades internas, repositorios o helpers privados ajenos.
- **`forbid_ui_direct_persistence: true`:** La capa UI (`src/renderer`) nunca importa clientes de `SQLite (better-sqlite3 WAL)`, SQL ni acceso directo a archivos de dominio; toda mutación o lectura pasa por una fachada pública y un `UC-*`.
- **Verificacion Automatizada (`architecture_test_tool`):** Configurar pruebas de arquitectura nativas (`NetArchTest`, `import-linter`, `ArchUnit` o tests de módulo en `Vitest / Jest`) ejecutadas en CI y `pre-commit`.

### B. Event Bus en Memoria (`internal_event_bus`)
- **Mecanismo:** Bus de eventos tipados en memoria intra-proceso (`InMemoryEventBus`).
- **Garantia de Entrega:** Entrega síncrona o asíncrona despachada en el mismo proceso con manejo aislado de excepciones por suscriptor para no corromper la transacción del publicador.
- **Despacho Asincrono (`async_dispatch: true`):** Los manejadores que realicen E/S local corren en workers dedicados sin bloquear el hilo de interfaz.

### C. Modelo de Concurrencia (`concurrency_model`)
- **Politica del Hilo UI (`ui_thread_policy`):** El hilo principal de `Chromium (React / TypeScript)` queda reservado exclusivamente para renderizado, eventos de entrada y actualización de estado observable; cero I/O bloqueante.
- **Mecanismo de Workers (`background_worker_mechanism`):** Tareas asíncronas nativas del ecosistema (`Task.Run` / `async-await`, `QThreadPool` / `asyncio`, corrutinas `Dispatchers.IO`, o `tokio` / threads dedicados) con retorno seguro al dispatcher UI.
- **Soporte de Cancelacion (`cancellation_support: true`):** Toda operación de larga duración recibe un token o señal de cancelación vinculada al ciclo de vida de la ventana o comando del usuario.

---

## Historial de Revisiones (Últimos Cambios)

| Versión | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v1.4.0` | 2026-11-29 | `REQ-DESK-DESKTOP-005` | Ampliadas dependencias permitidas de `MOD-DESKTOP-001` hacia `MOD-EXPORT-001` y `MOD-MCP-001` via IPC. |
| `v1.3.0` | 2026-11-29 | `REQ-DESK-DESKTOP-001` | Sincronizacion del catalogo real de los 6 modulos activos (`MOD-CORE-001` a `MOD-DESKTOP-001`), fachadas y diagramas con LadybugDB. |
| `v1.0.0` | 2026-11-28 | `INIT` | Estructura base del monolito modular, reglas acíclicas, Event Bus y concurrencia. |

> *Nota: Esta tabla mantiene una ventana deslizante de los últimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../backlog/changelog.md).*
