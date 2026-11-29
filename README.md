# C4Atlas

Aplicación de escritorio (*local-first*) para **crear, explorar, exportar y compartir modelos de arquitectura C4** (Contexto, Contenedores, Componentes, Flujos Dinámicos y Despliegue), manteniendo tus diagramas versionados en Git y listos para ser consultados de forma segura por agentes de IA.

---

## Qué puedes hacer con C4Atlas

### Modelado y Edición
* **Edición híbrida (Visual + Texto):** Crea y modifica elementos y relaciones en un lienzo interactivo o editando archivos `JSON`/`YAML` en un panel lateral sincronizado.
* **Modelado sin duplicación:** Define cada sistema, contenedor o componente una sola vez; los cambios se reflejan automáticamente en todas las vistas.
* **Validación automática:** Detecta referencias rotas, jerarquías C4 inválidas o errores de estructura antes de guardar o exportar.
* **Metadatos y clasificación:** Asocia tecnología, equipo responsable, repositorio y nivel de sensibilidad (`public`, `internal`, `restricted`) a cada elemento.

### Exploración Interactiva
* **Navegación jerárquica (*drill-down*):** Haz clic en un Sistema o Contenedor para descender a su nivel de detalle y regresa con un *breadcrumb*.
* **Filtros y perspectivas:** Filtra vistas por etiquetas, tecnología o equipo responsable sin alterar el modelo base.
* **Flujos dinámicos paso a paso:** Reproduce recorridos numerados para explicar cómo interactúan los componentes en un caso de uso o petición.
* **Análisis de impacto:** Selecciona cualquier elemento para resaltar qué componentes dependen de él y de cuáles depende.

### Exportación y Documentación en Git
* **Diagramas para `README.md` y wikis:** Exporta vistas a `SVG`, `PNG` o `Mermaid C4` para visualizarlas directamente en GitHub y GitLab.
* **Sitio web estático interactivo:** Genera un portal web autocontenido para publicar en GitHub Pages, GitLab Pages o una intranet.
* **Automatización en CI/CD:** Valida modelos y regenera exportaciones desde la terminal (`c4atlas`) en cada `push`.

### Integración Segura con Agentes de IA
* **Base de conocimiento viva (MCP):** Conecta agentes de IA locales a tu arquitectura actualizada en tiempo real en modo estricto de solo lectura.
* **Exportación optimizada para IA / RAG:** Genera resúmenes estructurados y compactos del modelo para usar en prompts o indexación.
* **Control de privacidad y redacción:** Excluye o enmascara automáticamente elementos y campos marcados como `restricted` antes de exponer cualquier dato a un agente.

---

## Instalación y Uso Rápido

> *(Proyecto en desarrollo — consulta el avance por versiones en [docs/backlog/pending.md](docs/backlog/pending.md))*

### Aplicación de Escritorio
* Instala el paquete correspondiente a Windows, macOS o Linux desde la sección de **Releases** *(disponible a partir de `v1.5.0`)*.

### CLI (`c4atlas`) para Terminal y CI/CD
* Validar el modelo del repositorio:
  ```powershell
  c4atlas validate
  ```
* Exportar diagramas para documentación:
  ```powershell
  c4atlas export --format svg,mermaid
  ```
* Iniciar el servidor local para agentes de IA (MCP):
  ```powershell
  c4atlas mcp
  ```

---

## Para Desarrolladores y Contribuyentes

El proyecto sigue una arquitectura de **Monolito Modular** gobernada por **`desktop-spec` (`dspec`)**.

### Guías y Especificaciones
* **Especificación Funcional (`UF-*` y `UC-*`):** [docs/functional/index.md](docs/functional/index.md)
* **Requisitos Técnicos y Arquitectura:** [docs/technical/index.md](docs/technical/index.md)
  * [Stack Tecnológico y Presupuestos](docs/technical/tech-stack.md)
  * [Arquitectura Modular y Fronteras](docs/technical/modular-architecture.md)
  * [Ventanas y Contratos del SO](docs/technical/windowing-and-os-contracts.md)
  * [Persistencia Local](docs/technical/local-persistence.md)
  * [Empaquetado y Release](docs/technical/packaging-and-release.md)
* **Sistema de Diseño y Tokens:** [docs/design/tokens-and-themes.md](docs/design/tokens-and-themes.md)
* **Roadmap y Backlog (`v1.1.0` - `v1.5.0`):** [docs/backlog/pending.md](docs/backlog/pending.md)

### Puesta en Marcha Local
1. Instalar `desktop-spec` (requiere Python >= 3.9 y `uv`):
   ```powershell
   uv tool install git+https://github.com/cccg8105/desktop-spec.git
   ```
2. Instalar dependencias del repositorio (Node.js >= 24 y `pnpm` >= 9):
   ```powershell
   pnpm install
   ```
3. Validar especificaciones y seguridad antes de confirmar cambios:
   ```powershell
   dspec sync
   dspec check
   dspec check --security
   ```
