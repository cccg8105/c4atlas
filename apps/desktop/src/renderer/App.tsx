import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import type { Edge, Node } from "@xyflow/react";
import yaml from "js-yaml";
import {
  Code2,
  Download,
  FolderOpen,
  FolderPlus,
  Layers,
  Moon,
  PanelLeft,
  PanelRight,
  Plus,
  Save,
  Sun
} from "lucide-react";
import type {
  C4Element,
  C4ElementType,
  C4Model,
  C4Relation,
  C4View,
  C4ViewType,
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

function slugifyLocal(raw: string, fallback: string): string {
  const normalized = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized.length > 0 ? normalized : fallback;
}

function nextUniqueId(base: string, existingIds: ReadonlySet<string>): string {
  if (!existingIds.has(base)) return base;
  let suffix = 2;
  while (existingIds.has(`${base}-${suffix}`)) {
    suffix += 1;
  }
  return `${base}-${suffix}`;
}

interface CascadeRemovalPreview {
  target: C4Element;
  descendants: C4Element[];
  affectedViews: C4View[];
  affectedRelationIds: string[];
}

function collectCascadePreview(
  model: C4Model,
  elementId: string
): CascadeRemovalPreview | null {
  const target = model.elements.find((el) => el.id === elementId);
  if (!target) return null;

  const childrenByParent = new Map<string, string[]>();
  for (const el of model.elements) {
    if (!el.parentId) continue;
    const list = childrenByParent.get(el.parentId) ?? [];
    list.push(el.id);
    childrenByParent.set(el.parentId, list);
  }

  const subtreeSet = new Set<string>();
  const queue = [elementId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    if (subtreeSet.has(current)) continue;
    subtreeSet.add(current);
    for (const childId of childrenByParent.get(current) ?? []) {
      if (!subtreeSet.has(childId)) queue.push(childId);
    }
  }

  const descendants = model.elements.filter(
    (el) => el.id !== elementId && subtreeSet.has(el.id)
  );
  const affectedViews = model.views.filter(
    (v) => v.scopeElementId !== undefined && subtreeSet.has(v.scopeElementId)
  );
  const affectedRelationIds = model.relations
    .filter((rel) => subtreeSet.has(rel.sourceId) || subtreeSet.has(rel.targetId))
    .map((rel) => rel.id);

  return { target, descendants, affectedViews, affectedRelationIds };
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

  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState("Mi Sistema");
  const [showNewRelationDialog, setShowNewRelationDialog] = useState(false);
  const [newRelSourceId, setNewRelSourceId] = useState("");
  const [newRelTargetId, setNewRelTargetId] = useState("");
  const [newRelDescription, setNewRelDescription] = useState("Usa");
  const [showNewViewDialog, setShowNewViewDialog] = useState(false);
  const [newViewType, setNewViewType] = useState<C4ViewType>("context");
  const [newViewTitle, setNewViewTitle] = useState("");
  const [newViewScopeId, setNewViewScopeId] = useState("");
  const [pendingCascadeDelete, setPendingCascadeDelete] =
    useState<CascadeRemovalPreview | null>(null);

  const activeModel = editor.draftModel ?? repo?.model ?? null;
  const activeFormat: "yaml" | "json" = repo?.filePath.endsWith(".json") ? "json" : "yaml";

  const activeLevel: C4ViewType = useMemo(() => {
    if (activeDynamicViewId) return "dynamic";
    if (scopeStack.length === 0 || !activeModel) return "context";
    const currentId = scopeStack[scopeStack.length - 1]?.elementId;
    const scopeEl = activeModel.elements.find((el) => el.id === currentId);
    if (!scopeEl) return "context";
    if (scopeEl.type === "SoftwareSystem") return "container";
    if (scopeEl.type === "Container") return "component";
    if (scopeEl.type === "DeploymentNode") return "deployment";
    return "context";
  }, [activeDynamicViewId, scopeStack, activeModel]);

  const currentScopeElementId =
    scopeStack.length > 0 ? scopeStack[scopeStack.length - 1]?.elementId : undefined;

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

  const handleCreateProject = async () => {
    setErrorMessage(null);
    const trimmedName = newProjectName.trim() || "Mi Sistema";
    if (!window.c4atlasApi?.createProject) {
      setErrorMessage("Puente IPC de creacion de proyecto no disponible en este entorno");
      return;
    }
    try {
      const created = await window.c4atlasApi.createProject(trimmedName);
      if (created) {
        setShowNewProjectDialog(false);
        setRepo(created);
        const fmt: "yaml" | "json" = created.filePath.endsWith(".json") ? "json" : "yaml";
        dispatchEditor({
          type: "LOAD_SUCCESS",
          model: created.model,
          text: serializeForEditor(created.model, fmt)
        });
        setScopeStack([]);
        setFilters(EMPTY_FILTERS);
        setSelectedElementId(created.model.elements[0]?.id ?? null);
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

  const handleAddElementByType = useCallback(
    (type: C4ElementType = "SoftwareSystem") => {
      if (!activeModel) return;
      const existingIds = new Set(activeModel.elements.map((e) => e.id));
      const defaultLabels: Record<C4ElementType, string> = {
        Person: "Nueva Persona",
        SoftwareSystem: "Nuevo Sistema",
        Container: "Nuevo Contenedor",
        Component: "Nuevo Componente",
        DeploymentNode: "Nuevo Nodo"
      };
      const defaultName = defaultLabels[type];
      const newId = nextUniqueId(slugifyLocal(defaultName, type.toLowerCase()), existingIds);
      const parentId =
        type === "Container" || type === "Component" ? currentScopeElementId : undefined;
      const newEl: C4Element = {
        id: newId,
        type,
        name: defaultName,
        parentId,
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
    },
    [activeModel, activeFormat, currentScopeElementId]
  );

  const handleAddElement = useCallback(() => {
    const defaultByLevel: Record<C4ViewType, C4ElementType> = {
      context: "SoftwareSystem",
      container: "Container",
      component: "Component",
      deployment: "DeploymentNode",
      dynamic: "SoftwareSystem"
    };
    handleAddElementByType(defaultByLevel[activeLevel]);
  }, [activeLevel, handleAddElementByType]);

  const handleCreateRelation = useCallback(() => {
    if (!activeModel || !newRelSourceId || !newRelTargetId || !newRelDescription.trim()) {
      return;
    }
    const existingIds = new Set(activeModel.relations.map((r) => r.id));
    const newId = nextUniqueId(
      slugifyLocal(`${newRelSourceId}-to-${newRelTargetId}`, "rel"),
      existingIds
    );
    const newRel: C4Relation = {
      id: newId,
      sourceId: newRelSourceId,
      targetId: newRelTargetId,
      description: newRelDescription.trim(),
      tags: [],
      sensitivity: "internal"
    };
    const nextModel: C4Model = {
      ...activeModel,
      relations: [...activeModel.relations, newRel]
    };
    setShowNewRelationDialog(false);
    dispatchEditor({
      type: "EDIT_MODEL",
      model: nextModel,
      text: serializeForEditor(nextModel, activeFormat)
    });
  }, [activeModel, activeFormat, newRelDescription, newRelSourceId, newRelTargetId]);

  const handleConnectNodes = useCallback(
    (sourceId: string, targetId: string) => {
      if (!activeModel || sourceId === targetId) return;
      const existingIds = new Set(activeModel.relations.map((r) => r.id));
      const newId = nextUniqueId(slugifyLocal(`${sourceId}-to-${targetId}`, "rel"), existingIds);
      const newRel: C4Relation = {
        id: newId,
        sourceId,
        targetId,
        description: "Usa",
        tags: [],
        sensitivity: "internal"
      };
      const nextModel: C4Model = {
        ...activeModel,
        relations: [...activeModel.relations, newRel]
      };
      dispatchEditor({
        type: "EDIT_MODEL",
        model: nextModel,
        text: serializeForEditor(nextModel, activeFormat)
      });
    },
    [activeModel, activeFormat]
  );

  const handleCreateView = useCallback(() => {
    if (!activeModel || !newViewTitle.trim()) return;
    const existingIds = new Set(activeModel.views.map((v) => v.id));
    const viewId = nextUniqueId(
      slugifyLocal(`${newViewType}-${newViewTitle}`, "view"),
      existingIds
    );
    const createdView: C4View = {
      id: viewId,
      title: newViewTitle.trim(),
      type: newViewType,
      scopeElementId: newViewScopeId || undefined,
      includeTags: [],
      excludeTags: [],
      steps: []
    };
    const nextModel: C4Model = {
      ...activeModel,
      views: [...activeModel.views, createdView]
    };
    setShowNewViewDialog(false);
    setNewViewTitle("");
    dispatchEditor({
      type: "EDIT_MODEL",
      model: nextModel,
      text: serializeForEditor(nextModel, activeFormat)
    });

    if (newViewType === "dynamic") {
      setActiveDynamicViewId(viewId);
    } else if (newViewScopeId) {
      const targetScope = activeModel.elements.find((el) => el.id === newViewScopeId);
      if (targetScope) {
        setActiveDynamicViewId("");
        setScopeStack([{ elementId: targetScope.id, label: targetScope.name }]);
      }
    } else {
      setActiveDynamicViewId("");
      setScopeStack([]);
    }
  }, [activeModel, activeFormat, newViewScopeId, newViewTitle, newViewType]);

  const applyCascadeDeletion = useCallback(
    (preview: CascadeRemovalPreview) => {
      if (!activeModel) return;
      const removedElementSet = new Set<string>([
        preview.target.id,
        ...preview.descendants.map((d) => d.id)
      ]);
      const removedViewSet = new Set<string>(preview.affectedViews.map((v) => v.id));
      const removedRelSet = new Set<string>(preview.affectedRelationIds);

      const nextModel: C4Model = {
        ...activeModel,
        elements: activeModel.elements.filter((el) => !removedElementSet.has(el.id)),
        relations: activeModel.relations.filter((r) => !removedRelSet.has(r.id)),
        views: activeModel.views.filter((v) => !removedViewSet.has(v.id))
      };
      if (selectedElementId && removedElementSet.has(selectedElementId)) {
        setSelectedElementId(null);
      }
      setPendingCascadeDelete(null);
      dispatchEditor({
        type: "EDIT_MODEL",
        model: nextModel,
        text: serializeForEditor(nextModel, activeFormat)
      });
    },
    [activeModel, activeFormat, selectedElementId]
  );

  const handleDeleteElement = useCallback(
    (elementId: string) => {
      if (!activeModel) return;
      const preview = collectCascadePreview(activeModel, elementId);
      if (!preview) return;

      if (preview.descendants.length > 0 || preview.affectedViews.length > 0) {
        setPendingCascadeDelete(preview);
        return;
      }

      applyCascadeDeletion(preview);
    },
    [activeModel, applyCascadeDeletion]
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

  const handleDrillDown = useCallback(
    (element: C4Element) => {
      if (
        activeModel &&
        (element.type === "SoftwareSystem" || element.type === "Container")
      ) {
        const expectedType: C4ViewType =
          element.type === "SoftwareSystem" ? "container" : "component";
        const hasChildView = activeModel.views.some(
          (v) => v.type === expectedType && v.scopeElementId === element.id
        );
        if (!hasChildView) {
          const existingIds = new Set(activeModel.views.map((v) => v.id));
          const viewId = nextUniqueId(
            slugifyLocal(`${expectedType}-${element.id}`, "view"),
            existingIds
          );
          const label = expectedType === "container" ? "Contenedores" : "Componentes";
          const nextModel: C4Model = {
            ...activeModel,
            views: [
              ...activeModel.views,
              {
                id: viewId,
                title: `${label} - ${element.name}`,
                type: expectedType,
                scopeElementId: element.id,
                includeTags: [],
                excludeTags: [],
                steps: []
              }
            ]
          };
          dispatchEditor({
            type: "EDIT_MODEL",
            model: nextModel,
            text: serializeForEditor(nextModel, activeFormat)
          });
        }
      }
      setFilters(EMPTY_FILTERS);
      setActiveDynamicViewId("");
      setActiveImpact(null);
      setSelectedElementId(element.id);
      setScopeStack((prev) => [...prev, { elementId: element.id, label: element.name }]);
    },
    [activeFormat, activeModel]
  );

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
          <button
            type="button"
            className="c4-btn"
            aria-label="Nuevo Proyecto / Diagrama"
            onClick={() => setShowNewProjectDialog(true)}
          >
            <FolderPlus size={14} />
            <span>Nuevo Proyecto / Diagrama</span>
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
          <>
            <div
              className="c4-topbar-group"
              role="toolbar"
              aria-label="Creacion contextual C4"
            >
              {activeLevel === "context" ? (
                <>
                  <button
                    type="button"
                    className="c4-btn"
                    onClick={() => handleAddElementByType("Person")}
                  >
                    <Plus size={13} />
                    <span>Persona</span>
                  </button>
                  <button
                    type="button"
                    className="c4-btn"
                    onClick={() => handleAddElementByType("SoftwareSystem")}
                  >
                    <Plus size={13} />
                    <span>Sistema</span>
                  </button>
                </>
              ) : null}

              {activeLevel === "container" ? (
                <button
                  type="button"
                  className="c4-btn"
                  onClick={() => handleAddElementByType("Container")}
                >
                  <Plus size={13} />
                  <span>Contenedor</span>
                </button>
              ) : null}

              {activeLevel === "component" ? (
                <button
                  type="button"
                  className="c4-btn"
                  onClick={() => handleAddElementByType("Component")}
                >
                  <Plus size={13} />
                  <span>Componente</span>
                </button>
              ) : null}

              {activeLevel === "deployment" ? (
                <button
                  type="button"
                  className="c4-btn"
                  onClick={() => handleAddElementByType("DeploymentNode")}
                >
                  <Plus size={13} />
                  <span>Nodo Despliegue</span>
                </button>
              ) : null}

              {activeModel.elements.length >= 2 ? (
                <button
                  type="button"
                  className="c4-btn"
                  onClick={() => {
                    setNewRelSourceId(
                      selectedElementId ?? activeModel.elements[0]?.id ?? ""
                    );
                    setNewRelTargetId(
                      activeModel.elements.find((e) => e.id !== selectedElementId)?.id ??
                        activeModel.elements[1]?.id ??
                        ""
                    );
                    setNewRelDescription("Usa");
                    setShowNewRelationDialog(true);
                  }}
                >
                  <Plus size={13} />
                  <span>Relacion</span>
                </button>
              ) : null}

              <button
                type="button"
                className="c4-btn"
                onClick={() => {
                  setNewViewType(activeLevel);
                  setNewViewTitle("");
                  setNewViewScopeId(currentScopeElementId ?? "");
                  setShowNewViewDialog(true);
                }}
              >
                <Layers size={13} />
                <span>+ Nueva Vista</span>
              </button>
            </div>

            <FilterBar
              filters={filters}
              availableTags={filterFacets.tags}
              availableTechnologies={filterFacets.technologies}
              availableTeams={filterFacets.teams}
              onChange={setFilters}
              onClear={handleClearFilters}
            />
          </>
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
              colorMode={activeTheme === "light" ? "light" : "dark"}
              highlightedElementIds={highlightData.elementIds}
              highlightedEdgeIds={highlightData.edgeIds}
              dimUnrelated={highlightData.dim}
              onSelectElement={(el) => setSelectedElementId(el?.id ?? null)}
              onDrillDown={handleDrillDown}
              onConnectNodes={handleConnectNodes}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <div className="c4-empty-card">
              <h2 style={{ marginTop: 0, fontSize: 16 }}>Bienvenido a C4Atlas</h2>
              <p style={{ color: "var(--text-muted)" }}>
                Selecciona un repositorio local o crea un diagrama nuevo desde cero.
              </p>
              <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                <button
                  type="button"
                  className="c4-btn c4-btn-primary"
                  onClick={() => void handleOpenRepository()}
                >
                  Abrir Repositorio
                </button>
                <button
                  type="button"
                  className="c4-btn"
                  onClick={() => setShowNewProjectDialog(true)}
                >
                  Nuevo Proyecto / Diagrama
                </button>
              </div>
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
            availableParents={activeModel?.elements ?? []}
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

      {showNewProjectDialog ? (
        <div className="c4-modal-backdrop" role="dialog" aria-label="Nuevo Proyecto C4">
          <div className="c4-modal-card">
            <strong>Nuevo Proyecto / Diagrama</strong>
            <div className="c4-field">
              <label htmlFor="new-project-name">Nombre del proyecto</label>
              <input
                id="new-project-name"
                type="text"
                className="c4-field-input"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
              />
            </div>
            <div className="c4-modal-actions">
              <button
                type="button"
                className="c4-btn"
                onClick={() => setShowNewProjectDialog(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                onClick={() => void handleCreateProject()}
              >
                Seleccionar carpeta y crear
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showNewRelationDialog && activeModel ? (
        <div className="c4-modal-backdrop" role="dialog" aria-label="Nueva Relacion C4">
          <div className="c4-modal-card">
            <strong>Nueva Relacion</strong>
            <div className="c4-field">
              <label htmlFor="new-rel-source">Origen</label>
              <select
                id="new-rel-source"
                className="c4-select"
                value={newRelSourceId}
                onChange={(e) => setNewRelSourceId(e.target.value)}
              >
                {activeModel.elements.map((el) => (
                  <option key={el.id} value={el.id}>
                    {el.name} ({el.type})
                  </option>
                ))}
              </select>
            </div>
            <div className="c4-field">
              <label htmlFor="new-rel-target">Destino</label>
              <select
                id="new-rel-target"
                className="c4-select"
                value={newRelTargetId}
                onChange={(e) => setNewRelTargetId(e.target.value)}
              >
                {activeModel.elements.map((el) => (
                  <option key={el.id} value={el.id}>
                    {el.name} ({el.type})
                  </option>
                ))}
              </select>
            </div>
            <div className="c4-field">
              <label htmlFor="new-rel-desc">Descripcion</label>
              <input
                id="new-rel-desc"
                type="text"
                className="c4-field-input"
                value={newRelDescription}
                onChange={(e) => setNewRelDescription(e.target.value)}
              />
            </div>
            <div className="c4-modal-actions">
              <button
                type="button"
                className="c4-btn"
                onClick={() => setShowNewRelationDialog(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                disabled={!newRelSourceId || !newRelTargetId || !newRelDescription.trim()}
                onClick={handleCreateRelation}
              >
                Crear relacion
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {showNewViewDialog && activeModel ? (
        <div className="c4-modal-backdrop" role="dialog" aria-label="Nueva Vista C4">
          <div className="c4-modal-card">
            <strong>Nueva Vista C4</strong>
            <div className="c4-field">
              <label htmlFor="new-view-type">Nivel / Tipo</label>
              <select
                id="new-view-type"
                className="c4-select"
                value={newViewType}
                onChange={(e) => setNewViewType(e.target.value as C4ViewType)}
              >
                <option value="context">Contexto (context)</option>
                <option value="container">Contenedor (container)</option>
                <option value="component">Componente (component)</option>
                <option value="dynamic">Flujo Dinamico (dynamic)</option>
                <option value="deployment">Despliegue (deployment)</option>
              </select>
            </div>
            <div className="c4-field">
              <label htmlFor="new-view-title">Titulo de la vista</label>
              <input
                id="new-view-title"
                type="text"
                className="c4-field-input"
                value={newViewTitle}
                onChange={(e) => setNewViewTitle(e.target.value)}
              />
            </div>
            <div className="c4-field">
              <label htmlFor="new-view-scope">Elemento alcance (opcional)</label>
              <select
                id="new-view-scope"
                className="c4-select"
                value={newViewScopeId}
                onChange={(e) => setNewViewScopeId(e.target.value)}
              >
                <option value="">Global / Sin scope</option>
                {activeModel.elements
                  .filter(
                    (el) => el.type === "SoftwareSystem" || el.type === "Container"
                  )
                  .map((el) => (
                    <option key={el.id} value={el.id}>
                      {el.name} ({el.type})
                    </option>
                  ))}
              </select>
            </div>
            <div className="c4-modal-actions">
              <button
                type="button"
                className="c4-btn"
                onClick={() => setShowNewViewDialog(false)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                disabled={!newViewTitle.trim()}
                onClick={handleCreateView}
              >
                Crear vista
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pendingCascadeDelete ? (
        <div
          className="c4-modal-backdrop"
          role="dialog"
          aria-label="Confirmar eliminacion en cascada"
        >
          <div className="c4-modal-card">
            <strong>Confirmar eliminacion de {pendingCascadeDelete.target.name}</strong>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
              Esta accion tambien eliminara los siguientes componentes hijos y vistas asociadas:
            </p>
            {pendingCascadeDelete.descendants.length > 0 ? (
              <ul style={{ margin: "4px 0", paddingLeft: 18, fontSize: 12 }}>
                {pendingCascadeDelete.descendants.map((child) => (
                  <li key={child.id}>
                    {child.name} ({child.type})
                  </li>
                ))}
              </ul>
            ) : null}
            {pendingCascadeDelete.affectedViews.length > 0 ? (
              <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
                Vistas afectadas:{" "}
                {pendingCascadeDelete.affectedViews.map((v) => v.title).join(", ")}
              </p>
            ) : null}
            <div className="c4-modal-actions">
              <button
                type="button"
                className="c4-btn"
                onClick={() => setPendingCascadeDelete(null)}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="c4-btn c4-btn-danger"
                onClick={() => applyCascadeDeletion(pendingCascadeDelete)}
              >
                Confirmar eliminacion
              </button>
            </div>
          </div>
        </div>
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
