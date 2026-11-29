import { useCallback, useEffect, useMemo, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import { FolderOpen, Moon, PanelLeft, PanelRight, Sun } from "lucide-react";
import type { C4Element, C4Model } from "@c4atlas/core";
import { BreadcrumbNav } from "./components/BreadcrumbNav.js";
import { C4Canvas } from "./components/C4Canvas.js";
import { FilterBar, type ActiveFilters } from "./components/FilterBar.js";
import {
  computeC4Layout,
  selectVisibleGraph,
  type C4NodeData,
  type ScopeEntry
} from "./layout/elk-layout.js";
import type {
  C4AtlasDesktopApi,
  DensityMode,
  LoadedRepositoryDTO,
  ResolvedTheme,
  ThemeMode
} from "../shared/ipc.js";

declare global {
  interface Window {
    c4atlasApi?: C4AtlasDesktopApi;
  }
}

const EMPTY_FILTERS: ActiveFilters = {
  query: "",
  tag: "",
  technology: "",
  ownerTeam: ""
};

export function resolveEffectiveTheme(
  mode: ThemeMode,
  systemTheme: ResolvedTheme = "light"
): ResolvedTheme {
  if (mode === "system") {
    return systemTheme;
  }
  return mode;
}

function localFallbackFilter(model: C4Model, filters: ActiveFilters): Set<string> {
  const q = filters.query.trim().toLowerCase();
  return new Set(
    model.elements
      .filter((el) => {
        if (filters.tag && !el.tags.includes(filters.tag)) return false;
        if (
          filters.technology &&
          !(el.technology ?? "").toLowerCase().includes(filters.technology.toLowerCase())
        ) {
          return false;
        }
        if (filters.ownerTeam && el.ownerTeam !== filters.ownerTeam) return false;
        if (
          q &&
          !el.name.toLowerCase().includes(q) &&
          !el.id.toLowerCase().includes(q) &&
          !(el.description ?? "").toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .map((el) => el.id)
  );
}

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");
  const [density, setDensity] = useState<DensityMode>("standard");
  const [showExplorer, setShowExplorer] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [repo, setRepo] = useState<LoadedRepositoryDTO | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [scopeStack, setScopeStack] = useState<ScopeEntry[]>([]);
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);
  const [matchingIds, setMatchingIds] = useState<Set<string> | null>(null);
  const [selectedElement, setSelectedElement] = useState<C4Element | null>(null);
  const [nodes, setNodes] = useState<Node<C4NodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  useEffect(() => {
    if (!window.c4atlasApi) {
      return;
    }
    void window.c4atlasApi.getSystemTheme().then(setSystemTheme).catch(() => {});
  }, []);

  const activeTheme = resolveEffectiveTheme(themeMode, systemTheme);
  const hasActiveFilters =
    Boolean(filters.query) ||
    Boolean(filters.tag) ||
    Boolean(filters.technology) ||
    Boolean(filters.ownerTeam);

  const filterFacets = useMemo(() => {
    if (!repo) {
      return { tags: [], technologies: [], teams: [] };
    }
    const tags = new Set<string>();
    const technologies = new Set<string>();
    const teams = new Set<string>();

    for (const el of repo.model.elements) {
      for (const t of el.tags) tags.add(t);
      if (el.technology) technologies.add(el.technology);
      if (el.ownerTeam) teams.add(el.ownerTeam);
    }

    return {
      tags: [...tags].sort((a, b) => a.localeCompare(b)),
      technologies: [...technologies].sort((a, b) => a.localeCompare(b)),
      teams: [...teams].sort((a, b) => a.localeCompare(b))
    };
  }, [repo]);

  useEffect(() => {
    if (!repo) {
      setMatchingIds(null);
      return;
    }
    if (!hasActiveFilters) {
      setMatchingIds(null);
      return;
    }

    let cancelled = false;

    const runFilter = async () => {
      let baseIds: Set<string>;
      const hasBackendFilter =
        Boolean(filters.tag) || Boolean(filters.technology) || Boolean(filters.ownerTeam);

      if (hasBackendFilter && window.c4atlasApi?.filterElements) {
        const res = await window.c4atlasApi.filterElements({
          ...(filters.tag ? { tags: [filters.tag] } : {}),
          ...(filters.technology ? { technology: filters.technology } : {}),
          ...(filters.ownerTeam ? { ownerTeam: filters.ownerTeam } : {})
        });
        baseIds = new Set(res.matchingElementIds);
        if (filters.query.trim()) {
          const q = filters.query.trim().toLowerCase();
          baseIds = new Set(
            repo.model.elements
              .filter(
                (el) =>
                  baseIds.has(el.id) &&
                  (el.name.toLowerCase().includes(q) ||
                    el.id.toLowerCase().includes(q) ||
                    (el.description ?? "").toLowerCase().includes(q))
              )
              .map((el) => el.id)
          );
        }
      } else {
        baseIds = localFallbackFilter(repo.model, filters);
      }

      if (!cancelled) {
        setMatchingIds(baseIds);
      }
    };

    void runFilter().catch((err) => {
      if (!cancelled) {
        setErrorMessage(err instanceof Error ? err.message : String(err));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [repo, filters, hasActiveFilters]);

  useEffect(() => {
    if (!repo) {
      setNodes([]);
      setEdges([]);
      return;
    }

    let cancelled = false;
    const { elements, relations, childCountById } = selectVisibleGraph(
      repo.model,
      scopeStack,
      matchingIds
    );

    void computeC4Layout(elements, relations, childCountById).then((computed) => {
      if (!cancelled) {
        setNodes(computed.nodes);
        setEdges(computed.edges);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [repo, scopeStack, matchingIds]);

  const handleOpenRepository = async () => {
    setErrorMessage(null);
    if (!window.c4atlasApi) {
      setErrorMessage("Puente IPC de escritorio no disponible en este entorno");
      return;
    }
    try {
      const loaded = await window.c4atlasApi.openRepository();
      if (loaded) {
        setRepo(loaded);
        setScopeStack([]);
        setFilters(EMPTY_FILTERS);
        setSelectedElement(null);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const handleDrillDown = useCallback((element: C4Element) => {
    setFilters(EMPTY_FILTERS);
    setSelectedElement(element);
    setScopeStack((prev) => [...prev, { elementId: element.id, label: element.name }]);
  }, []);

  const handleNavigateUp = useCallback(() => {
    setScopeStack((prev) => prev.slice(0, -1));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  return (
    <div
      className="c4-shell"
      data-theme={activeTheme}
      data-density={density}
      data-testid="c4atlas-shell"
    >
      <header className="c4-topbar">
        <div className="c4-topbar-group">
          <button
            type="button"
            className="c4-btn c4-btn-primary"
            onClick={() => void handleOpenRepository()}
          >
            <FolderOpen size={14} />
            <span>Abrir Repositorio</span>
          </button>
          <span style={{ fontWeight: 600 }}>
            {repo ? repo.model.projectName : "C4Atlas"}
          </span>
        </div>

        <div className="c4-topbar-group">
          <button
            type="button"
            className="c4-btn"
            aria-label="Alternar explorador"
            onClick={() => setShowExplorer((v) => !v)}
          >
            <PanelLeft size={14} />
          </button>

          <label htmlFor="theme-select" style={{ fontSize: 12 }}>
            Tema
          </label>
          <select
            id="theme-select"
            aria-label="Selector de tema"
            className="c4-select"
            value={themeMode}
            onChange={(e) => setThemeMode(e.target.value as ThemeMode)}
          >
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
            <option value="system">Sistema</option>
            <option value="high-contrast">Alto Contraste</option>
          </select>

          <label htmlFor="density-select" style={{ fontSize: 12 }}>
            Densidad
          </label>
          <select
            id="density-select"
            aria-label="Selector de densidad"
            className="c4-select"
            value={density}
            onChange={(e) => setDensity(e.target.value as DensityMode)}
          >
            <option value="compact">Compacta</option>
            <option value="standard">Estandar</option>
            <option value="comfortable">Comoda</option>
          </select>

          {activeTheme === "dark" ? <Moon size={14} /> : <Sun size={14} />}

          <button
            type="button"
            className="c4-btn"
            aria-label="Alternar inspector"
            onClick={() => setShowInspector((v) => !v)}
          >
            <PanelRight size={14} />
          </button>
        </div>
      </header>

      {errorMessage ? (
        <div role="alert" className="c4-error-banner">
          {errorMessage}
        </div>
      ) : null}

      <div className="c4-subheader">
        <BreadcrumbNav
          scopeStack={scopeStack}
          onNavigateRoot={() => setScopeStack([])}
          onNavigateToIndex={(idx) => setScopeStack((prev) => prev.slice(0, idx + 1))}
          onNavigateUp={handleNavigateUp}
        />

        {repo ? (
          <FilterBar
            filters={filters}
            availableTags={filterFacets.tags}
            availableTechnologies={filterFacets.technologies}
            availableTeams={filterFacets.teams}
            onChange={setFilters}
            onClear={handleClearFilters}
          />
        ) : (
          <span style={{ color: "var(--text-muted)", fontSize: 12 }}>Sin modelo cargado</span>
        )}
      </div>

      <main className="c4-workspace">
        {showExplorer ? (
          <aside className="c4-sidebar" aria-label="Explorador del modelo">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Explorador</div>
            {repo ? (
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                {repo.model.elements.map((el) => (
                  <li key={el.id}>
                    <button
                      type="button"
                      className="c4-explorer-btn"
                      onClick={() => setSelectedElement(el)}
                    >
                      {el.name} ({el.type})
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: "var(--text-muted)", margin: 0 }}>
                Abre un repositorio Git con c4atlas.yaml para explorar sus niveles.
              </p>
            )}
          </aside>
        ) : null}

        <section className="c4-canvas-host" aria-label="Lienzo C4">
          {repo ? (
            <C4Canvas
              nodes={nodes}
              edges={edges}
              selectedElementId={selectedElement?.id ?? null}
              hasActiveFilters={hasActiveFilters}
              onSelectElement={setSelectedElement}
              onDrillDown={handleDrillDown}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <div className="c4-empty-card">
              <h2 style={{ marginTop: 0, fontSize: 16 }}>Bienvenido a C4Atlas</h2>
              <p style={{ color: "var(--text-muted)" }}>
                Selecciona un repositorio local para visualizar su arquitectura C4.
              </p>
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                onClick={() => void handleOpenRepository()}
              >
                Abrir Repositorio
              </button>
            </div>
          )}
        </section>

        {showInspector ? (
          <aside className="c4-inspector" aria-label="Inspector de elemento">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Inspector</div>
            {selectedElement ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                <div>
                  <strong>Nombre:</strong> {selectedElement.name}
                </div>
                <div>
                  <strong>ID:</strong> {selectedElement.id}
                </div>
                <div>
                  <strong>Tipo:</strong> {selectedElement.type}
                </div>
                {selectedElement.technology ? (
                  <div>
                    <strong>Tecnologia:</strong> {selectedElement.technology}
                  </div>
                ) : null}
                {selectedElement.ownerTeam ? (
                  <div>
                    <strong>Equipo:</strong> {selectedElement.ownerTeam}
                  </div>
                ) : null}
                <div>
                  <strong>Sensibilidad:</strong> {selectedElement.sensitivity}
                </div>
                {selectedElement.tags.length > 0 ? (
                  <div>
                    <strong>Etiquetas:</strong> {selectedElement.tags.join(", ")}
                  </div>
                ) : null}
                {selectedElement.description ? (
                  <div>
                    <strong>Descripcion:</strong> {selectedElement.description}
                  </div>
                ) : null}
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)", margin: 0 }}>
                Selecciona un elemento para ver sus metadatos y dependencias.
              </p>
            )}
          </aside>
        ) : null}
      </main>

      <footer className="c4-statusbar">
        <span>{repo ? repo.projectRoot : "Listo"}</span>
        <span>
          {repo
            ? `LadybugDB: ${repo.nodesIndexed} nodos, ${repo.edgesIndexed} aristas`
            : "Tema: " + activeTheme}
        </span>
      </footer>
    </div>
  );
}
