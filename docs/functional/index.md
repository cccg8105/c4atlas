# Indice de Documentacion Funcional — c4atlas

> **Instruccion para el Agente de IA:**
> Este catalogo centraliza los **Flujos de Interaccion (`UF-*`)** y los **Casos de Uso de Dominio (`UC-*`)** del monolito modular nativo.
> - Antes de planificar cambios funcionales o tecnicos, identifica aqui los artefactos afectados.
> - **No leas todos los archivos simultaneamente**; carga unicamente el `UF-*` o `UC-*` vinculado al requerimiento `REQ-DESK-*` en curso.
> - Respeta la frontera estricta unidireccional (`UF-*` delega en `UC-*` mediante `invokes_use_case`; `UC-*` nunca conoce ventanas ni UI) definida en [`functional-boundary-guidelines.md`](../../.spec/templates/functional-boundary-guidelines.md).
> - Plantillas canonicas: [`_template_user_flow.md`](../../.spec/templates/_template_user_flow.md), [`_template_use_case.md`](../../.spec/templates/_template_use_case.md), [`ui-contracts-guidelines.md`](../../.spec/templates/ui-contracts-guidelines.md) y [`ocl-guidelines.md`](../../.spec/templates/ocl-guidelines.md).

---

## Catalogo de Flujos de Interaccion (`UF-*`)

<!-- SYNC:USER_FLOWS_CATALOG:START -->
| ID Flujo | Titulo | Ventana | Modulo | FSM | Estado | Documento |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UF-DESKTOP-001` | Edicion Hibrida Visual y Codigo del Modelo C4 | `MainWindow` | `desktop` | Si | Activo | [UF-DESKTOP-01-edicion-hibrida.md](./user-flows/UF-DESKTOP-01-edicion-hibrida.md) |
| `UF-DESKTOP-002` | Exploracion Interactiva, Filtros y Flujos Dinamicos C4 | `MainWindow` | `desktop` | Si | Activo | [UF-DESKTOP-02-exploracion-interactiva.md](./user-flows/UF-DESKTOP-02-exploracion-interactiva.md) |
| `UF-DESKTOP-003` | Exportacion, Configuracion de Privacidad y Control MCP desde UI | `ExportAndPrivacyDialog` | `desktop` | Si | Activo | [UF-DESKTOP-03-exportacion-y-privacidad-ui.md](./user-flows/UF-DESKTOP-03-exportacion-y-privacidad-ui.md) |
| `UF-DESKTOP-004` | Creacion Manual de Diagramas, Elementos y Niveles C4 | `MainWindow` | `desktop` | Si | Activo | [UF-DESKTOP-04-creacion-manual-diagramas.md](./user-flows/UF-DESKTOP-04-creacion-manual-diagramas.md) |
<!-- SYNC:USER_FLOWS_CATALOG:END -->

---

## Catalogo de Casos de Uso de Dominio (`UC-*`)

<!-- SYNC:USE_CASES_CATALOG:START -->
| ID Caso de Uso | Titulo | Modulo | Actor | OCL | Estado | Documento |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `UC-CORE-001` | Gestion, Serializacion Determinista y Validacion del Modelo C4 | `core` | `Arquitecto / Desarrollador | Pipeline CI/CD` | Si | Activo | [UC-CORE-01-modelo-c4-y-validacion.md](./use-cases/UC-CORE-01-modelo-c4-y-validacion.md) |
| `UC-CORE-002` | Resolucion de Vistas Dinamicas sobre el Modelo C4 | `core` | `Arquitecto / Desarrollador | Lector / Stakeholder` | Si | Activo | [UC-CORE-02-vistas-dinamicas.md](./use-cases/UC-CORE-02-vistas-dinamicas.md) |
| `UC-CORE-003` | Inicializacion de Proyecto y Edicion Estructural Manual del Modelo y Vistas C4 | `core` | `Arquitecto / Desarrollador` | Si | Activo | [UC-CORE-03-creacion-manual-modelo-y-vistas.md](./use-cases/UC-CORE-03-creacion-manual-modelo-y-vistas.md) |
| `UC-EXPORT-001` | Motor de Exportacion Headless (SVG, PNG, Mermaid, HTML y CLI) | `export` | `Arquitecto / Desarrollador | Pipeline CI/CD` | Si | Activo | [UC-EXPORT-01-motor-exportacion.md](./use-cases/UC-EXPORT-01-motor-exportacion.md) |
| `UC-INDEX-001` | Sincronizacion e Indexacion en LadybugDB | `index` | `Worker en Segundo Plano | Modulo Invocador` | Si | Activo | [UC-INDEX-01-indexacion-ladybugdb.md](./use-cases/UC-INDEX-01-indexacion-ladybugdb.md) |
| `UC-INDEX-002` | Consultas de Grafo, Filtrado y Analisis de Impacto en Cypher | `index` | `Arquitecto / Desarrollador | Lector / Stakeholder | Modulo Invocador` | Si | Activo | [UC-INDEX-02-consultas-grafo-e-impacto.md](./use-cases/UC-INDEX-02-consultas-grafo-e-impacto.md) |
| `UC-MCP-001` | Exposicion Segura a Agentes de IA (MCP Solo Lectura, RAG y Redaccion) | `mcp` | `Agente de IA | Arquitecto / Desarrollador | Pipeline CI/CD` | Si | Activo | [UC-MCP-01-integracion-mcp-y-rag.md](./use-cases/UC-MCP-01-integracion-mcp-y-rag.md) |
<!-- SYNC:USE_CASES_CATALOG:END -->

---

## Modulos Legados Detectados (Modo Progresivo — Pendientes de Levantamiento As-Is)

<!-- SYNC:PENDING_MODULES:START -->
| Modulo Legado | Estado | Accion Recomendada (Just-In-Time) |
| :--- | :--- | :--- |
| `cli` | Pendiente As-Is | Ejecutar `/desk-bootstrap` o documentar `UF-CLI-001` / `UC-CLI-001` al tocar el modulo |
<!-- SYNC:PENDING_MODULES:END -->

---

## Convenciones Funcionales del Monolito Modular

1. **Flujos de Interaccion (`UF-*`):** Residen en `docs/functional/user-flows/UF-[MODULO]-[NUMERO]-[slug].md` con YAML Frontmatter valido (`id`, `title`, `module`, `actor`, `window_target`, `entry_trigger`, `status`, `invokes_use_case`, `window_geometry`), diagrama Mermaid, matriz de estados UI, invariantes `ocl-ui` y accesibilidad nativa.
2. **Casos de Uso (`UC-*`):** Residen en `docs/functional/use-cases/UC-[MODULO]-[NUMERO]-[slug].md` con YAML Frontmatter valido (`id`, `title`, `module`, `actor`, `status`, `ocl_applied`, `trigger`), diagrama Mermaid de negocio, tablas de Inputs/Outputs, reglas `[BR-XX]` con OCL cuando aplica y efectos secundarios locales (`local_database`, `local_files`, `os_keyring`, `internal_domain_events`).
3. **Sincronizacion:** Ejecuta `desktop-spec sync` (o `dspec sync`) para mantener actualizados los bloques `SYNC` de este catalogo.
