import readline from "node:readline";
import type { C4Model } from "@c4atlas/core";
import {
  C4GraphIndex,
  filterElements,
  queryDependencies,
  type DependencyQueryInput,
  type GraphFilterInput
} from "@c4atlas/index";
import { exportRagFiles, type ExportRagFilesOptions } from "@c4atlas/mcp";

type WorkerRequest =
  | { id: number; method: "syncModel"; params: { model: C4Model; checksum: string } }
  | { id: number; method: "queryDependencies"; params: { input: DependencyQueryInput } }
  | { id: number; method: "filterElements"; params: { filters: GraphFilterInput } }
  | {
      id: number;
      method: "exportRagFiles";
      params: { projectRoot: string; model: C4Model; options: ExportRagFilesOptions };
    }
  | { id: number; method: "close" };

const graphIndex = new C4GraphIndex(":memory:");

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

function writeResponse(payload: unknown): void {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req: WorkerRequest;
  try {
    req = JSON.parse(trimmed) as WorkerRequest;
  } catch (err) {
    writeResponse({
      id: -1,
      error: err instanceof Error ? err.message : String(err)
    });
    return;
  }

  try {
    if (req.method === "syncModel") {
      const result = await graphIndex.syncModel(req.params.model, req.params.checksum);
      writeResponse({ id: req.id, result });
    } else if (req.method === "queryDependencies") {
      const result = await queryDependencies(graphIndex, req.params.input);
      writeResponse({ id: req.id, result });
    } else if (req.method === "filterElements") {
      const result = await filterElements(graphIndex, req.params.filters);
      writeResponse({ id: req.id, result });
    } else if (req.method === "exportRagFiles") {
      const result = await exportRagFiles(
        req.params.projectRoot,
        req.params.model,
        req.params.options
      );
      writeResponse({ id: req.id, result });
    } else if (req.method === "close") {
      await graphIndex.close();
      writeResponse({ id: req.id, result: true });
      process.exit(0);
    }
  } catch (err) {
    writeResponse({
      id: req.id,
      error: err instanceof Error ? err.message : String(err)
    });
  }
});
