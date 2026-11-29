---
id: UF-DESKTOP-001
title: "Edicion Hibrida Visual y Codigo del Modelo C4"
module: "desktop"
actor: "Arquitecto / Desarrollador"
window_target: "MainWindow"
entry_trigger: "Menu Archivo -> Abrir Repositorio o clic en el lienzo principal"
status: Activo
invokes_use_case: "UC-CORE-001"
shortcut: "Ctrl+S / Cmd+S"
fsm_required: true
window_geometry:
  min_width_px: 1024
  min_height_px: 680
  resizable: true
---

# UF-DESKTOP-01: Edicion Hibrida Visual y Codigo del Modelo C4

## 1. Contexto, Ventana y Precondiciones
- **Modulo:** `desktop`
- **Actor Principal:** `Arquitecto / Desarrollador`
- **Ventana / Vista Destino:** `MainWindow` (`min_width_px: 1024`, `min_height_px: 680`, `resizable: true`)
- **Disparador de Entrada:** `Menu Archivo -> Abrir Repositorio o edicion directa en lienzo/panel lateral`
- **Atajo Multiplataforma:** `Ctrl+S / Cmd+S`
- **Caso de Uso Delegado:** `UC-CORE-01` (y sincronizacion hacia `UC-INDEX-01`)
- **Precondiciones de Interfaz:**
  - La ventana principal esta activa y un repositorio local con carpeta de modelos C4 esta abierto.

---

## 2. Diagrama del Flujo de Interaccion y FSM (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Dirty : Usuario edita nodo, relacion o panel JSON/YAML
    Dirty --> Submitting : Clic Guardar o Ctrl+S / Cmd+S [validacion sintactica UI OK]
    Submitting --> Idle : UC-CORE-01 y UC-INDEX-01 responden OK [IsDirty = false]
    Submitting --> DirtyError : UC-CORE-01 retorna excepcion tipada [PreserveDraftOnError]
    DirtyError --> Submitting : Usuario corrige y reintenta
    Dirty --> ConfirmingClose : Evento Closing o Escape [GuardUnsavedChangesOnClose]
    ConfirmingClose --> Dirty : Usuario elige Cancelar cierre [FocusRestoration]
    ConfirmingClose --> [*] : Usuario elige Descartar o Guardar OK [FocusRestoration]
```

---

## 3. Entradas de Usuario y Salidas Visuales

### Eventos / Entradas del Usuario:
| Accion / Campo | Tipo | Obligatorio | Validacion UI |
| :--- | :--- | :--- | :--- |
| `canvasNodeAction` | Interaccion lienzo | Si | Identificador unico y tipo C4 valido (`Person`, `SoftwareSystem`, `Container`, `Component`, `DeploymentNode`) |
| `metadataForm` | Formulario inspector | No | Etiquetas, tecnologia, equipo responsable y nivel de sensibilidad (`public`, `internal`, `restricted`) |
| `codePanelEditor` | Editor JSON/YAML | No | Resaltado de sintaxis y marcadores de error en linea en tiempo real |
| `saveCommand` | Comando / Atajo | Si | Deshabilitado mientras `state == Submitting` |

### Salidas Visuales y Efectos:
| Elemento / Canal | Condicion | Comportamiento Esperado |
| :--- | :--- | :--- |
| `CanvasAndCodeSync` | Edicion en lienzo o codigo | Sincroniza la vista visual y el panel JSON/YAML sin bloquear la escritura |
| `BusyIndicator` | `state == Submitting` | Muestra indicador no bloqueante en barra de estado |
| `ErrorBanner` | Excepcion de `UC-CORE-01` | Presenta mensaje accionable indicando elemento o linea afectada |
| `StatusBar` | Guardado e indexacion OK | Confirma guardado determinista en disco y sincronizacion de indice |

---

## 4. Matriz de Estados de Interfaz y Casos Borde

| Estado UI | Condicion de Disparo | Que ve el usuario | Accion / Recuperacion |
| :--- | :--- | :--- | :--- |
| **Loading / Busy** | Ejecucion de `UC-CORE-01` en worker | Indicador de progreso en barra de estado; ventana responsiva | Esperar o cancelar tarea |
| **Empty** | Repositorio sin modelos C4 | Estado vacio con accion primaria para crear el primer Sistema | Clic o `Enter` en crear modelo |
| **Error de Dominio / Local** | `UC-CORE-01` retorna `[EX-01]` | Banner legible con causa; borrador intacto en editor | Corregir sintaxis o referencia y reintentar |
| **Dirty / ConfirmingClose** | Cierre con `hasUnsavedChanges == true` | Dialogo nativo tri-estado: *Guardar*, *Descartar*, *Cancelar* | *Cancelar* retorna al editor conservando foco |

---

## 5. Invariantes de UI / Contratos (`ocl-ui`)

```ocl-ui
context UF_DESKTOP_01
inv NoDoubleSubmit:
    self.state = UIState::Submitting implies self.saveCommand.canExecute = false
inv PreserveDraftOnError:
    self.state = UIState::DirtyError implies self.formDraft = self.formDraft@pre
inv NoMainThreadBlock:
    self.state = UIState::Submitting implies self.isWorkerRunningOffUiThread = true
inv GuardUnsavedChangesOnClose:
    (self.hasUnsavedChanges = true and self.closeRequested = true) implies self.unsavedPromptVisible = true
```

---

## 6. Accesibilidad Nativa y Geometria
- **Foco Inicial y Teclado:** Al abrir `MainWindow`, el foco inicial recae en el lienzo o selector de proyecto; `FocusRestoration` devuelve el foco al control disparador tras cerrar dialogos.
- **Roles de Accesibilidad OS:** Cada nodo del lienzo, boton de barra de herramientas y panel de codigo expone atributos ARIA/accesibilidad nativos compatibles con lectores de pantalla.
- **Navegacion por Teclado:** `Tab` / `Shift+Tab` entre paneles, `Ctrl+S / Cmd+S` para guardar, `Escape` para cerrar dialogos o cancelar edicion, escalado limpio multi-DPI (`100%-200%`).

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Migracion inicial desde CU-01 y CU-03 hacia contrato UF. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
