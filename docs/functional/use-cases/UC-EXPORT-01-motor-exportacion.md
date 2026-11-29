---
id: UC-EXPORT-001
title: "Motor de Exportacion Headless (SVG, PNG, Mermaid, HTML y CLI)"
module: "export"
actor: "Arquitecto / Desarrollador | Pipeline CI/CD"
status: Activo
ocl_applied: true
trigger: "Comando exportViews en fachada de export o comando c4atlas export en CLI"
---

# UC-EXPORT-01: Motor de Exportacion Headless (SVG, PNG, Mermaid, HTML y CLI)

## 1. Contexto, Actores y Precondiciones
- **Modulo:** `export`
- **Actor Principal:** `Arquitecto / Desarrollador | Pipeline CI/CD`
- **Disparador (Trigger):** `Invocacion desde UI (UF-DESKTOP-03) o ejecucion headless en CLI`
- **Precondiciones:**
  - El modelo C4 ha superado la validacion (`UC-CORE-01`).

---

## 2. Diagrama del Proceso de Negocio (Mermaid)
```mermaid
flowchart TD
    Start(["Inicio: Solicitud de Exportacion"]) --> ValidatePath{"Ruta de salida segura y permitida?"}
    ValidatePath -- No --> RejectPath["Retornar PathSecurityError [EX-01]"] --> End(["Fin"])
    ValidatePath -- Si --> RenderFormat["Generar artefactos SVG / PNG / Mermaid C4 / Static Web"]
    RenderFormat --> WriteFiles["Escribir archivos atomicamente en destino"]
    WriteFiles --> ReturnDTO(["Fin: Retornar ExportResultDTO"])
```

---

## 3. Contrato de Entrada y Salida (Agnostico de UI)

### Inputs Requeridos:
| Campo | Tipo | Obligatorio | Validaciones / Restricciones |
| :--- | :--- | :--- | :--- |
| `projectRoot` | String (Path) | Si | Ruta canonicalizada del proyecto |
| `outputDir` | String (Path) | Si | Directorio destino valido dentro del proyecto autorizado |
| `formats` | Array&lt;Enum&gt; | Si | Subconjunto de `svg`, `png`, `mermaid`, `static-web` |
| `viewIds` | Array&lt;String&gt; | No | Si se omite, exporta todas las vistas del modelo |

### Output Esperado:
| Campo | Tipo | Descripcion |
| :--- | :--- | :--- |
| `generatedPaths` | Array&lt;String&gt; | Rutas de los archivos generados |
| `exitCode` | Integer | `0` en exito, distinto de `0` en error para CI/CD |

---

## 4. Reglas de Negocio Asociadas

- **[BR-01] Ejecucion Headless sin Dependencia de Ventana:**
  - **Descripcion:** La exportacion a `svg`, `mermaid` y `static-web` debe ejecutarse completamente en Node.js sin requerir servidor grafico X11/Wayland en CI/CD.
  - **Contrato Formal OCL:**
    ```ocl
    context ExportRequest
    inv NonEmptyFormats:
        self.formats->notEmpty()
    ```

---

## 5. Efectos Secundarios Locales
- **Base de Datos Local (`local_database`):** `N/A`.
- **Archivos Locales (`local_files`):** Escritura atomica de artefactos `.svg`, `.png`, `.mmd`/`.md` o bundle HTML en `outputDir`.
- **OS Keyring (`os_keyring`):** `N/A`.
- **Bus de Eventos Interno (`internal_domain_events`):** `N/A`.

---

## 6. Flujos Alternativos y Excepciones de Dominio
- **[EX-01] `PathSecurityError`:** Si `outputDir` intenta escribir fuera de los limites permitidos (Path Traversal).
- **[EX-02] `RenderExportError`:** Si falla la generacion de algun formato solicitado.

---

## Historial de Revisiones (Ultimos Cambios)

| Version | Fecha | Requerimiento | Resumen del Cambio |
| :--- | :--- | :--- | :--- |
| `v0.1.0` | 2026-11-28 | `REQ-DESK-CORE-001` | Creacion inicial migrada desde CU-08, CU-09 y CU-10. |

> *Nota: Esta tabla mantiene una ventana deslizante de los ultimos 3 cambios. Para el historial completo, consultar [`docs/backlog/changelog.md`](../../backlog/changelog.md).*
