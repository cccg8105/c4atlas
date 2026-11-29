import type { C4Element, C4Model, C4View, C4ViewType } from "@c4atlas/core";
import { resolveViewGraph } from "./view-filter.js";

const MERMAID_HEADER: Record<C4ViewType, string> = {
  context: "C4Context",
  container: "C4Container",
  component: "C4Component",
  dynamic: "C4Dynamic",
  deployment: "C4Deployment"
};

function sanitizeText(value: string | undefined): string {
  return (value ?? "").replace(/"/g, "'").replace(/\r?\n/g, " ").trim();
}

function renderMermaidElement(el: C4Element): string {
  const label = sanitizeText(el.name);
  const descr = sanitizeText(el.description);
  const tech = sanitizeText(el.technology);

  if (el.type === "Person") {
    const fn = el.external ? "Person_Ext" : "Person";
    return `  ${fn}(${el.id}, "${label}", "${descr}")`;
  }
  if (el.type === "SoftwareSystem") {
    const fn = el.external ? "System_Ext" : "System";
    return `  ${fn}(${el.id}, "${label}", "${descr}")`;
  }
  if (el.type === "Container") {
    const fn = el.external ? "Container_Ext" : "Container";
    return `  ${fn}(${el.id}, "${label}", "${tech}", "${descr}")`;
  }
  if (el.type === "Component") {
    const fn = el.external ? "Component_Ext" : "Component";
    return `  ${fn}(${el.id}, "${label}", "${tech}", "${descr}")`;
  }
  return `  Deployment_Node(${el.id}, "${label}", "${tech}", "${descr}")`;
}

/**
 * Transpila una vista C4 a sintaxis oficial Mermaid C4 lista para GitHub/GitLab.
 */
export function exportViewToMermaid(model: C4Model, view: C4View): string {
  const graph = resolveViewGraph(model, view);
  const lines: string[] = [
    MERMAID_HEADER[view.type],
    `  title ${sanitizeText(view.title)}`,
    ""
  ];

  for (const element of graph.elements) {
    lines.push(renderMermaidElement(element));
  }

  lines.push("");

  if (view.type === "dynamic") {
    const orderedSteps = [...view.steps].sort((a, b) => a.order - b.order);
    for (const step of orderedSteps) {
      const descr = sanitizeText(step.description);
      const proto = sanitizeText(step.protocol);
      lines.push(
        proto
          ? `  RelIndex(${step.order}, ${step.sourceId}, ${step.targetId}, "${descr}", "${proto}")`
          : `  RelIndex(${step.order}, ${step.sourceId}, ${step.targetId}, "${descr}")`
      );
    }
  } else {
    for (const rel of graph.relations) {
      const descr = sanitizeText(rel.description);
      const tech = sanitizeText(rel.protocol ?? rel.technology);
      lines.push(
        tech
          ? `  Rel(${rel.sourceId}, ${rel.targetId}, "${descr}", "${tech}")`
          : `  Rel(${rel.sourceId}, ${rel.targetId}, "${descr}")`
      );
    }
  }

  return `${lines.join("\n")}\n`;
}
