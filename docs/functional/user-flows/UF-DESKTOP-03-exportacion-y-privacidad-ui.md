---
id: UF-DESKTOP-003
title: "Exportacion, Configuracion de Privacidad y Control MCP desde UI"
module: "desktop"
actor: "Arquitecto / Desarrollador"
window_target: "ExportAndPrivacyDialog"
entry_trigger: "Menu Archivo -> Exportar o Panel IA / Privacidad"
status: Activo
invokes_use_case: "UC-EXPORT-001"
shortcut: "Ctrl+E / Cmd+E"
fsm_required: true
window_geometry:
  min_width_px: 640
  min_height_px: 480
  resizable: true
---

# UF-DESKTOP-03: Exportacion, Configuracion de Privacidad y Control MCP desde UI

## 1. Contexto, Ventana y Precondiciones
- **Modulo:** `desktop`
- **Actor Principal:** `Arquitecto / Desarrollador`
- **Ventana / Vista Destino:** `ExportAndPrivacyDialog` (`min_width_px: 640`, `min_height_px: 480`, `resizable: true`)
- **Disparador de Entrada:** `Menu Archivo -> Exportar, boton de barra de herramientas o atajo Ctrl+E / Cmd+E`
- **Atajo Multiplataforma:** `Ctrl+E / Cmd+E`
- **Caso de Uso Delegado:** `UC-EXPORT-01` (exportacion SVG/PNG/Mermaid/HTML/RAG) y `UC-MCP-01` (servidor MCP y politicas de privacidad)
- **Precondiciones de Interfaz:**
  - El modelo C4 activo ha pasado la validacion estructural sin errores criticos.

---

## 2. Diagrama del Flujo de Interaccion y FSM (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Dirty : Usuario selecciona formato, ruta o regla de sensibilidad
    Dirty --> Submitting : Clic Exportar / Aplicar
    Submitting --> Idle : UC-EXPORT-01 / UC-MCP-01 responde OK
    Submitting --> DirtyError : Excepcion de validacion o escritura [PreserveDraftOnError]
    DirtyError --> Submitting : Usuario corrige ruta o configuracion
    Dirty --> ConfirmingClose : Escape o cierre con cambios sin aplicar [GuardUnsavedChangesOnClose]
    ConfirmingClose --> Dirty : Cancelar [FocusRestoration]
    ConfirmingClose --> [*] : Descartar [FocusRestoration]
```

---

## 3. Entradas de Usuario y Salidas Visuales

### Eventos / Entradas del Usuario:
| Accion / Campo | Tipo | Obligatorio | Validacion UI |
| :--- | :--- | :--- | :--- |
| `exportFormat` | Selector multiple | Si | `svg`, `png`, `mermaid`, `static-web`, `llm-md`, `llm-json` |
| `outputDirectory` | Selector de carpeta nativo | Si | Ruta local valida dentro o autorizada para el proyecto |
| `redactionPolicy` | Interruptores / Reglas | No | Define niveles excluidos hacia IA (`restricted`) |
| `mcpToggle` | Interruptor de servicio | No | Inicia o detiene el servidor MCP local de solo lectura |

### Salidas Visuales y Efectos:
| Elemento / Canal | Condicion | Comportamiento Esperado |
| :--- | :--- | :--- |
| `BusyIndicator` | `state == Submitting` | Muestra progreso de renderizado/exportacion y boton Cancelar |
| `McpStatusBadge` | Servidor MCP activo | Muestra estado activo (solo lectura) y ruta/comando de conexion |
| `StatusBar` | Exportacion completada | Muestra resumen de archivos generados |

---

## 4. Matriz de Estados de Interfaz y Casos Borde

| Estado UI | Condicion de Disparo | Que ve el usuario | Accion / Recuperacion |
| :--- | :--- | :--- | :--- |
| **Loading / Busy** | Generacion de PNG/SVG/HTML en curso | Barra de progreso no bloqueante | Boton *Cancelar* |
| **Empty** | Ningun formato seleccionado | Boton *Exportar* deshabilitado con indicacion clara | Marcar al menos un formato |
| **Error de Dominio / Local** | Ruta sin permisos o traversal bloqueado | Banner con causa del error; seleccion conservada | Elegir otra ruta |
| **Dirty / ConfirmingClose** | Cierre con cambios de politica sin guardar | Dialogo nativo de confirmacion | *Cancelar* mantiene dialogo |

---

## 5. Invariantes de UI / Contratos (`ocl-ui`)

```ocl-ui
context UF_DESKTOP_03
inv NoDoubleSubmit:
    self.state = UIState::Submitting implies self.exportCommand.canExecute = false
inv PreserveDraftOnError:
    self.state = UIState::DirtyError implies self.formDraft = self.formDraft@pre
inv NoMainThreadBlock:
    self.state = UIState::Submitting implies self.isWorkerRunningOffUiThread = true
inv GuardUnsavedChangesOnClose:
    (self.hasUnsavedChanges = true and self.closeRequested = true) implies self.unsavedPromptVisible = true
```

---

## 6. Accesibilidad Nativa y Geometria
- **Foco Inicial y Teclado:** Al abrir `ExportAndPrivacyDialog`, el foco recae en `exportFormat`; `FocusRestoration` retorna el foco al boton disparador al cerrar.
- **Roles de Accesibilidad OS:** Controles nativos etiquetados para lectores de pantalla.
- **Navegacion por Teclado:** `Tab` / `Shift+Tab`, `Enter` para confirmar, `Escape` para cerrar, escalado limpio multi-DPI (`100%-200%`).

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Migracion inicial desde CU-08, CU-09, CU-12 y CU-13 (UI) hacia contrato UF. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
