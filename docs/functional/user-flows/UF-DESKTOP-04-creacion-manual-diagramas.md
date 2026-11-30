---
id: UF-DESKTOP-004
title: "Creacion Manual de Diagramas, Elementos y Niveles C4"
module: "desktop"
actor: "Arquitecto / Desarrollador"
window_target: "MainWindow"
entry_trigger: "Boton Nuevo Proyecto / Diagrama en pantalla inicial o barra contextual de creacion en el lienzo"
status: Activo
invokes_use_case: "UC-CORE-003"
shortcut: "Ctrl+S / Cmd+S"
fsm_required: true
window_geometry:
  min_width_px: 1024
  min_height_px: 680
  resizable: true
---

# UF-DESKTOP-04: Creacion Manual de Diagramas, Elementos y Niveles C4

## 1. Contexto, Ventana y Precondiciones
- **Modulo:** `desktop`
- **Actor Principal:** `Arquitecto / Desarrollador`
- **Ventana / Vista Destino:** `MainWindow` (`min_width_px: 1024`, `min_height_px: 680`, `resizable: true`)
- **Disparador de Entrada:** `Boton Nuevo Proyecto / Diagrama en bienvenida, barra de herramientas contextual por nivel C4 o boton + Nueva Vista`
- **Atajo Multiplataforma:** `Ctrl+S / Cmd+S` (guardado explicito del modelo)
- **Caso de Uso Delegado:** `UC-CORE-03` (mutaciones estructurales e inicializacion), complementado con `UC-CORE-01` (persistencia explicita)
- **Precondiciones de Interfaz:**
  - Para crear un proyecto nuevo: la aplicacion se encuentra activa en estado `Empty` o `Idle`.
  - Para crear elementos, relaciones o vistas: existe un modelo C4 cargado en memoria dentro de `MainWindow`.

---

## 2. Diagrama del Flujo de Interaccion y FSM (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> Empty
    Empty --> Idle : Clic Nuevo Proyecto / Diagrama [UC-CORE-03 init OK]
    Idle --> Dirty : Clic boton contextual (Persona, Sistema, Contenedor, Componente, Relacion) o + Nueva Vista [UC-CORE-03 mutacion OK]
    Idle --> ConfirmingCascadeDelete : Clic Eliminar en elemento con descendientes [lista de hijos afectados visible]
    ConfirmingCascadeDelete --> Idle : Usuario cancela confirmacion [FocusRestoration]
    ConfirmingCascadeDelete --> Dirty : Usuario confirma eliminacion en cascada [UC-CORE-03 removeElement OK]
    Idle --> Dirty : Doble clic en Sistema/Contenedor sin vista hija [ensureChildView crea vista y navega]
    Dirty --> ConfirmingCascadeDelete : Clic Eliminar en elemento con descendientes [lista de hijos afectados visible]
    Dirty --> Dirty : Continua agregando, editando en Inspector/YAML o cambiando nivel C4
    Dirty --> Submitting : Clic Guardar o Ctrl+S / Cmd+S [UC-CORE-01 persistencia OK]
    Submitting --> Idle : Guardado confirmado [IsDirty = false]
    Submitting --> DirtyError : Error de validacion o escritura [PreserveDraftOnError]
    DirtyError --> Submitting : Usuario corrige en Inspector/YAML y reintenta
