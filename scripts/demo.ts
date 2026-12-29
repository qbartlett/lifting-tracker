/**
 * `bun run demo`: starts the server and the app together, for running IronTrack on your own computer.
 * Checks the usual setup problems first, so they show up as a sentence instead of a stack trace.
 * Ctrl+C stops both.
 */
import { existsSync } from 'node:fs';
import { connect } from 'node:net';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const envFile = path.join(root, 'server/.env');

function stop(message: string): never {
  console.error(`\n${message}\n`);
  process.exit(1);
}

const isListening = (host: string, port: number) =>
  new Promise<boolean>((resolve) => {
    const s = connect({ host, port, timeout: 2000 });
    const done = (up: boolean) => { s.destroy(); resolve(up); };
    s.once('connect', () => done(true));
    s.once('error', () => done(false));
    s.once('timeout', () => done(false));
  });

if (!existsSync(envFile)) stop('server/.env is missing. DEMO.md, "First time only", shows how to make it.');
const databaseUrl = /^DATABASE_URL=["']?([^"'\s]+)/m.exec(await Bun.file(envFile).text())?.[1];
if (!databaseUrl) stop('server/.env has no DATABASE_URL line. DEMO.md, "First time only", shows what it should look like.');

const db = new URL(databaseUrl);
if (!(await isListening(db.hostname, Number(db.port || 5432)))) {
  stop('The database is not running. Start it with:\n\n  sudo service postgresql start\n\nthen run this again.');
}
for (const [port, what] of [[8787, 'server'], [3000, 'app']] as const) {
  if (await isListening('localhost', port)) {
    stop(`Something is already using port ${port}, probably another copy of the ${what}. Press Ctrl+C in the terminal running it, then run this again.`);
  }
}

const run = (cmd: string[], cwd: string) => Bun.spawn(cmd, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
const children = [
  run(['bun', 'src/index.ts'], path.join(root, 'server')),
  // The server only accepts requests from port 3000, so fail instead of moving to another port.
  run(['bun', 'run', 'dev', '--strictPort'], root),
];

for (const sig of ['SIGINT', 'SIGTERM'] as const) process.on(sig, () => children.forEach((c) => c.kill()));

// If either one stops, stop the other too: half a demo is confusing.
await Promise.race(children.map((c) => c.exited));
children.forEach((c) => c.kill());
await Promise.all(children.map((c) => c.exited));
