// Starts the game on this computer and opens it in the browser. The scripts beside this one run it: see README.md here.
//
//   node bin/launch.mjs                 play here
//   node bin/launch.mjs --phone         build the game, and serve it to phones and tablets on the same network
//   --port 5180   another port      --no-open   don't open the browser      --address 127.0.0.1   who may connect, with --phone

import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { networkInterfaces } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const has = (name) => args.includes(name);
const value = (name, otherwise) => (has(name) ? args[args.indexOf(name) + 1] : otherwise);
const fail = (says) => {
  console.error(`\n${says}\n`);
  process.exit(1);
};

const phone = has('--phone');
const port = Number(value('--port', phone ? 4173 : 5173));
if (!Number.isInteger(port) || port < 1 || port > 65535) fail('--port needs a number, such as --port 5180.');
if (Number(process.versions.node.split('.')[0]) < 22) fail(`The game needs Node.js 22 or later, and this is ${process.versions.node}. Get it at https://nodejs.org`);

process.chdir(root);
if (!existsSync(join('node_modules', 'vite'))) {
  console.log('Getting what the game is built with. This happens only the first time...');
  if (spawnSync('npm install', { stdio: 'inherit', shell: true }).status !== 0) fail('That did not work. Look above for the reason; it needs the internet.');
}
// from the game's own folder, and not wherever this was started
const { build, createServer, preview } = await import(pathToFileURL(createRequire(join(root, 'package.json')).resolve('vite')).href).catch(() => import('vite'));

/** Open the page in the browser that this system uses. If it can't, the address is on the screen. */
function open(url) {
  if (has('--no-open')) return;
  const [cmd, ...rest] =
    process.platform === 'win32' ? ['cmd', '/c', 'start', '', url] : process.platform === 'darwin' ? ['open', url] : process.platform === 'android' ? ['termux-open-url', url] : ['xdg-open', url];
  spawn(cmd, rest, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

if (phone) {
  // the built game only: the files of the project are not for the whole network to see
  console.log('Building the game...');
  await build({ logLevel: 'warn' });
  const address = value('--address', '0.0.0.0');
  const server = await preview({ logLevel: 'warn', preview: { host: address, port, open: false } });
  const at = server.httpServer.address().port;
  const here = address === '0.0.0.0' ? Object.values(networkInterfaces()).flat().filter((n) => n.family === 'IPv4' && !n.internal).map((n) => n.address) : [address];
  console.log('\nOn a phone or tablet on the same Wi-Fi, open this in the browser:\n');
  for (const ip of here) console.log(`   http://${ip}:${at}/`);
  if (!here.length) console.log('   (no network found: is the Wi-Fi on?)');
  if (here.length > 1) console.log('\nOnly one of them is on your Wi-Fi: if the first does not open, try the next.');
  console.log('\nIf none opens, let Node.js through this computer\'s firewall for private networks.');
} else {
  const server = await createServer({ server: { port, open: false } });
  await server.listen();
  const url = server.resolvedUrls.local[0];
  console.log(`\nThe game is at ${url}`);
  open(url);
}
console.log('\nLeave this window open while you play. Ctrl+C stops the game.\n');
