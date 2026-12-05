import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";
import type { C4Model } from "@c4atlas/core";
import type {
  DependencyQueryInput,
  GraphFilterInput,
  GraphQueryResultDTO,
  SyncIndexResult
} from "@c4atlas/index";
import type { ExportRagFilesOptions, ExportRagFilesResult } from "@c4atlas/mcp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface PendingCall {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}

/**
 * Cliente en Electron Main que delega LadybugDB a un subproceso Node.js del sistema
 * para evitar incompatibilidades de ABI con Electron al cargar lbugjs.node.
 */
export class NodeIndexClient {
  private child: ChildProcessWithoutNullStreams | null = null;
  private nextId = 1;
  private pending = new Map<number, PendingCall>();

  private ensureWorker(): ChildProcessWithoutNullStreams {
    if (this.child && !this.child.killed) {
      return this.child;
    }

    const workerPath = path.join(__dirname, "index-worker.js");
    const child = spawn("node", [workerPath], {
      stdio: ["pipe", "pipe", "pipe"]
    });

    const rl = readline.createInterface({
      input: child.stdout,
      crlfDelay: Infinity
    });

    rl.on("line", (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      try {
        const msg = JSON.parse(trimmed) as {
          id: number;
          result?: unknown;
          error?: string;
        };
        const call = this.pending.get(msg.id);
        if (!call) return;
        this.pending.delete(msg.id);
        if (msg.error) {
          call.reject(new Error(msg.error));
        } else {
          call.resolve(msg.result);
        }
      } catch {
        // Ignorar lineas no JSON en stdout
      }
    });

    child.on("exit", (code) => {
      for (const [, call] of this.pending) {
        call.reject(new Error(`Index worker exited with code ${code ?? "null"}`));
      }
      this.pending.clear();
      this.child = null;
    });

    this.child = child;
    return child;
  }

  private call<T>(method: string, params?: unknown): Promise<T> {
    const child = this.ensureWorker();
    const id = this.nextId++;
    return new Promise<T>((resolve, reject) => {
      this.pending.set(id, {
        resolve: resolve as (v: unknown) => void,
        reject
      });
      child.stdin.write(`${JSON.stringify({ id, method, params })}\n`);
    });
  }

  async syncModel(model: C4Model, checksum: string): Promise<SyncIndexResult> {
    return this.call<SyncIndexResult>("syncModel", { model, checksum });
  }

  async queryDependencies(input: DependencyQueryInput): Promise<GraphQueryResultDTO> {
    return this.call<GraphQueryResultDTO>("queryDependencies", { input });
  }

  async filterElements(filters: GraphFilterInput): Promise<GraphQueryResultDTO> {
    return this.call<GraphQueryResultDTO>("filterElements", { filters });
  }

  async exportRagFiles(
    projectRoot: string,
    model: C4Model,
    options: ExportRagFilesOptions
  ): Promise<ExportRagFilesResult> {
    return this.call<ExportRagFilesResult>("exportRagFiles", {
      projectRoot,
      model,
      options
    });
  }

  async close(): Promise<void> {
    if (!this.child) return;
    try {
      await this.call<boolean>("close");
    } catch {
      this.child?.kill();
    } finally {
      this.child = null;
    }
  }
}
