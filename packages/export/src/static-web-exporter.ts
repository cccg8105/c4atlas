import type { C4Element, C4Model, C4Relation, C4View } from "@c4atlas/core";
import { resolveViewGraph, selectViewsForExport } from "./view-filter.js";

export interface StaticWebExportOptions {
  title?: string;
  viewIds?: string[];
  excludeRestricted?: boolean;
}

export interface StaticWebBundle {
  html: string;
  viewCount: number;
  elementCount: number;
}

interface StaticViewPayload {
  id: string;
  title: string;
  type: C4View["type"];
  scopeElementId?: string;
  elements: C4Element[];
  relations: C4Relation[];
  steps: C4View["steps"];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function serializePayload(payload: unknown): string {
  return JSON.stringify(payload).replaceAll("<", "\\u003c");
}

function isRestricted(tags: readonly string[]): boolean {
  return tags.some((t) => t.toLowerCase() === "restricted");
}

/**
 * Compila un modelo C4 a un bundle HTML + JS + CSS 100% autocontenido
 * apto para GitHub Pages / GitLab Pages sin backend.
 */
export function exportModelToStaticWeb(
  model: C4Model,
  options: StaticWebExportOptions = {}
): StaticWebBundle {
  const excludeRestricted = options.excludeRestricted ?? true;
  const pageTitle = options.title?.trim() || "c4atlas - Static Architecture Portal";
  const views = selectViewsForExport(model, options.viewIds);

  const sanitizedModel: C4Model = excludeRestricted
    ? {
        ...model,
        elements: model.elements.filter((el) => !isRestricted(el.tags)),
        relations: model.relations.filter((rel) => !isRestricted(rel.tags))
      }
    : model;

  const viewPayloads: StaticViewPayload[] = views.map((view) => {
    const graph = resolveViewGraph(sanitizedModel, view);
    return {
      id: view.id,
      title: view.title,
      type: view.type,
      scopeElementId: view.scopeElementId,
      elements: graph.elements,
      relations: graph.relations,
      steps: view.steps
    };
  });

  const uniqueElementIds = new Set<string>();
  for (const vp of viewPayloads) {
    for (const el of vp.elements) {
      uniqueElementIds.add(el.id);
    }
  }

  const dataJson = serializePayload({
    title: pageTitle,
    views: viewPayloads
  });

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(pageTitle)}</title>
  <style>
    :root {
      --bg: #0f172a;
      --panel: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #38bdf8;
    }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); }
    header { padding: 16px 24px; border-bottom: 1px solid var(--border); display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; }
    main { display: grid; grid-template-columns: 280px 1fr; min-height: calc(100vh - 65px); }
    aside { border-right: 1px solid var(--border); padding: 16px; background: var(--panel); display: flex; flex-direction: column; gap: 16px; }
    section.canvas { padding: 20px; display: flex; flex-direction: column; gap: 16px; }
    .controls { display: flex; flex-wrap: wrap; gap: 8px; }
    input, select, button { background: var(--bg); color: var(--text); border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; font-size: 13px; }
    button { cursor: pointer; }
    button.active { border-color: var(--accent); color: var(--accent); }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
    .card { background: var(--panel); border: 1px solid var(--border); border-radius: 8px; padding: 12px; }
    .card.drillable { border-color: var(--accent); cursor: pointer; }
    .badge { display: inline-block; font-size: 11px; color: var(--accent); border: 1px solid var(--border); border-radius: 4px; padding: 2px 6px; margin-right: 4px; }
    .flow-step { padding: 8px 10px; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 6px; }
    .flow-step.current { border-color: var(--accent); background: rgba(56, 189, 248, 0.12); }
    @media (max-width: 768px) { main { grid-template-columns: 1fr; } aside { border-right: none; border-bottom: 1px solid var(--border); } }
  </style>
