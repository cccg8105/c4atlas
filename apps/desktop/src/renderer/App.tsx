import { useEffect, useState } from "react";
import { FolderOpen, Layers, Moon, PanelLeft, PanelRight, Sun } from "lucide-react";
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

export function resolveEffectiveTheme(
  mode: ThemeMode,
  systemTheme: ResolvedTheme = "light"
): ResolvedTheme {
  if (mode === "system") {
    return systemTheme;
  }
  return mode;
}

export function App() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");
  const [density, setDensity] = useState<DensityMode>("standard");
  const [showExplorer, setShowExplorer] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [repo, setRepo] = useState<LoadedRepositoryDTO | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!window.c4atlasApi) {
      return;
    }
    void window.c4atlasApi.getSystemTheme().then(setSystemTheme).catch(() => {});
  }, []);

  const activeTheme = resolveEffectiveTheme(themeMode, systemTheme);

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
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    }
  };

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
        <div className="c4-topbar-group">
          <Layers size={14} />
          <span>Contexto</span>
        </div>
        <span style={{ color: "var(--text-muted)", fontSize: 12 }}>
          {repo ? `${repo.model.views.length} vistas disponibles` : "Sin modelo cargado"}
        </span>
      </div>

      <main className="c4-workspace">
        {showExplorer ? (
          <aside className="c4-sidebar" aria-label="Explorador del modelo">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Explorador</div>
            {repo ? (
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {repo.model.elements.map((el) => (
                  <li key={el.id} style={{ lineHeight: "var(--row-height)" }}>
                    {el.name} ({el.type})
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
          <div className="c4-empty-card">
            <h2 style={{ marginTop: 0, fontSize: 16 }}>
              {repo ? `Modelo ${repo.model.projectName} cargado` : "Bienvenido a C4Atlas"}
            </h2>
            <p style={{ color: "var(--text-muted)" }}>
              {repo
                ? `${repo.nodesIndexed} nodos y ${repo.edgesIndexed} aristas indexadas en LadybugDB.`
                : "Selecciona un repositorio local para visualizar su arquitectura C4."}
            </p>
            {!repo ? (
              <button
                type="button"
                className="c4-btn c4-btn-primary"
                onClick={() => void handleOpenRepository()}
              >
                Abrir Repositorio
              </button>
            ) : null}
          </div>
        </section>

        {showInspector ? (
          <aside className="c4-inspector" aria-label="Inspector de elemento">
            <div style={{ fontWeight: 600, marginBottom: 8 }}>Inspector</div>
            <p style={{ color: "var(--text-muted)", margin: 0 }}>
              Selecciona un elemento para ver sus metadatos y dependencias.
            </p>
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
