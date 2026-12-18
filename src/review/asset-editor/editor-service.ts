import type { Plugin, ViteDevServer } from 'vite';
import { SAVE_PATH } from './editor-save-types';
import type { SaveResult } from './editor-save-types';

type Headers = Record<string, string | string[] | undefined>;
type Request = AsyncIterable<Uint8Array> & {
  method?: string;
  url?: string;
  headers: Headers;
  socket: { remoteAddress?: string };
};
type Response = {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body: string): void;
};
type Files = {
  readFile(path: string, encoding: 'utf8'): Promise<string>;
  writeFile(path: string, text: string, encoding: 'utf8'): Promise<void>;
};
const FILES_MODULE: string = 'node:fs/promises';
const SAVE_MODULE = '/src/review/asset-editor/editor-save-entry.ts';
const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const MAX_BODY = 512 * 1024;
const STATUS: Record<SaveResult['status'], number> = {
  saved: 200,
  conflict: 409,
  invalid: 400,
  unavailable: 403,
};

export function assetEditorService(): Plugin {
  return {
    name: 'asset-editor-service',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(SAVE_PATH, (req, res) => {
        const reply = res as unknown as Response;
        handle(server, req as unknown as Request, reply).catch((error: Error) =>
          send(reply, { status: 'invalid', error: error.message }),
        );
      });
    },
  };
}

function send(res: Response, result: SaveResult | { status: 'ready' }) {
  res.statusCode = result.status === 'ready' ? 200 : STATUS[result.status];
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(result));
}

export function refusal(req: Request): string | null {
  if (!LOOPBACK.has(req.socket.remoteAddress ?? ''))
    return 'Nur lokal erreichbar';
  const origin = req.headers.origin,
    host = req.headers.host;
  if (origin && origin !== `http://${host}`) return 'Fremde Herkunft';
  if (req.method === 'GET') return null;
  if (req.method !== 'POST') return 'Nur POST';
  const type = String(req.headers['content-type'] ?? '');
  return type.startsWith('application/json') ? null : 'Nur JSON';
}

async function readBody(req: Request) {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw Error('Anfrage zu groß');
    chunks.push(chunk);
  }
  const all = new Uint8Array(size);
  chunks.reduce((at, c) => (all.set(c, at), at + c.length), 0);
  return JSON.parse(new TextDecoder().decode(all)) as unknown;
}

async function handle(server: ViteDevServer, req: Request, res: Response) {
  const refused = refusal(req);
  if (refused) return send(res, { status: 'unavailable', error: refused });
  if (req.method === 'GET') return send(res, { status: 'ready' });
  const body = await readBody(req);
  const files = (await import(FILES_MODULE)) as Files;
  const save = (await server.ssrLoadModule(SAVE_MODULE)) as {
    saveToFile: (
      body: unknown,
      root: string,
      files: Files,
    ) => Promise<SaveResult>;
  };
  send(res, await save.saveToFile(body, server.config.root, files));
}