</head>
<body>
  <header>
    <strong>${escapeHtml(pageTitle)}</strong>
    <div class="controls">
      <input id="search-input" type="search" placeholder="Filter elements..." aria-label="Filter elements" />
      <select id="type-filter" aria-label="Filter by type">
        <option value="">All types</option>
        <option value="Person">Person</option>
        <option value="SoftwareSystem">SoftwareSystem</option>
        <option value="Container">Container</option>
        <option value="Component">Component</option>
        <option value="DeploymentNode">DeploymentNode</option>
      </select>
    </div>
  </header>
  <main>
    <aside>
      <div>
        <h3>Views</h3>
        <div id="view-list" class="controls" style="flex-direction: column;"></div>
      </div>
      <div id="dynamic-controls" hidden>
        <h3>Dynamic Flow</h3>
        <div class="controls">
          <button id="prev-step" type="button">Prev</button>
          <button id="next-step" type="button">Next</button>
        </div>
        <div id="step-list" style="margin-top: 8px;"></div>
      </div>
    </aside>
    <section class="canvas">
      <div id="view-header"></div>
      <div id="element-grid" class="grid"></div>
      <div>
        <h3>Relations</h3>
        <ul id="relation-list"></ul>
      </div>
    </section>
  </main>
  <script id="c4atlas-static-data" type="application/json">${dataJson}</script>
  <script>
    (function () {
      var raw = document.getElementById("c4atlas-static-data").textContent || "{}";
      var data = JSON.parse(raw);
      var views = data.views || [];
      var activeViewId = views.length > 0 ? views[0].id : "";
      var activeStepIndex = 0;

      var viewListEl = document.getElementById("view-list");
      var viewHeaderEl = document.getElementById("view-header");
      var gridEl = document.getElementById("element-grid");
      var relListEl = document.getElementById("relation-list");
      var searchEl = document.getElementById("search-input");
      var typeEl = document.getElementById("type-filter");
      var dynamicBox = document.getElementById("dynamic-controls");
      var stepListEl = document.getElementById("step-list");
      var prevStepBtn = document.getElementById("prev-step");
      var nextStepBtn = document.getElementById("next-step");

      function findChildView(elementId) {
        return views.find(function (v) { return v.scopeElementId === elementId; });
      }

      function render() {
        var view = views.find(function (v) { return v.id === activeViewId; }) || views[0];
        viewListEl.innerHTML = "";
        views.forEach(function (v) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = v.title + " (" + v.type + ")";
          if (view && v.id === view.id) btn.classList.add("active");
          btn.addEventListener("click", function () {
            activeViewId = v.id;
            activeStepIndex = 0;
            render();
          });
          viewListEl.appendChild(btn);
        });

        if (!view) {
          viewHeaderEl.textContent = "No views available.";
          gridEl.innerHTML = "";
          relListEl.innerHTML = "";
          return;
        }

        viewHeaderEl.innerHTML = "<h2>" + view.title + "</h2><span class='badge'>" + view.type + "</span>";
        var query = (searchEl.value || "").toLowerCase();
        var typeFilter = typeEl.value || "";

        var filtered = (view.elements || []).filter(function (el) {
          var matchesQuery = !query || el.name.toLowerCase().includes(query) || (el.description || "").toLowerCase().includes(query);
          var matchesType = !typeFilter || el.type === typeFilter;
          return matchesQuery && matchesType;
        });

        gridEl.innerHTML = "";
        filtered.forEach(function (el) {
          var childView = findChildView(el.id);
          var card = document.createElement("div");
          card.className = "card" + (childView ? " drillable" : "");
          card.innerHTML = "<div class='badge'>" + el.type + "</div><h4>" + el.name + "</h4><p>" + (el.description || "") + "</p>";
          if (childView) {
            card.title = "Drill down into " + childView.title;
            card.addEventListener("click", function () {
              activeViewId = childView.id;
              activeStepIndex = 0;
              render();
            });
          }
          gridEl.appendChild(card);
        });

        relListEl.innerHTML = "";
        (view.relations || []).forEach(function (rel) {
          var li = document.createElement("li");
          li.textContent = rel.sourceId + " -> " + rel.targetId + ": " + (rel.description || "");
          relListEl.appendChild(li);
        });

        if (view.type === "dynamic" && Array.isArray(view.steps) && view.steps.length > 0) {
          dynamicBox.hidden = false;
          stepListEl.innerHTML = "";
          view.steps.forEach(function (step, idx) {
            var div = document.createElement("div");
            div.className = "flow-step" + (idx === activeStepIndex ? " current" : "");
            div.textContent = (idx + 1) + ". " + step.sourceId + " -> " + step.targetId + ": " + (step.description || "");
            stepListEl.appendChild(div);
          });
        } else {
          dynamicBox.hidden = true;
        }
      }

      searchEl.addEventListener("input", render);
      typeEl.addEventListener("change", render);
      prevStepBtn.addEventListener("click", function () {
        if (activeStepIndex > 0) { activeStepIndex -= 1; render(); }
      });
      nextStepBtn.addEventListener("click", function () {
        var view = views.find(function (v) { return v.id === activeViewId; });
        if (view && view.steps && activeStepIndex < view.steps.length - 1) {
          activeStepIndex += 1;
          render();
        }
      });

      render();
    })();
  </script>
</body>
</html>
`;

  return {
    html,
    viewCount: viewPayloads.length,
    elementCount: uniqueElementIds.size
  };
}
