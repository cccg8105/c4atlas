import ELKModule from "elkjs/lib/elk.bundled.js";
import type { ELK as ELKInstance, ElkNode } from "elkjs";
import type { C4Element, C4ElementType, C4Model, C4View } from "@c4atlas/core";
import { resolveViewGraph } from "./view-filter.js";

const ELK = (
  (ELKModule as unknown as { default?: new () => ELKInstance }).default ??
  (ELKModule as unknown as new () => ELKInstance)
);

const NODE_WIDTH = 220;
const NODE_HEIGHT = 92;

const C4_FILL_COLOR: Record<C4ElementType, string> = {
  Person: "#08427B",
  SoftwareSystem: "#1168BD",
  Container: "#438DD5",
  Component: "#85BBF0",
  DeploymentNode: "#334155"
};

const C4_TEXT_COLOR: Record<C4ElementType, string> = {
  Person: "#FFFFFF",
  SoftwareSystem: "#FFFFFF",
  Container: "#FFFFFF",
  Component: "#0F172A",
  DeploymentNode: "#FFFFFF"
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function truncateText(value: string, maxLen: number): string {
  if (value.length <= maxLen) {
    return value;
  }
  return `${value.slice(0, maxLen - 3)}...`;
}

function getNodeColors(el: C4Element): { fill: string; text: string } {
  if (el.external) {
    return { fill: "#6B7280", text: "#FFFFFF" };
  }
  return {
    fill: C4_FILL_COLOR[el.type],
    text: C4_TEXT_COLOR[el.type]
  };
}

/**
 * Calcula el layout con ELK.js y renderiza un SVG autocontenido de la vista C4 (headless).
 */
export async function exportViewToSvg(model: C4Model, view: C4View): Promise<string> {
  const graph = resolveViewGraph(model, view);
  const elk = new ELK();

  const elkEdges =
    view.type === "dynamic"
      ? [...view.steps]
          .sort((a, b) => a.order - b.order)
          .map((step) => ({
            id: `step_${step.order}`,
            sources: [step.sourceId],
            targets: [step.targetId],
            label: `${step.order}. ${step.description}`
          }))
      : graph.relations.map((rel) => ({
          id: rel.id,
          sources: [rel.sourceId],
          targets: [rel.targetId],
          label: rel.protocol ? `${rel.description} [${rel.protocol}]` : rel.description
        }));

  const layout = await elk.layout({
    id: view.id,
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "DOWN",
      "elk.spacing.nodeNode": "48",
      "elk.layered.spacing.nodeNodeBetweenLayers": "64"
    },
    children: graph.elements.map((el) => ({
      id: el.id,
      width: NODE_WIDTH,
      height: NODE_HEIGHT
    })),
    edges: elkEdges.map((edge) => ({
      id: edge.id,
      sources: edge.sources,
      targets: edge.targets
    }))
  });

  const width = Math.max(480, Math.ceil((layout.width ?? 480) + 64));
  const height = Math.max(320, Math.ceil((layout.height ?? 320) + 88));
  const elementsById = new Map(graph.elements.map((el) => [el.id, el]));
  const edgeLabelById = new Map(elkEdges.map((edge) => [edge.id, edge.label]));
  const positionedById = new Map<string, { x: number; y: number; w: number; h: number }>(
    (layout.children ?? []).map((child: ElkNode) => [
      child.id,
      {
        x: (child.x ?? 0) + 32,
        y: (child.y ?? 0) + 56,
        w: child.width ?? NODE_WIDTH,
        h: child.height ?? NODE_HEIGHT
      }
    ])
  );

  const svgParts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `<defs>`,
    `  <marker id="c4-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">`,
    `    <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />`,
    `  </marker>`,
    `</defs>`,
    `<rect width="100%" height="100%" fill="#F8FAFC" />`,
    `<text x="24" y="32" font-family="Segoe UI, Inter, sans-serif" font-size="16" font-weight="600" fill="#0F172A">${escapeXml(view.title)}</text>`
  ];

  for (const edge of layout.edges ?? []) {
    const section = edge.sections?.[0];
    let pathD = "";
    let labelX = 0;
    let labelY = 0;

    if (section) {
      const points = [
        section.startPoint,
        ...(section.bendPoints ?? []),
        section.endPoint
      ];
      pathD = points
        .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x + 32} ${pt.y + 56}`)
        .join(" ");
      labelX = (section.startPoint.x + section.endPoint.x) / 2 + 32;
      labelY = (section.startPoint.y + section.endPoint.y) / 2 + 52;
    } else {
      const srcBox = positionedById.get(edge.sources[0] ?? "");
      const dstBox = positionedById.get(edge.targets[0] ?? "");
      if (!srcBox || !dstBox) {
        continue;
      }
      const x1 = srcBox.x + srcBox.w / 2;
      const y1 = srcBox.y + srcBox.h;
      const x2 = dstBox.x + dstBox.w / 2;
      const y2 = dstBox.y;
      pathD = `M ${x1} ${y1} L ${x2} ${y2}`;
      labelX = (x1 + x2) / 2;
      labelY = (y1 + y2) / 2;
    }

    const labelText = edgeLabelById.get(edge.id) ?? "";
    svgParts.push(
      `<path d="${pathD}" fill="none" stroke="#475569" stroke-width="1.5" marker-end="url(#c4-arrow)" />`
    );
    if (labelText) {
      svgParts.push(
        `<text x="${labelX}" y="${labelY}" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="11" fill="#334155">${escapeXml(truncateText(labelText, 36))}</text>`
      );
    }
  }

  for (const child of layout.children ?? []) {
    const el = elementsById.get(child.id);
    const box = positionedById.get(child.id);
    if (!el || !box) {
      continue;
    }
    const colors = getNodeColors(el);
    const subtitle = el.technology ? `[${el.type}: ${el.technology}]` : `[${el.type}]`;

    svgParts.push(
      `<g id="node-${escapeXml(el.id)}">`,
      `  <rect x="${box.x}" y="${box.y}" width="${box.w}" height="${box.h}" rx="8" fill="${colors.fill}" stroke="#1E293B" stroke-width="1" />`,
      `  <text x="${box.x + box.w / 2}" y="${box.y + 34}" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="14" font-weight="600" fill="${colors.text}">${escapeXml(truncateText(el.name, 26))}</text>`,
      `  <text x="${box.x + box.w / 2}" y="${box.y + 54}" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="11" fill="${colors.text}" opacity="0.9">${escapeXml(truncateText(subtitle, 30))}</text>`,
      `  <text x="${box.x + box.w / 2}" y="${box.y + 74}" text-anchor="middle" font-family="Segoe UI, Inter, sans-serif" font-size="10" fill="${colors.text}" opacity="0.85">${escapeXml(truncateText(el.description ?? "", 32))}</text>`,
      `</g>`
    );
  }

  svgParts.push("</svg>");
  return `${svgParts.join("\n")}\n`;
}
