---
artifact_type: windowing-and-os-contracts
window_topology: single-window
---

# Topologia de Ventanas y Contratos con el Sistema Operativo — c4atlas

## 1. Diagrama de Ciclo de Vida de Ventanas y Arranque (Mermaid)

```mermaid
flowchart TD
    Launch["Lanzamiento de Aplicacion (CLI / OS / Deep Link)"] --> Lock{"Single-Instance Lock libre?"}
    Lock -- No --> Forward["Enviar argumentos a instancia activa y enfocar WIN-MAIN-001"]
    Lock -- Si --> Startup["Ejecutar migraciones on-startup y cargar tokens"]
    Startup --> MainWin["Mostrar WIN-MAIN-001 (MainWindow)"]
    MainWin -->|"Accion modal"| Modal["Abrir Dialogo Modal (WIN-*)"]
    MainWin -->|"Solicitud de cierre"| Dirty{"Cambios sin guardar?"}
    Dirty -- Si --> Prompt["Confirmar Guardar / Descartar / Cancelar"]
    Prompt -- Cancelar --> MainWin
    Prompt -- Confirmado --> Shutdown["Liberar workers, cerrar DB y salir"]
    Dirty -- No --> Shutdown
```

---

## 2. Politica de Instancia Unica (`single_instance_policy`)

- **Habilitada (`enabled`):** `true` (ajustar a `false` si el producto permite múltiples procesos independientes).
- **Comportamiento en Segundo Lanzamiento:** Enfocar la ventana principal existente (`WIN-MAIN-001`) y reenviar argumentos CLI o ruta de archivo solicitada sin abrir una segunda instancia que bloquee el indice local de **LadybugDB**.
- **Mecanismo IPC Local:** Named Pipes / Unix Domain Sockets / Mutex del SO según `hybrid-web`.

---

## 3. Inventario de Ventanas y Dialogos (`WIN-*`)

| ID | Nombre | Flujo (`UF-*`) | Rol | Geometria Minima (px) | Guardia Cambios (`unsaved_changes_guard`) | Comportamiento al Cerrar |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `WIN-MAIN-001` | `MainWindow` | `UF-DESKTOP-001` | `main` | `1024 x 680` | `true` | Solicita confirmación si hay estado `Dirty`; cierra la conexion LadybugDB (`before-quit`) y finaliza el proceso. |
| `WIN-EXPORT-001` | `ExportAndPrivacyDialog` | `UF-DESKTOP-003` | `modal` | `640 x 480` | `false` | Cierra el dialogo con `Escape` o boton Cerrar restaurando foco en `WIN-MAIN-001`. |

---

## 4. Mapa de Comandos Globales y Atajos de Teclado

| Accion | Windows / Linux | macOS | Alcance (`scope`) |
| :--- | :--- | :--- | :--- |
| Guardar documento / estado activo | `Ctrl+S` | `Cmd+S` | `WIN-MAIN-001` |
| Abrir dialogo de exportacion, privacidad y MCP | `Ctrl+E` | `Cmd+E` | `WIN-MAIN-001` |
| Buscar y filtrar elementos C4 | `Ctrl+F` | `Cmd+F` | `WIN-MAIN-001` |
| Subir nivel jerarquico C4 | `Alt+Left` / `Backspace` | `Alt+Left` / `Backspace` | `WIN-MAIN-001` |
| Paso anterior / siguiente en flujo dinamico | `ArrowLeft` / `ArrowRight` | `ArrowLeft` / `ArrowRight` | `WIN-MAIN-001` |
| Abrir configuracion o preferencias | `Ctrl+,` | `Cmd+,` | Global |
| Cerrar dialogo o cancelar operacion | `Escape` | `Escape` | Modal / Operación activa |
| Salir de la aplicacion | `Alt+F4` / `Ctrl+Q` | `Cmd+Q` | Global (sujeto a `unsaved_changes_guard`) |

---

## 5. Contratos de Integracion con el Sistema Operativo (`os_integrations`)

