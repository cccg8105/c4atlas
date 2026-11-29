import fsp from "node:fs/promises";
import path from "node:path";
import { resolveSafePath, type C4Model } from "@c4atlas/core";
import { exportViewToMermaid } from "./mermaid-exporter.js";
import { exportSvgToPng } from "./png-exporter.js";
import { exportViewToSvg } from "./svg-exporter.js";
import { selectViewsForExport } from "./view-filter.js";

export type ExportFormat = "svg" | "png" | "mermaid";

export interface ExportViewsOptions {
  outputDir: string;
  formats: ExportFormat[];
  viewIds?: string[];
}

export interface ExportResultDTO {
  generatedPaths: string[];
  exitCode: number;
}

async function writeAtomicFile(targetPath: string, content: string | Uint8Array): Promise<void> {
  await fsp.mkdir(path.dirname(targetPath), { recursive: true });
  const tempPath = `${targetPath}.tmp-${process.pid}-${Date.now()}`;
  await fsp.writeFile(tempPath, content);
  await fsp.rename(tempPath, targetPath);
}

/**
 * Fachada publica de MOD-EXPORT (@c4atlas/export): exporta vistas C4 a SVG, PNG y Mermaid.
 */
export async function exportViews(
  projectRoot: string,
  model: C4Model,
  options: ExportViewsOptions
): Promise<ExportResultDTO> {
  if (options.formats.length === 0) {
    throw new Error("Debe especificar al menos un formato de exportacion");
  }

  const safeOutDir = resolveSafePath(projectRoot, options.outputDir);
  const views = selectViewsForExport(model, options.viewIds);
  const generatedPaths: string[] = [];

  const needsSvg = options.formats.includes("svg") || options.formats.includes("png");

  for (const view of views) {
    if (options.formats.includes("mermaid")) {
      const mmdContent = exportViewToMermaid(model, view);
      const mmdPath = path.join(safeOutDir, `${view.id}.mmd`);
      await writeAtomicFile(mmdPath, mmdContent);
      generatedPaths.push(path.relative(path.resolve(projectRoot), mmdPath));
    }

    if (needsSvg) {
      const svgContent = await exportViewToSvg(model, view);

      if (options.formats.includes("svg")) {
        const svgPath = path.join(safeOutDir, `${view.id}.svg`);
        await writeAtomicFile(svgPath, svgContent);
        generatedPaths.push(path.relative(path.resolve(projectRoot), svgPath));
      }

      if (options.formats.includes("png")) {
        const pngBuffer = exportSvgToPng(svgContent);
        const pngPath = path.join(safeOutDir, `${view.id}.png`);
        await writeAtomicFile(pngPath, pngBuffer);
        generatedPaths.push(path.relative(path.resolve(projectRoot), pngPath));
      }
    }
  }

  return {
    generatedPaths,
    exitCode: 0
  };
}

export { exportViewToMermaid } from "./mermaid-exporter.js";
export { exportViewToSvg } from "./svg-exporter.js";
export { exportSvgToPng } from "./png-exporter.js";
export { resolveViewGraph, selectViewsForExport } from "./view-filter.js";
