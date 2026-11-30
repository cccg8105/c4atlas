import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import yaml from "js-yaml";
import {
  Code2,
  Download,
  FolderOpen,
  Moon,
  PanelLeft,
  PanelRight,
  Save,
  Sun
} from "lucide-react";
import type {
  C4Element,
  C4Model,
  DynamicSequenceDTO
} from "@c4atlas/core";
import type { DependencyDirection } from "@c4atlas/index";
import { BreadcrumbNav } from "./components/BreadcrumbNav.js";
import { C4Canvas } from "./components/C4Canvas.js";
import { CodeSidePanel } from "./components/CodeSidePanel.js";
import { DynamicFlowPlayer } from "./components/DynamicFlowPlayer.js";
import { ElementInspector } from "./components/ElementInspector.js";
import { ExportAndPrivacyDialog } from "./components/ExportAndPrivacyDialog.js";
import { FilterBar, type ActiveFilters } from "./components/FilterBar.js";
import {
  ImpactBanner,
  ImpactControls,
  type ImpactState
} from "./components/ImpactOverlay.js";
import {
  buildDynamicSequence,
  computeC4Layout,
  selectDynamicViewGraph,
  selectVisibleGraph,
  type C4NodeData,
  type ScopeEntry
} from "./layout/elk-layout.js";
import { editorReducer, INITIAL_EDITOR_STATE } from "./state/editor-fsm.js";
import type {
  C4AtlasDesktopApi,
  DensityMode,
  DesktopExportFormat,
  LoadedRepositoryDTO,
  McpStatusDTO,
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

function serializeForEditor(model: C4Model, format: "yaml" | "json"): string {
  if (format === "json") {
    return `${JSON.stringify(model, null, 2)}\n`;
  }
  return yaml.dump(model, { sortKeys: true, lineWidth: 120, noRefs: true });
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
  const [showCodePanel, setShowCodePanel] = useState(false);

  const [repo, setRepo] = useState<LoadedRepositoryDTO | null>(null);
  const [editor, dispatchEditor] = useReducer(editorReducer, INITIAL_EDITOR_STATE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [scopeStack, setScopeStack] = useState<ScopeEntry[]>([]);
  const [filters, setFilters] = useState<ActiveFilters>(EMPTY_FILTERS);
  const [matchingIds, setMatchingIds] = useState<Set<string> | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [nodes, setNodes] = useState<Node<C4NodeData>[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const [activeDynamicViewId, setActiveDynamicViewId] = useState<string>("");
  const [dynamicSequence, setDynamicSequence] = useState<DynamicSequenceDTO | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlayingFlow, setIsPlayingFlow] = useState(false);

  const [activeImpact, setActiveImpact] = useState<ImpactState | null>(null);
  const [isAnalyzingImpact, setIsAnalyzingImpact] = useState(false);

  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [lastExportSummary, setLastExportSummary] = useState<string | null>(null);
  const [mcpStatus, setMcpStatus] = useState<McpStatusDTO>({
    active: false,
    commandHint: ""
  });

  const activeModel = editor.draftModel ?? repo?.model ?? null;
  const activeFormat: "yaml" | "json" = repo?.filePath.endsWith(".json") ? "json" : "yaml";

  const selectedElement = useMemo(() => {
    if (!activeModel || !selectedElementId) return null;
    return activeModel.elements.find((el) => el.id === selectedElementId) ?? null;
  }, [activeModel, selectedElementId]);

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

  const dynamicViews = useMemo(() => {
    if (!activeModel) return [];
    return activeModel.views.filter((v) => v.type === "dynamic");
  }, [activeModel]);

  const filterFacets = useMemo(() => {
    if (!activeModel) {
      return { tags: [], technologies: [], teams: [] };
    }
    const tags = new Set<string>();
    const technologies = new Set<string>();
    const teams = new Set<string>();

    for (const el of activeModel.elements) {
      for (const t of el.tags) tags.add(t);
      if (el.technology) technologies.add(el.technology);
      if (el.ownerTeam) teams.add(el.ownerTeam);
    }

    return {
      tags: [...tags].sort((a, b) => a.localeCompare(b)),
      technologies: [...technologies].sort((a, b) => a.localeCompare(b)),
      teams: [...teams].sort((a, b) => a.localeCompare(b))
    };
  }, [activeModel]);

  useEffect(() => {
    if (!activeModel || !hasActiveFilters) {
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
            activeModel.elements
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
        baseIds = localFallbackFilter(activeModel, filters);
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
  }, [activeModel, filters, hasActiveFilters]);

  useEffect(() => {
    if (!activeModel || !activeDynamicViewId) {
      setDynamicSequence(null);
      setIsPlayingFlow(false);
      return;
    }

    const seq = buildDynamicSequence(activeModel, activeDynamicViewId);
    if (!seq) {
      setErrorMessage(`La vista dinamica '${activeDynamicViewId}' no existe en el modelo`);
      setActiveDynamicViewId("");
      setDynamicSequence(null);
      return;
    }
    setDynamicSequence(seq);
    setCurrentStepIndex(0);
    setIsPlayingFlow(false);
    setActiveImpact(null);
  }, [activeModel, activeDynamicViewId]);

  useEffect(() => {
    if (!activeModel) {
      setNodes([]);
      setEdges([]);
      return;
    }

    let cancelled = false;
    const { elements, relations, childCountById } = dynamicSequence
      ? selectDynamicViewGraph(activeModel, dynamicSequence)
      : selectVisibleGraph(activeModel, scopeStack, matchingIds);

    void computeC4Layout(elements, relations, childCountById).then((computed) => {
      if (!cancelled) {
        setNodes(computed.nodes);
        setEdges(computed.edges);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeModel, scopeStack, matchingIds, dynamicSequence]);

  const highlightData = useMemo(() => {
    if (dynamicSequence) {
      const step = dynamicSequence.orderedSteps[currentStepIndex];
      if (!step) {
        return { elementIds: null, edgeIds: null, dim: false };
      }
      return {
        elementIds: new Set<string>([step.sourceId, step.targetId]),
        edgeIds: new Set<string>([`step_${step.order}`]),
        dim: true
      };
    }

    if (activeImpact) {
      return {
        elementIds: new Set<string>([
          activeImpact.targetElementId,
          ...activeImpact.matchingElementIds
        ]),
        edgeIds: new Set<string>(activeImpact.relationIds),
        dim: true
      };
    }

    return { elementIds: null, edgeIds: null, dim: false };
  }, [dynamicSequence, currentStepIndex, activeImpact]);

  const handleSaveModel = useCallback(async () => {
    if (
      !repo ||
      !editor.draftModel ||
      editor.uiState === "Submitting" ||
      !editor.hasUnsavedChanges ||
      editor.syntaxError
    ) {
      return;
    }
    if (!window.c4atlasApi?.saveModel) {
      setErrorMessage("Guardado IPC no disponible en este entorno");
      return;
    }

    dispatchEditor({ type: "SUBMIT_START" });
    setErrorMessage(null);
    try {
      const saved = await window.c4atlasApi.saveModel(
        repo.projectRoot,
        editor.draftModel,
        repo.filePath
      );
      setRepo(saved);
      dispatchEditor({
        type: "SUBMIT_SUCCESS",
        model: saved.model,
        text: serializeForEditor(saved.model, activeFormat)
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      dispatchEditor({ type: "SUBMIT_ERROR", error: msg });
      setErrorMessage(msg);
    }
  }, [repo, editor, activeFormat]);

  useEffect(() => {
    const handleGlobalShortcuts = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void handleSaveModel();
      } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "e" && repo) {
        event.preventDefault();
        setShowExportDialog(true);
      }
    };
    window.addEventListener("keydown", handleGlobalShortcuts);
    return () => window.removeEventListener("keydown", handleGlobalShortcuts);
  }, [handleSaveModel, repo]);

  const handleRunExport = useCallback(
    async (options: {
      outputDir: string;
      formats: DesktopExportFormat[];
      excludeRestricted: boolean;
    }) => {
      if (!repo || !activeModel || !window.c4atlasApi?.runExport) {
        setErrorMessage("Exportacion IPC no disponible en este entorno");
        return;
      }
      setIsExporting(true);
      setErrorMessage(null);
      try {
        const res = await window.c4atlasApi.runExport({
          projectRoot: repo.projectRoot,
          model: activeModel,
          outputDir: options.outputDir,
          formats: options.formats,
          excludeRestricted: options.excludeRestricted
        });
        setLastExportSummary(
          `Exportados ${res.generatedPaths.length} archivos (${res.redactedCount} elementos redactados)`
        );
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : String(err));
      } finally {
        setIsExporting(false);
      }
    },
    [repo, activeModel]
  );

  const handleToggleMcp = useCallback(
    async (enable: boolean) => {
      if (!repo || !window.c4atlasApi?.toggleMcp) {
        return;
      }
      const next = await window.c4atlasApi.toggleMcp(repo.projectRoot, enable);
      setMcpStatus(next);
    },
    [repo]
  );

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
        const fmt: "yaml" | "json" = loaded.filePath.endsWith(".json") ? "json" : "yaml";
        dispatchEditor({
          type: "LOAD_SUCCESS",
          model: loaded.model,
          text: serializeForEditor(loaded.model, fmt)
        });
        setScopeStack([]);
        setFilters(EMPTY_FILTERS);
        setSelectedElementId(null);
        setActiveDynamicViewId("");
        setActiveImpact(null);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  };

  const handleUpdateElement = useCallback(
    (updated: C4Element) => {
      if (!activeModel) return;
      const nextModel: C4Model = {
        ...activeModel,
        elements: activeModel.elements.map((el) => (el.id === updated.id ? updated : el))
      };
      dispatchEditor({
        type: "EDIT_MODEL",
        model: nextModel,
        text: serializeForEditor(nextModel, activeFormat)
      });
    },
    [activeModel, activeFormat]
  );

  const handleAddElement = useCallback(() => {
    if (!activeModel) return;
    const newId = `element_${Date.now()}`;
    const newEl: C4Element = {
      id: newId,
      type: "SoftwareSystem",
      name: "Nuevo Elemento",
      tags: [],
      external: false,
      sensitivity: "internal"
    };
    const nextModel: C4Model = {
      ...activeModel,
      elements: [...activeModel.elements, newEl]
    };
    setSelectedElementId(newId);
    dispatchEditor({
      type: "EDIT_MODEL",
      model: nextModel,
      text: serializeForEditor(nextModel, activeFormat)
    });
  }, [activeModel, activeFormat]);

  const handleDeleteElement = useCallback(
    (elementId: string) => {
      if (!activeModel) return;
      const nextModel: C4Model = {
        ...activeModel,
        elements: activeModel.elements.filter((el) => el.id !== elementId),
        relations: activeModel.relations.filter(
          (r) => r.sourceId !== elementId && r.targetId !== elementId
        )
      };
      if (selectedElementId === elementId) {
        setSelectedElementId(null);
      }
      dispatchEditor({
        type: "EDIT_MODEL",
        model: nextModel,
        text: serializeForEditor(nextModel, activeFormat)
      });
    },
    [activeModel, activeFormat, selectedElementId]
  );

  const handleCodeChange = useCallback(
    (nextText: string) => {
      try {
        const parsed =
          activeFormat === "json"
            ? (JSON.parse(nextText) as C4Model)
            : (yaml.load(nextText) as C4Model);
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.elements)) {
          dispatchEditor({
            type: "EDIT_TEXT",
            text: nextText,
            parsedModel: null,
            syntaxError: "El documento debe contener projectName y elements[]"
          });
          return;
        }
        dispatchEditor({
          type: "EDIT_TEXT",
          text: nextText,
          parsedModel: parsed,
          syntaxError: null
        });
      } catch (err) {
        dispatchEditor({
          type: "EDIT_TEXT",
          text: nextText,
          parsedModel: null,
          syntaxError: err instanceof Error ? err.message : String(err)
        });
      }
    },
    [activeFormat]
  );

  const handleAnalyzeImpact = useCallback(
    async (elementId: string, elementName: string, direction: DependencyDirection) => {
      if (!window.c4atlasApi?.queryDependencies) {
        setErrorMessage("Consulta de impacto Cypher no disponible sin puente IPC");
        return;
      }
      setIsAnalyzingImpact(true);
      setErrorMessage(null);
      try {
        const res = await window.c4atlasApi.queryDependencies({
          targetElementId: elementId,
          direction,
          maxDepth: 5
        });
        setActiveDynamicViewId("");
        setActiveImpact({
          targetElementId: elementId,
          targetName: elementName,
          direction,
          matchingElementIds: res.matchingElementIds,
          relationIds: res.relationIds
        });
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : String(err));
      } finally {
        setIsAnalyzingImpact(false);
      }
    },
    []
  );

  const handleDrillDown = useCallback((element: C4Element) => {
    setFilters(EMPTY_FILTERS);
    setActiveDynamicViewId("");
    setActiveImpact(null);
    setSelectedElementId(element.id);
    setScopeStack((prev) => [...prev, { elementId: element.id, label: element.name }]);
  }, []);

  const handleNavigateUp = useCallback(() => {
    setScopeStack((prev) => prev.slice(0, -1));
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const displayedError = errorMessage ?? editor.submitError;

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
            {activeModel ? activeModel.projectName : "C4Atlas"}
          </span>

          {editor.hasUnsavedChanges ? (
            <span className="c4-dirty-badge" data-testid="dirty-indicator">
              Sin guardar
            </span>
          ) : null}

          {repo ? (
            <button
              type="button"
              className="c4-btn"
              aria-label="Guardar modelo"
              disabled={
                !editor.hasUnsavedChanges ||
                editor.uiState === "Submitting" ||
                Boolean(editor.syntaxError)
              }
              onClick={() => void handleSaveModel()}
            >
              <Save size={14} />
              <span>{editor.uiState === "Submitting" ? "Guardando..." : "Guardar"}</span>
            </button>
          ) : null}

          {dynamicViews.length > 0 ? (
            <select
              aria-label="Selector de flujo dinamico"
              className="c4-select"
              value={activeDynamicViewId}
              onChange={(e) => setActiveDynamicViewId(e.target.value)}
            >
              <option value="">Vista: Estructural</option>
              {dynamicViews.map((v) => (
                <option key={v.id} value={v.id}>
                  Flujo: {v.title}
                </option>
              ))}
            </select>
          ) : null}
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

          {repo ? (
            <>
              <button
                type="button"
                className="c4-btn"
                aria-label="Exportar y control MCP"
                onClick={() => setShowExportDialog(true)}
              >
                <Download size={14} />
                <span>Exportar / IA</span>
              </button>
              <button
                type="button"
                className="c4-btn"
                aria-label="Alternar editor de codigo"
                onClick={() => setShowCodePanel((v) => !v)}
              >
                <Code2 size={14} />
                <span>Codigo</span>
              </button>
            </>
          ) : null}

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

      {displayedError ? (
        <div role="alert" className="c4-error-banner">
          {displayedError}
        </div>
      ) : null}

      <div className="c4-subheader">
        <BreadcrumbNav
          scopeStack={scopeStack}
          onNavigateRoot={() => setScopeStack([])}
          onNavigateToIndex={(idx) => setScopeStack((prev) => prev.slice(0, idx + 1))}
          onNavigateUp={handleNavigateUp}
        />

        {activeModel ? (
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
            {activeModel ? (
              <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                {activeModel.elements.map((el) => (
                  <li key={el.id}>
                    <button
                      type="button"
                      className="c4-explorer-btn"
                      onClick={() => setSelectedElementId(el.id)}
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
          {activeImpact ? (
            <ImpactBanner impact={activeImpact} onClear={() => setActiveImpact(null)} />
          ) : null}

          {activeModel ? (
            <C4Canvas
              nodes={nodes}
              edges={edges}
              selectedElementId={selectedElementId}
              hasActiveFilters={hasActiveFilters}
              highlightedElementIds={highlightData.elementIds}
              highlightedEdgeIds={highlightData.edgeIds}
              dimUnrelated={highlightData.dim}
              onSelectElement={(el) => setSelectedElementId(el?.id ?? null)}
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

          {dynamicSequence ? (
            <DynamicFlowPlayer
              sequence={dynamicSequence}
              currentStepIndex={currentStepIndex}
              isPlaying={isPlayingFlow}
              onStepChange={setCurrentStepIndex}
              onTogglePlay={() => setIsPlayingFlow((v) => !v)}
              onStop={() => setActiveDynamicViewId("")}
            />
          ) : null}
        </section>

        {showCodePanel && repo ? (
          <CodeSidePanel
            value={editor.draftText}
            format={activeFormat}
            theme={activeTheme}
            syntaxError={editor.syntaxError}
            disabled={editor.uiState === "Submitting"}
            onChange={handleCodeChange}
          />
        ) : null}

        {showInspector ? (
          <ElementInspector
            selectedElement={selectedElement}
            activeImpact={activeImpact}
            isAnalyzingImpact={isAnalyzingImpact}
            disabled={editor.uiState === "Submitting" || !activeModel}
            onUpdateElement={handleUpdateElement}
            onDeleteElement={handleDeleteElement}
            onAddElement={handleAddElement}
            onAnalyzeImpact={(id, name, dir) => void handleAnalyzeImpact(id, name, dir)}
            onClearImpact={() => setActiveImpact(null)}
          />
        ) : null}
      </main>

      {editor.uiState === "ConfirmingClose" && repo ? (
        <div className="c4-modal-backdrop" role="dialog" aria-label="Cambios sin guardar">
          <div className="c4-modal-card">
            <strong>Tienes cambios sin guardar</strong>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
              ¿Deseas guardar los cambios antes de cerrar?
            </p>
            <div className="c4-modal-actions">
              <button
                type="button"
                className="c4-btn"
                onClick={() => dispatchEditor({ type: "CANCEL_CLOSE" })}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-danger"
                onClick={() =>
                  dispatchEditor({
                    type: "DISCARD_CHANGES",
                    model: repo.model,
                    text: serializeForEditor(repo.model, activeFormat)
                  })
                }
              >
                Descartar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                onClick={() => void handleSaveModel()}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showExportDialog && repo ? (
        <ExportAndPrivacyDialog
          projectRoot={repo.projectRoot}
          mcpStatus={mcpStatus}
          isExporting={isExporting}
          lastExportSummary={lastExportSummary}
          onExport={(opts) => void handleRunExport(opts)}
          onToggleMcp={(enable) => void handleToggleMcp(enable)}
          onClose={() => setShowExportDialog(false)}
        />
      ) : null}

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
