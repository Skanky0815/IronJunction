import { randomInt } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { WebSocketServer } from 'ws';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE = /^[A-Z2-9]{6}$/;
const STEP = 50;
const DAY = 86400000;

export function serverOptions(env = process.env) {
  return {
    port: Number(env.LINKED_PORT ?? env.PORT ?? 5190),
    host: env.LINKED_HOST ?? '127.0.0.1',
    folder: env.LINKED_DATA ?? '.linked-matches',
    origins: env.LINKED_ORIGINS?.split(',').map((o) => o.trim()) ?? null,
    maxPlayers: Number(env.LINKED_MAX_PLAYERS ?? 100),
    keepDays: Number(env.LINKED_KEEP_DAYS ?? 30),
  };
}

function matchFiles(folder) {
  mkdirSync(folder, { recursive: true });
  const fileOf = (code) => join(folder, `${code}.json`);
  const newCode = () => {
    const code = Array.from({ length: 6 }, () => LETTERS[randomInt(32)]);
    return existsSync(fileOf(code.join(''))) ? newCode() : code.join('');
  };
  return {
    newCode,
    save(match) {
      writeFileSync(fileOf(match.code) + '.tmp', JSON.stringify(match));
      renameSync(fileOf(match.code) + '.tmp', fileOf(match.code));
    },
    load(code) {
      if (!CODE.test(code) || !existsSync(fileOf(code))) return null;
      return JSON.parse(readFileSync(fileOf(code), 'utf8'));
    },
    removeOlderThan(days) {
      for (const name of readdirSync(folder)) {
        if (!CODE.test(name.replace(/\.json$/, ''))) continue;
        const path = join(folder, name);
        if (Date.now() - statSync(path).mtimeMs > days * DAY) unlinkSync(path);
      }
    },
  };
}

function serveSocket(matches, socket) {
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
  socket.alive = true;
  socket.on('pong', () => (socket.alive = true));
  socket.on('error', () => socket.terminate());
  socket.on('close', () => connection.leave());
}

function keepClock(matches) {
  let last = performance.now();
  let round = 0;
  return setInterval(() => {
    const steps = Math.min(10, Math.floor((performance.now() - last) / STEP));
    last = steps === 10 ? performance.now() : last + steps * STEP;
    matches.advance(steps);
    if (++round % 5 === 0) matches.announce();
  }, STEP);
}

function dropSilent(sockets) {
  return setInterval(() => {
    for (const socket of sockets.clients) {
      if (!socket.alive) socket.terminate();
      socket.alive = false;
      socket.ping();
    }
  }, 5000);
}

export function runLinkedServer(matchHost, options = serverOptions()) {
  const files = matchFiles(options.folder);
  const matches = matchHost(files);
  const clean = () => files.removeOlderThan(options.keepDays);
  clean();
  const http = createServer((_, response) => {
    response.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Streckenstelle bereit\n');
  });
  const sockets = new WebSocketServer({
    server: http,
    maxPayload: 1024 * 1024,
    verifyClient: ({ origin }) =>
      sockets.clients.size < options.maxPlayers &&
      (!options.origins || options.origins.includes(origin)),
  });
  sockets.on('connection', (socket) => serveSocket(matches, socket));
  const timers = [
    keepClock(matches),
    dropSilent(sockets),
    setInterval(clean, DAY),
  ];
  const stop = () => {
    timers.forEach(clearInterval);
    for (const socket of sockets.clients) socket.terminate();
    http.close();
  };
  process.once('SIGTERM', stop);
  process.once('SIGINT', stop);
  sockets.on('error', (error) => {
    console.error(error.message);
    process.exit(1);
  });
  http.listen(options.port, options.host, () =>
    console.log(`Streckenstelle bereit: ws://${options.host}:${options.port}`),
  );
}