- **Dialogos Nativos de Archivos (`file_dialogs`):** Usar los selectores nativos del SO provistos por `Chromium (React / TypeScript)` filtrando extensiones explícitas y validando la ruta devuelta.
- **Drag and Drop (`drag_and_drop`):** Soportar apertura o importación controlada validando tipo MIME/extensión y canonizando rutas antes de delegar al módulo correspondiente.
- **Asociaciones de Extension (`file_associations`):** Sin extensiones registradas inicialmente (`none`); al registrar una extensión de proyecto, documentar el manifiesto OS (`.desktop`, `Info.plist`, registro MSIX/WiX).
- **Deep Links Locales (`deep_links`):** Deshabilitado por defecto (`none`). Si se habilita un esquema `app://`, validar parámetros estrictamente antes de despachar comandos.
- **Argumentos CLI (`cli_arguments`):** Soporte mínimo para `--version`, `--help` y apertura segura de ruta de archivo validada.
- **System Tray (`system_tray`):** Deshabilitado por defecto (`none`); documentar comportamiento de minimizar vs. cerrar si se adopta `tray-resident`.
- **Permisos del SO (`os_permissions`):** Operación estándar en espacio de usuario sin elevación de administrador ni privilegios root.

### Contratos IPC / FFI (Electron `contextBridge` — `apps/desktop/src/shared/ipc.ts`)

> *Endurecimiento obligatorio en `WIN-MAIN-001`: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. El renderer accede unicamente a `window.c4atlasApi`.*

| Canal / Simbolo | Direccion | Contrato de Payload | Validacion de Seguridad |
| :--- | :--- | :--- | :--- |
| `c4atlas:dialog:openRepo` | `UI -> Main` | `()` -> `LoadedRepositoryDTO \| null` | Dialogo nativo `dialog.showOpenDialog` (`openDirectory`), canonicalizacion con `realpathSync` y `resolveSafePath`. |
| `c4atlas:model:load` | `UI -> Main` | `(projectRoot: string, modelFile?: string)` -> `LoadedRepositoryDTO` | Validacion Zod + `[BR-01]` y proteccion anti Path Traversal (`PathSecurityError`). |
| `c4atlas:model:save` | `UI -> Main` | `(projectRoot: string, model: C4Model, modelFile?: string)` -> `LoadedRepositoryDTO` | Validacion `[BR-01]`/`[BR-02]`, escritura atomica determinista y resincronizacion de LadybugDB. |
| `c4atlas:export:run` | `UI -> Main` | `ExportRequestDTO` -> `ExportResponseDTO` | Validacion anti Path Traversal en `outputDir` y aplicacion de politica `excludeRestricted` para RAG. |
| `c4atlas:mcp:toggle` | `UI -> Main` | `(projectRoot: string, enable: boolean)` -> `McpStatusDTO` | Control local de estado MCP de solo lectura sin exposicion externa. |
| `c4atlas:index:queryDependencies` | `UI -> Main` | `DependencyQueryInput` -> `GraphQueryResultDTO` | Consultas Cypher parametrizadas de solo lectura y `1 <= maxDepth <= 10`. |
| `c4atlas:index:filterElements` | `UI -> Main` | `GraphFilterInput` -> `GraphQueryResultDTO` | Parametros tipados de solo lectura sobre el indice LadybugDB. |
| `c4atlas:theme:getSystem` | `UI -> Main` | `()` -> `"light" \| "dark" \| "high-contrast"` | Lectura de `nativeTheme` del SO sin acceso a archivos. |

---

## Historial de Revisiones (Últimos Cambios)

| Versión | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v1.4.0` | 2026-11-29 | `REQ-DESK-DESKTOP-005` | Registrado `ExportAndPrivacyDialog`, atajo `Ctrl+E`/`Cmd+E` y canales IPC `c4atlas:export:run` y `c4atlas:mcp:toggle`. |
| `v1.4.0` | 2026-11-29 | `REQ-DESK-DESKTOP-004` | Agregado canal IPC `c4atlas:model:save` para escritura atomica y resincronizacion en LadybugDB. |
| `v1.3.0` | 2026-11-29 | `REQ-DESK-DESKTOP-003` | Agregados atajos `ArrowLeft`/`ArrowRight` para reproduccion de flujos dinamicos en `WIN-MAIN-001`. |

> *Nota: Esta tabla mantiene una ventana deslizante de los últimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../backlog/changelog.md).*
