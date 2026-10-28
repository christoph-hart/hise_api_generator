import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, writeFile, copyFile, rename } from 'node:fs/promises';
import { dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateConstraints } from './validator.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const constraintsPath = join(root, 'enrichment', 'resources', 'constraints_normalized.json');
const apiReferencePath = join(root, 'enrichment', 'output', 'api_reference.json');
const guidePath = join(root, 'enrichment', 'resources', 'constraints.md');
const publicPath = join(dirname(fileURLToPath(import.meta.url)), 'public');
const port = Number(process.env.PORT || 4173);
const openBrowser = process.argv.includes('--open');

function launchBrowser(address) {
  const command = process.platform === 'win32' ? 'cmd' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', address] : [address];
  spawn(command, args, { detached: true, stdio: 'ignore' }).unref();
}

async function readData() {
  const [constraintsText, apiText] = await Promise.all([
    readFile(constraintsPath, 'utf8'),
    readFile(apiReferencePath, 'utf8')
  ]);
  return {
    constraints: JSON.parse(constraintsText),
    apiReference: JSON.parse(apiText)
  };
}

function send(response, status, data, contentType = 'application/json; charset=utf-8') {
  response.writeHead(status, { 'Content-Type': contentType });
  response.end(contentType.startsWith('application/json') ? JSON.stringify(data) : data);
}

async function readBody(request) {
  let body = '';
  for await (const chunk of request) body += chunk;
  return JSON.parse(body || '{}');
}

async function saveConstraints(constraints) {
  const text = `${JSON.stringify(constraints, null, 2)}\n`;
  const temporaryPath = `${constraintsPath}.tmp`;
  const backupPath = `${constraintsPath}.bak`;
  await copyFile(constraintsPath, backupPath);
  await writeFile(temporaryPath, text, 'utf8');
  await rename(temporaryPath, constraintsPath);
}

async function handleApi(request, response) {
  if (request.method === 'GET' && request.url === '/api/state') {
    const data = await readData();
    send(response, 200, data);
    return true;
  }

  if (request.method === 'GET' && request.url === '/api/guide') {
    const guide = await readFile(guidePath, 'utf8');
    send(response, 200, guide, 'text/plain; charset=utf-8');
    return true;
  }

  if (request.method === 'POST' && request.url === '/api/validate') {
    const data = await readData();
    const body = await readBody(request);
    send(response, 200, { issues: validateConstraints(body.constraints, data.apiReference) });
    return true;
  }

  if (request.method === 'POST' && request.url === '/api/save') {
    const data = await readData();
    const body = await readBody(request);
    const issues = validateConstraints(body.constraints, data.apiReference);
    if (issues.some((entry) => entry.severity === 'error')) {
      send(response, 400, { issues });
      return true;
    }
    await saveConstraints(body.constraints);
    send(response, 200, { saved: true, issues });
    return true;
  }

  return false;
}

async function serveStatic(request, response) {
  const requested = request.url === '/' ? '/index.html' : request.url;
  const relative = normalize(requested.replace(/^\/+/, ''));
  const filePath = resolve(publicPath, relative);
  if (!filePath.startsWith(`${resolve(publicPath)}\\`) && !filePath.startsWith(`${resolve(publicPath)}/`)) {
    send(response, 403, { error: 'Forbidden.' });
    return;
  }

  try {
    const content = await readFile(filePath);
    const extension = filePath.split('.').pop();
    const types = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8' };
    send(response, 200, content, types[extension] || 'application/octet-stream');
  } catch {
    send(response, 404, { error: 'Not found.' });
  }
}

if (process.argv.includes('--validate')) {
  const data = await readData();
  const issues = validateConstraints(data.constraints, data.apiReference);
  if (issues.length === 0) {
    console.log('Constraints are valid.');
    process.exit(0);
  }
  for (const entry of issues) console.error(`${entry.path}: ${entry.message}`);
  process.exit(1);
}

const server = http.createServer(async (request, response) => {
  try {
    if (await handleApi(request, response)) return;
    await serveStatic(request, response);
  } catch (error) {
    send(response, 500, { error: error.message });
  }
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    const address = `http://localhost:${port}`;
    console.log(`Diagnostic editor is already running at ${address}`);
    if (openBrowser) launchBrowser(address);
    process.exit(0);
  }

  console.error(error);
  process.exit(1);
});

server.listen(port, () => {
  const address = `http://localhost:${port}`;
  console.log(`Diagnostic editor running at ${address}`);
  if (openBrowser) launchBrowser(address);
});
