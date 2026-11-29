import fsp from "node:fs/promises";
import path from "node:path";
import { resolveSafePath, type C4ElementType, type C4Model } from "@c4atlas/core";
import { applyPrivacyPolicy, type PrivacyPolicy } from "./redaction.js";

export type RagExportFormat = "llm-md" | "llm-json";

export interface RagExportOutput {
  content: string;
  redactedCount: number;
}

export interface ExportRagFilesOptions {
  outputDir: string;
  formats: RagExportFormat[];
  policy?: Partial<PrivacyPolicy>;
}

export interface ExportRagFilesResult {
  generatedPaths: string[];
  redactedCount: number;
}

const LEVEL_ORDER: C4ElementType[] = [
  "Person",
  "SoftwareSystem",
  "Container",
  "Component",
  "DeploymentNode"
];

/**
 * Genera una representacion Markdown estructurada y determinista para RAG / contexto LLM.
 */
export function exportToLlmMarkdown(
  model: C4Model,
  policy?: Partial<PrivacyPolicy>
): RagExportOutput {
  const { sanitizedModel, redactedCount } = applyPrivacyPolicy(model, policy);
  const lines: string[] = [
    `# Arquitectura C4: ${sanitizedModel.projectName}`,
    "",
    `- **Schema Version:** \`${sanitizedModel.schemaVersion}\``,
    `- **Elementos expuestos:** ${sanitizedModel.elements.length}`,
    `- **Relaciones expuestas:** ${sanitizedModel.relations.length}`,
    `- **Elementos/relaciones redactados por privacidad:** ${redactedCount}`,
    "",
    "## Inventario de Elementos"
  ];

  for (const level of LEVEL_ORDER) {
    const group = sanitizedModel.elements.filter((el) => el.type === level);
    if (group.length === 0) {
      continue;
    }
    lines.push("", `### ${level}`);
    for (const el of group) {
      const meta: string[] = [];
      if (el.technology) meta.push(`tech: ${el.technology}`);
      if (el.parentId) meta.push(`parent: ${el.parentId}`);
      if (el.ownerTeam) meta.push(`team: ${el.ownerTeam}`);
      if (el.external) meta.push("external: true");
      if (el.tags.length > 0) meta.push(`tags: ${el.tags.join(", ")}`);
      const metaSuffix = meta.length > 0 ? ` (${meta.join(" | ")})` : "";
      const descr = el.description ? ` — ${el.description}` : "";
      lines.push(`- \`${el.id}\` **${el.name}**${metaSuffix}${descr}`);
    }
  }

  lines.push("", "## Relaciones");
  if (sanitizedModel.relations.length === 0) {
    lines.push("- (Sin relaciones expuestas)");
  } else {
    for (const rel of sanitizedModel.relations) {
      const proto = rel.protocol ? ` [${rel.protocol}]` : "";
      lines.push(`- \`${rel.sourceId}\` -> \`${rel.targetId}\`${proto}: ${rel.description}`);
    }
  }

  const dynamicViews = sanitizedModel.views.filter((v) => v.type === "dynamic" && v.steps.length > 0);
  if (dynamicViews.length > 0) {
    lines.push("", "## Flujos Dinamicos");
    for (const view of dynamicViews) {
      lines.push("", `### ${view.title} (\`${view.id}\`)`);
      for (const step of view.steps) {
        const proto = step.protocol ? ` [${step.protocol}]` : "";
        lines.push(`${step.order}. \`${step.sourceId}\` -> \`${step.targetId}\`${proto}: ${step.description}`);
      }
    }
  }

  return {
    content: `${lines.join("\n")}\n`,
    redactedCount
  };
}

/**
 * Genera una representacion JSON compacta y determinista para RAG / indexacion vectorial.
 */
export function exportToLlmJson(
  model: C4Model,
  policy?: Partial<PrivacyPolicy>
): RagExportOutput {
  const { sanitizedModel, redactedCount } = applyPrivacyPolicy(model, policy);
  const payload = {
    projectName: sanitizedModel.projectName,
    schemaVersion: sanitizedModel.schemaVersion,
    redactedCount,
    elements: sanitizedModel.elements.map((el) => ({
      id: el.id,
      type: el.type,
      name: el.name,
      ...(el.parentId ? { parentId: el.parentId } : {}),
      ...(el.technology ? { technology: el.technology } : {}),
      ...(el.ownerTeam ? { ownerTeam: el.ownerTeam } : {}),
      ...(el.description ? { description: el.description } : {}),
      ...(el.tags.length > 0 ? { tags: el.tags } : {}),
      ...(el.external ? { external: true } : {})
    })),
    relations: sanitizedModel.relations.map((rel) => ({
      id: rel.id,
      sourceId: rel.sourceId,
      targetId: rel.targetId,
      description: rel.description,
      ...(rel.protocol ? { protocol: rel.protocol } : {}),
      ...(rel.technology ? { technology: rel.technology } : {})
    })),
    dynamicFlows: sanitizedModel.views
      .filter((v) => v.type === "dynamic")
      .map((v) => ({
        id: v.id,
        title: v.title,
        steps: v.steps
      }))
  };

  return {
    content: `${JSON.stringify(payload, null, 2)}\n`,
    redactedCount
  };
}

async function writeAtomicFile(targetPath: string, content: string): Promise<void> {
  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.tmp-${process.pid}-${Date.now()}`;
  await fsp.writeFile(tempPath, content, "utf8");
  await fsp.rename(tempPath, targetPath);
}

/**
 * Exporta archivos RAG (architecture.llm.md y/o architecture.llm.json) validando Path Traversal.
 */
export async function exportRagFiles(
  projectRoot: string,
  model: C4Model,
  options: ExportRagFilesOptions
): Promise<ExportRagFilesResult> {
  const safeOutDir = resolveSafePath(projectRoot, options.outputDir);
  const generatedPaths: string[] = [];
  let redactedCount = 0;

  if (options.formats.includes("llm-md")) {
    const out = exportToLlmMarkdown(model, options.policy);
    redactedCount = out.redactedCount;
    const mdPath = path.join(safeOutDir, "architecture.llm.md");
    await writeAtomicFile(mdPath, out.content);
    generatedPaths.push(path.relative(path.resolve(projectRoot), mdPath));
  }

  if (options.formats.includes("llm-json")) {
    const out = exportToLlmJson(model, options.policy);
    redactedCount = out.redactedCount;
    const jsonPath = path.join(safeOutDir, "architecture.llm.json");
    await writeAtomicFile(jsonPath, out.content);
    generatedPaths.push(path.relative(path.resolve(projectRoot), jsonPath));
  }

  return { generatedPaths, redactedCount };
}
