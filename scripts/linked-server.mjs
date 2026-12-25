import { randomInt } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { createServer } from 'vite';
import { WebSocketServer } from 'ws';

const port = Number(process.env.LINKED_PORT ?? 5190);
const host = process.env.LINKED_HOST ?? '127.0.0.1';
const folder = process.env.LINKED_DATA ?? '.linked-matches';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE = /^[A-Z2-9]{6}$/;
const STEP = 50;

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  define: { __TEST_LEVELS__: 'false' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
});
const { matchHost } = await vite.ssrLoadModule('/src/linked/match-host.ts');

mkdirSync(folder, { recursive: true });
const fileOf = (code) => join(folder, `${code}.json`);
function newCode() {
  const code = Array.from({ length: 6 }, () => LETTERS[randomInt(32)]).join('');
  return existsSync(fileOf(code)) ? newCode() : code;
}
const matches = matchHost({
  newCode,
  save(match) {
    writeFileSync(fileOf(match.code) + '.tmp', JSON.stringify(match));
    renameSync(fileOf(match.code) + '.tmp', fileOf(match.code));
  },
  load(code) {
    if (!CODE.test(code) || !existsSync(fileOf(code))) return null;
    return JSON.parse(readFileSync(fileOf(code), 'utf8'));
  },
});

const server = new WebSocketServer({ host, port, maxPayload: 1024 * 1024 });
server.on('connection', (socket) => {
  const peer = {
    send: (message) => socket.send(JSON.stringify(message)),
    close: () => socket.close(),
  };
  const connection = matches.connect(peer);
  socket.on('message', (data) => {
    try {
      connection.receive(JSON.parse(String(data)));
    } catch (error) {
      peer.send({ type: 'refused', message: error.message });
      socket.close();
    }
  });
  socket.on('error', () => socket.terminate());
  socket.on('close', () => connection.leave());
  socket.alive = true;
  socket.on('pong', () => (socket.alive = true));
});

let last = performance.now();
let round = 0;
setInterval(() => {
  const steps = Math.min(10, Math.floor((performance.now() - last) / STEP));
  last = steps === 10 ? performance.now() : last + steps * STEP;
  matches.advance(steps);
  if (++round % 5 === 0) matches.announce();
}, STEP);
setInterval(() => {
  for (const socket of server.clients) {
    if (!socket.alive) socket.terminate();
    socket.alive = false;
    socket.ping();
  }
}, 5000);
server.on('listening', () =>
  console.log(`Streckenstelle bereit: ws://${host}:${port}`),
);
server.on('error', (error) => {
  console.error(error.message);
  process.exit(1);
});