```

---

## 3. Entradas de Usuario y Salidas Visuales

### Eventos / Entradas del Usuario:
| Accion / Campo | Tipo | Obligatorio | Validacion UI |
| :--- | :--- | :--- | :--- |
| `newProjectButton` | Boton primario / Dialogo SO | Si (nuevo diagrama) | Selecciona carpeta local mediante dialogo nativo; muestra error si ya existe `c4atlas.yaml` |
| `contextualCreateToolbar` | Barra contextual por nivel C4 | No | Habilita unicamente tipos validos para el nivel activo (`Person`/`SoftwareSystem` en `context`, `Container` en `container`, `Component` en `component`, `DeploymentNode` en `deployment`) |
| `newRelationButton` | Accion de conexion | No | Requiere origen y destino validos existentes en el modelo actual |
| `newViewButton` | Selector / Boton `+ Nueva Vista` | No | Permite elegir tipo (`context`, `container`, `component`, `dynamic`, `deployment`), titulo y alcance |
| `deleteElementButton` | Boton Eliminar en `ElementInspector` | No | Si el elemento tiene hijos/descendientes, exige dialogo de confirmacion enumerando los hijos que seran eliminados junto con relaciones huerfanas y vistas hijas |
| `saveCommand` | Comando / Atajo (`Ctrl+S / Cmd+S`) | Si (para persistir) | Activo cuando `IsDirty == true`; deshabilitado durante `Submitting` |

### Salidas Visuales y Efectos:
| Elemento / Canal | Condicion | Comportamiento Esperado |
| :--- | :--- | :--- |
| `ContextualToolbar` | Cambio de vista o nivel C4 | Actualiza botones visibles segun nivel (`context`, `container`, `component`, `dynamic`, `deployment`) |
| `CanvasAndInspector` | Creacion de nodo o vista | Selecciona el nuevo elemento recien creado en el `ElementInspector` y sincroniza `CodeSidePanel` |
| `BreadcrumbAndViewTabs` | `+ Nueva Vista` o auto-vista por doble clic | Muestra la nueva vista en selector/breadcrumbs y navega inmediatamente a ella |
| `DirtyBadge` | `hasUnsavedChanges == true` | Muestra indicador visible de cambios pendientes hasta confirmar con `Ctrl+S / Cmd+S` |
| `ErrorBanner` | Error de `UC-CORE-03` o `UC-CORE-01` | Muestra mensaje accionable sin perder las ediciones en curso |

---

## 4. Matriz de Estados de Interfaz y Casos Borde

| Estado UI | Condicion de Disparo | Que ve el usuario | Accion / Recuperacion |
| :--- | :--- | :--- | :--- |
| **Empty (Bienvenida)** | Sin repositorio abierto | Botones **Abrir Repositorio** y **Nuevo Proyecto / Diagrama** | Seleccionar carpeta existente o inicializar una nueva |
| **Dirty** | Creacion de nodo, relacion, vista o eliminacion | Indicador `*` de cambios sin guardar; grafo y YAML actualizados en memoria | Pulsar `Guardar` o `Ctrl+S / Cmd+S` |
| **Auto-Drill-Down** | Doble clic en `SoftwareSystem` o `Container` sin vista hija | Crea automaticamente vista `container` o `component` asociada, entra en estado `Dirty` y abre el nuevo nivel | Empezar a agregar contenedores o componentes |
| **ConfirmingCascadeDelete** | Clic en `Eliminar` sobre elemento padre con descendientes | Mensaje de confirmacion indicando explicitamente los componentes/contenedores hijos y vistas hijas que se eliminaran con la accion | Confirmar cascada o cancelar conservando foco |
| **Error de Dominio / Local** | Carpeta ya inicializada (`[EX-03]`) o jerarquia invalida (`[EX-01]`) | Banner claro con opcion directa de abrir el repositorio existente o corregir datos | Abrir repo existente o editar propiedades |

---

## 5. Invariantes de UI / Contratos (`ocl-ui`)

```ocl-ui
context UF_DESKTOP_04
inv ExplicitSaveRequired:
    self.lastStructuralMutationAt > self.lastPersistedAt implies self.hasUnsavedChanges = true
inv ContextualToolbarByLevel:
    self.activeView.type = C4ViewType::component implies self.createContainerButton.isEnabled = false
inv NoDoubleSubmit:
    self.state = UIState::Submitting implies self.saveCommand.canExecute = false
inv PreserveDraftOnError:
    self.state = UIState::DirtyError implies self.modelDraft = self.modelDraft@pre
```

---

## 6. Accesibilidad Nativa y Geometria
- **Foco Inicial y Teclado:** En pantalla de bienvenida, el tab order recorre **Abrir Repositorio** y **Nuevo Proyecto / Diagrama**; al crear un elemento desde la barra contextual, el foco pasa al campo `Nombre` de `ElementInspector`.
- **Roles de Accesibilidad OS:** Cada boton de la barra contextual, `+ Nueva Vista`, `Eliminar` y `Guardar` expone `aria-label` descriptivo y atajo anunciado para lectores de pantalla.
- **Navegacion por Teclado:** `Tab` / `Shift+Tab` entre barra contextual, lienzo, `ElementInspector` y `CodeSidePanel`; `Ctrl+S / Cmd+S` para guardar cambios pendientes; escalado multi-DPI (`100%-200%`).

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v1.6.0` | 2026-11-29 | `REQ-DESK-DESKTOP-006` | Registro inicial del flujo manual de creacion de proyectos, elementos, niveles C4 y guardado explicito. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
