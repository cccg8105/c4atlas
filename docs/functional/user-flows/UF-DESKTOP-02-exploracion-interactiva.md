---
id: UF-DESKTOP-002
title: "Exploracion Interactiva, Filtros y Flujos Dinamicos C4"
module: "desktop"
actor: "Arquitecto / Desarrollador | Lector / Stakeholder"
window_target: "MainWindow"
entry_trigger: "Doble clic en nodo C4, barra de filtros o selector de vista dinamica"
status: Activo
invokes_use_case: "UC-INDEX-002"
shortcut: "Ctrl+F / Cmd+F"
fsm_required: true
window_geometry:
  min_width_px: 1024
  min_height_px: 680
  resizable: true
---

# UF-DESKTOP-02: Exploracion Interactiva, Filtros y Flujos Dinamicos C4

## 1. Contexto, Ventana y Precondiciones
- **Modulo:** `desktop`
- **Actor Principal:** `Arquitecto / Desarrollador | Lector / Stakeholder`
- **Ventana / Vista Destino:** `MainWindow` (`min_width_px: 1024`, `min_height_px: 680`, `resizable: true`)
- **Disparador de Entrada:** `Doble clic en Sistema/Contenedor (drill-down), barra de filtros o reproductor dinamico`
- **Atajo Multiplataforma:** `Ctrl+F / Cmd+F` (buscar/filtrar elementos) y `Backspace` / `Alt+Left` (subir nivel)
- **Caso de Uso Delegado:** `UC-INDEX-02` (consultas de grafo e impacto) y `UC-CORE-02` (vistas dinamicas)
- **Precondiciones de Interfaz:**
  - El modelo C4 se encuentra cargado e indexado en LadybugDB.

---

## 2. Diagrama del Flujo de Interaccion y FSM (Mermaid)
```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Querying : Usuario navega nivel, aplica filtro o activa analisis de impacto
    Querying --> Idle : UC-INDEX-02 / UC-CORE-02 responde OK [vista actualizada]
    Querying --> Idle : Usuario cancela consulta
    Idle --> PlayingFlow : Usuario inicia recorrido de flujo dinamico paso a paso
    PlayingFlow --> PlayingFlow : Siguiente / Anterior paso
    PlayingFlow --> Idle : Usuario detiene recorrido o presiona Escape
```

---

## 3. Entradas de Usuario y Salidas Visuales

### Eventos / Entradas del Usuario:
| Accion / Campo | Tipo | Obligatorio | Validacion UI |
| :--- | :--- | :--- | :--- |
| `drillDownTrigger` | Doble clic / Enter en nodo | No | Solo habilitado en elementos con hijos (`SoftwareSystem`, `Container`) |
| `breadcrumbNav` | Barra de navegacion | No | Permite regresar directamente a Contexto, Contenedor o Despliegue |
| `filterCriteria` | Selector / Busqueda | No | Filtra por etiqueta, tecnologia o equipo responsable |
| `flowPlaybackControl` | Controles de reproduccion | No | Habilitado cuando la vista activa es de tipo dinamico |

### Salidas Visuales y Efectos:
| Elemento / Canal | Condicion | Comportamiento Esperado |
| :--- | :--- | :--- |
| `GraphViewport` | Drill-down o filtro aplicado | Reorganiza el grafo con ELK.js destacando elementos activos |
| `ImpactHighlight` | Analisis de dependencias activo | Resalta dependencias entrantes/salientes y atenua el resto |
| `DynamicStepOverlay` | `state == PlayingFlow` | Resalta secuencialmente origen, relacion numerada y destino |

---

## 4. Matriz de Estados de Interfaz y Casos Borde

| Estado UI | Condicion de Disparo | Que ve el usuario | Accion / Recuperacion |
| :--- | :--- | :--- | :--- |
| **Loading / Busy** | Consulta Cypher o layout ELK en curso | Indicador no bloqueante mientras recalcula vista | Boton cancelar o cambio de vista |
| **Empty** | Filtro sin coincidencias | Mensaje claro indicando 0 resultados con filtro activo | Clic en *Limpiar filtros* |
| **Error de Dominio / Local** | Vista dinamica con paso roto | Banner de advertencia indicando referencia invalida | Abrir editor para corregir |

---

## 5. Invariantes de UI / Contratos (`ocl-ui`)

```ocl-ui
context UF_DESKTOP_02
inv NoDoubleSubmit:
    self.state = UIState::Querying implies self.queryTriggerLocked = true
inv NoMainThreadBlock:
    self.state = UIState::Querying implies self.isWorkerRunningOffUiThread = true
```

---

## 6. Accesibilidad Nativa y Geometria
- **Foco Inicial y Teclado:** Navegacion de pasos dinamicos con flechas izquierda/derecha; `Ctrl+F / Cmd+F` enfoca el buscador; `Escape` limpia resaltado o detiene reproduccion.
- **Roles de Accesibilidad OS:** Cada nodo y relacion expone etiqueta descriptiva y nivel C4 para lectores de pantalla.
- **Navegacion por Teclado:** Soporte completo de zoom y desplazamiento accesible, escalado limpio multi-DPI (`100%-200%`).

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Migracion inicial desde CU-04, CU-05, CU-06 y CU-07 hacia contrato UF. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
