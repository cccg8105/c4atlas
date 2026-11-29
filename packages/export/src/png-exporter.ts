import { Resvg } from "@resvg/resvg-js";

/**
 * Rasteriza un documento SVG a PNG de forma 100% headless usando @resvg/resvg-js.
 */
export function exportSvgToPng(svgContent: string): Uint8Array {
  const resvg = new Resvg(svgContent, {
    fitTo: {
      mode: "zoom",
      value: 2
    }
  });
  const rendered = resvg.render();
  return rendered.asPng();
}
