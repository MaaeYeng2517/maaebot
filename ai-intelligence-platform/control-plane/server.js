const { execFile } = require('node:child_process');
const { timingSafeEqual } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cors = require('cors');

const app = express();
const envFile = path.join(__dirname, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const separator = line.indexOf('=');
    if (separator < 1 || line.trimStart().startsWith('#')) continue;
    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}
const port = Number(process.env.PORT || 8100);
const token = process.env.CONTROL_PLANE_TOKEN;
const dashboardOrigin = process.env.DASHBOARD_ORIGIN || 'http://localhost:5173';
const composeFile = path.join(__dirname, '..', 'deployment', 'docker-compose.yml');

if (!token) {
  console.error('CONTROL_PLANE_TOKEN is required. Copy .env.example to .env and set a long random token.');
  process.exit(1);
}

const services = {
  openweight: {
    name: 'OpenWeight API',
    task: 'บัญชีผู้ใช้และการติดตามน้ำหนัก',
    port: 3002,
    healthUrl: 'http://127.0.0.1:3002/api/health',
    composeService: 'openweight',
  },
  'server-b': {
    name: 'Intelligence Data API',
    task: 'รวบรวม จัดเก็บ และค้นหาข่าว/ข้อมูล',
    port: 8000,
    healthUrl: 'http://127.0.0.1:8000/health',
    docsUrl: 'http://127.0.0.1:8000/docs',
    composeService: 'server-b',
  },
  'server-a': {
    name: 'AI Agent API',
    task: 'ประสานงาน agent และสร้างผลวิเคราะห์',
    port: 8001,
    healthUrl: 'http://127.0.0.1:8001/health',
    docsUrl: 'http://127.0.0.1:8001/docs',
    composeService: 'server-a',
  },
};

app.disable('x-powered-by');
app.use(cors({ origin: dashboardOrigin }));
app.use(express.json({ limit: '8kb' }));

function safeTokenEqual(candidate) {
  if (typeof candidate !== 'string') return false;
  const expected = Buffer.from(token);
  const supplied = Buffer.from(candidate);
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

function requireControlToken(req, res, next) {
  const authorization = req.get('authorization') || '';
  const candidate = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!safeTokenEqual(candidate)) return res.status(401).json({ error: 'Control plane token is missing or invalid' });
  return next();
}

function runCompose(args) {
  return new Promise((resolve, reject) => {
    execFile('docker', ['compose', '-f', composeFile, ...args], {
      cwd: path.dirname(composeFile),
      timeout: 120_000,
      maxBuffer: 1024 * 1024,
      windowsHide: true,
    }, (error, stdout, stderr) => {
      if (error) {
        error.message = (stderr || stdout || error.message).trim();
        reject(error);
        return;
      }
      resolve(stdout.trim());
    });
  });
}

async function checkService([id, service]) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const response = await fetch(service.healthUrl, { signal: controller.signal });
    const body = await response.json().catch(() => ({}));
    return {
      id,
      name: service.name,
      task: service.task,
      port: service.port,
      healthUrl: service.healthUrl,
      docsUrl: service.docsUrl || null,
      status: response.ok ? 'online' : 'warning',
      details: body,
    };
  } catch {
    return {
      id,
      name: service.name,
      task: service.task,
      port: service.port,
      healthUrl: service.healthUrl,
      docsUrl: service.docsUrl || null,
      status: 'offline',
      details: null,
    };
  } finally {
    clearTimeout(timeout);
  }
}

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'control-plane' }));

app.get('/api/services', requireControlToken, async (req, res) => {
  const results = await Promise.all(Object.entries(services).map(checkService));
  return res.json({ services: results, checkedAt: new Date().toISOString() });
});

app.post('/api/services/:id/:action', requireControlToken, async (req, res) => {
  const service = services[req.params.id];
  const action = req.params.action;
  if (!service) return res.status(404).json({ error: 'Unknown service' });
  if (!['start', 'stop', 'restart'].includes(action)) {
    return res.status(400).json({ error: 'Action must be start, stop, or restart' });
  }

  const command = action === 'start'
    ? ['up', '-d', service.composeService]
    : [action, service.composeService];

  try {
    const output = await runCompose(command);
    return res.json({ success: true, id: req.params.id, action, output });
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Docker Compose command failed' });
  }
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  return res.status(500).json({ error: 'Control plane internal error' });
});

const host = process.env.HOST || '127.0.0.1';
app.listen(port, host, () => {
  console.log(`MaaeBot control plane listening on http://${host}:${port}`);
});
