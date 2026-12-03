'use strict';
/**
 * The local server behind `flipova-design` (the editor). Nothing leaves the machine:
 *
 *   - it listens on 127.0.0.1 only, on a random port; every API request must carry the token printed at start (the page itself
 *     is served at /?t=<token>), and the Host header must be the loopback address, so another page in the browser, or a
 *     DNS-rebinding trick, cannot drive it;
 *   - it never takes a path from the browser: documents are picked from a fixed list, pages and scripts from the folder
 *     `page/`, commands from the registry in `commands/` with the flags that command declares;
 *   - edits go to a working copy (see workspace.js); the project changes only on Save, after validation.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { Workspace, SCALES } = require('./workspace');
const { paletteFrom } = require('./colors');
const { loadContract, specimens } = require('./preview');
const project = require('./project');
const { context } = require('../context');

const PAGE_DIR = path.resolve(__dirname, 'page');
const MAX_BODY = 1024 * 1024;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

/** `page/` files the browser may fetch, by URL: a fixed list read once at start, never a path from the request. */
function assets() {
  const found = new Map();
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) walk(full);
      else if (/\.(js|css)$/.test(e.name)) {
        const rel = path.relative(PAGE_DIR, full).split(path.sep).join('/');
        found.set(`/assets/${rel}`, { body: fs.readFileSync(full), type: TYPES[path.extname(e.name)] });
      }
    }
  };
  walk(PAGE_DIR);
  return found;
}

function start({ designDir, outputRoot, port = 0, out = (s) => process.stdout.write(`${s}\n`) }) {
  const token = crypto.randomBytes(24).toString('hex');
  const ws = new Workspace({ designDir, outputRoot });
  const contract = loadContract();
  const page = fs.readFileSync(path.join(PAGE_DIR, 'index.html'), 'utf8');
  const files = assets();
  const version = context().version;
  const runs = [];
  let running = null;
  const stateOf = () => ({ ...ws.state(), previewAvailable: !!contract });

  const json = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(JSON.stringify(body));
  };

  const server = http.createServer((req, res) => {
    const addr = server.address();
    const host = String(req.headers.host || '');
    if (host !== `127.0.0.1:${addr.port}` && host !== `localhost:${addr.port}`)
      return json(res, 403, { error: 'forbidden host' });
    const url = new URL(req.url, `http://${host}`);

    if (req.method === 'GET' && url.pathname === '/') {
      if (url.searchParams.get('t') !== token) return json(res, 403, { error: 'missing or wrong token' });
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'no-store',
        'content-security-policy':
          "default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'",
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'no-referrer',
      });
      return res.end(page.replace('__TOKEN__', token));
    }
    if (req.method === 'GET' && url.pathname === '/favicon.ico') {
      res.writeHead(204);
      return res.end();
    }
    // the page's own scripts and styles: static code, no secret in them (the token lives in the page)
    if (req.method === 'GET' && files.has(url.pathname)) {
      const file = files.get(url.pathname);
      res.writeHead(200, {
        'content-type': `${file.type}; charset=utf-8`,
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff',
      });
      return res.end(file.body);
    }

    if (req.headers['x-flipova-token'] !== token) return json(res, 403, { error: 'missing or wrong token' });
    const body = () =>
      new Promise((resolve, reject) => {
        if (!String(req.headers['content-type'] || '').startsWith('application/json')) {
          reject(Object.assign(new Error('JSON only'), { status: 415 }));
          return;
        }
        let size = 0;
        const parts = [];
        req.on('data', (c) => {
          size += c.length;
          if (size > MAX_BODY) {
            reject(new Error('request too large'));
            req.destroy();
          } else parts.push(c);
        });
        req.on('end', () => {
          try {
            resolve(parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {});
          } catch {
            reject(new Error('invalid JSON'));
          }
        });
      });

    (async () => {
      const get = req.method === 'GET';
      const post = req.method === 'POST';
      const route = url.pathname;

      if (get && route === '/api/state') return json(res, 200, stateOf());

      if (get && route === '/api/preview') {
        if (!contract)
          return json(res, 200, {
            available: false,
            reason:
              'The preview uses the published components (dist/). Run `npm run build` in the package, or install the published package.',
          });
        const { registry, error } = ws.registry();
        if (error) return json(res, 200, { available: false, reason: error });
        const id = url.searchParams.get('theme');
        if (!registry.themes[id]) return json(res, 404, { error: `unknown theme "${id}"` });
        return json(res, 200, { available: true, ...specimens(contract, registry, id) });
      }

      if (get && route === '/api/doc') {
        try {
          return json(res, 200, {
            name: url.searchParams.get('name'),
            text: ws.document(url.searchParams.get('name')),
          });
        } catch (e) {
          return json(res, 404, { error: String(e.message || e) });
        }
      }

      if (get && route === '/api/commands') return json(res, 200, { commands: project.commandList() });
      if (get && route === '/api/project')
        return json(res, 200, project.projectInfo({ designDir, outputRoot, version }));
      if (get && route === '/api/status') return json(res, 200, await project.status({ outputRoot }));
      if (get && route === '/api/runs') return json(res, 200, { runs, running: running && running.label });

      if (post && route === '/api/edit') {
        const op = await body();
        try {
          ws.apply(op);
        } catch (e) {
          return json(res, 400, { error: String(e.message || e) });
        }
        return json(res, 200, stateOf());
      }
      if (post && route === '/api/validate') return json(res, 200, ws.validate());
      if (post && route === '/api/save') return json(res, 200, ws.save());

      if (post && route === '/api/run') {
        const request = await body();
        let argv;
        try {
          argv = project.checkRequest(request);
        } catch (e) {
          return json(res, 400, { error: String(e.message || e) });
        }
        const label = argv.join(' ');
        if (running) return json(res, 409, { error: `"${running.label}" is still running` });
        running = { label };
        try {
          const result = await project.runCli(argv, { cwd: outputRoot });
          const entry = { id: runs.length + 1, command: label, ok: result.code === 0, ...result, at: Date.now() };
          runs.push(entry);
          if (runs.length > 50) runs.shift();
          return json(res, 200, { ...entry, state: stateOf() });
        } finally {
          running = null;
        }
      }
      return json(res, 404, { error: 'not found' });
    })().catch((e) => json(res, e.status || 400, { error: String(e.message || e) }));
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const p = server.address().port;
      const link = `http://127.0.0.1:${p}/?t=${token}`;
      out(`flipova-design  ${link}`);
      out(`editing ${designDir}  (changes stay in a working copy until you press Save)`);
      resolve({
        url: link,
        port: p,
        token,
        server,
        workspace: ws,
        close: () => new Promise((r) => server.close(() => (ws.dispose(), r()))),
      });
    });
  });
}

module.exports = { start, Workspace, paletteFrom, specimens, SCALES };
