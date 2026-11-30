import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const SRC_DIR = path.join(REPO_ROOT, 'src');
export const TESTS_DIR = path.join(REPO_ROOT, 'tests');
export const CACHE_DIR = path.join(REPO_ROOT, '.agent', 'cache');
export const CACHE_FILE = path.join(CACHE_DIR, 'orchestrator-cache.json');
export const TELEMETRY_FILE = path.join(CACHE_DIR, 'telemetry.json');
export const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
export const TARGET_QWEN_MODEL = 'qwen3.8:27b-q8_0';

function readJsonSafe(filePath, fallback) {
  try {
    return existsSync(filePath) ? JSON.parse(readFileSync(filePath, 'utf8')) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonSafe(filePath, data) {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

function walkFiles(dir, extFilter) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkFiles(full, extFilter));
    else if (entry.isFile() && (!extFilter || entry.name.endsWith(extFilter))) results.push(full);
  }
  return results.sort();
}

function recordTelemetry(eventType, savedTokens = 0, detail = '') {
  const telemetry = readJsonSafe(TELEMETRY_FILE, {
    totalEstimatedCloudTokensSaved: 0,
    counts: { cacheHits: 0, rtkTrims: 0 },
    recentEvents: [],
  });
  telemetry.counts = telemetry.counts || {};
  telemetry.totalEstimatedCloudTokensSaved += Math.max(0, Math.round(savedTokens));
  if (eventType === 'cache_hit') telemetry.counts.cacheHits = (Number(telemetry.counts.cacheHits) || 0) + 1;
  if (eventType === 'rtk_trim') telemetry.counts.rtkTrims = (Number(telemetry.counts.rtkTrims) || 0) + 1;
  telemetry.recentEvents.push({ at: new Date().toISOString(), type: eventType, savedTokens: Math.max(0, Math.round(savedTokens)), detail });
  if (telemetry.recentEvents.length > 50) telemetry.recentEvents = telemetry.recentEvents.slice(-50);
  writeJsonSafe(TELEMETRY_FILE, telemetry);
  return telemetry;
}

function trimRtk(rawOutput, exitCode = 0) {
  const clean = String(rawOutput || '').replace(/\x1B\[[0-9;]*[A-Za-z]/g, '').replace(/\r\n/g, '\n');
  const lines = clean.split('\n').map((l) => l.trimEnd()).filter(Boolean);
  let trimmed;

  if (exitCode === 0) {
    const testCount = lines.find((l) => /^(?:#|ℹ)\s*tests\s+\d+/i.test(l));
    const passCount = lines.find((l) => /^(?:#|ℹ)\s*pass\s+\d+/i.test(l));
    const duration = lines.find((l) => /^(?:#|ℹ)\s*duration_ms\s+/i.test(l));
    trimmed = passCount || testCount
      ? `PASS (${[testCount, passCount, duration].filter(Boolean).map((s) => s.replace(/^(?:#|ℹ)\s*/, '')).join(', ')})`
      : lines.slice(-2).join(' | ') || 'PASS (exit 0)';
  } else {
    const failLines = lines.filter((l) => /^(✖|not ok|FAIL|Error:|AssertionError|TypeError|SyntaxError|ReferenceError)/i.test(l.trim()) || /^\s+at\s+/.test(l));
    trimmed = `FAIL (exit ${exitCode})\n` + (failLines.length > 0 ? failLines : lines).slice(0, 15).join('\n');
  }

  return { trimmed, savedTokens: Math.ceil(Math.max(0, clean.length - trimmed.length) / 4) };
}

function stripJsNonCode(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length));
}

function computeAppDigest() {
  const hash = createHash('sha256');
  const targets = [
    ...walkFiles(SRC_DIR, '.js'),
    ...walkFiles(TESTS_DIR, '.test.mjs'),
    path.join(REPO_ROOT, 'index.html'),
  ].filter((f) => existsSync(f));

  for (const file of targets) {
    hash.update(path.relative(REPO_ROOT, file));
    hash.update('\0');
    hash.update(readFileSync(file));
    hash.update('\0');
  }
  return hash.digest('hex');
}

async function checkConfigAndOllama() {
  const targets = [
    { label: 'Primary AGENTS.md (<=15 lines)', file: path.join(REPO_ROOT, 'AGENTS.md'), maxLines: 15, markers: [/English/i, /invoke_subagent/i, /verify:protocol/i] },
    { label: 'Workflow & Optimization Rules', file: path.join(REPO_ROOT, '.agent', 'rules', 'workflow-and-optimization.md'), markers: [/UI Design Freeze/i, /verify:protocol/i] },
    { label: 'Code Changes Skill', file: path.join(REPO_ROOT, '.agent', 'skills', 'code-changes', 'SKILL.md'), markers: [/Cut Scope/i, /Keep Diffs Surgical/i, /Orphan Hygiene/i, /Tests First/i, /verify:protocol/i] },
    { label: 'Orchestration Routing Skill', file: path.join(REPO_ROOT, '.agent', 'skills', 'orchestration-routing', 'SKILL.md'), markers: [/qwen3\.8:27b-q8_0/i, /run_workflow/i] },
    { label: 'Orchestrator Config', file: path.join(REPO_ROOT, '.agent', 'orchestrator.md'), markers: [/Step 1/i, /Step 6/i, /qwen3\.8:27b-q8_0/i, /Neon/i] },
  ];

  const configResults = targets.map(({ label, file, maxLines, markers }) => {
    if (!existsSync(file)) return { label, file, ok: false, missing: ['FILE_MISSING'] };
    const text = readFileSync(file, 'utf8');
    const missing = markers.filter((rx) => !rx.test(text)).map((rx) => rx.source);
    if (maxLines) {
      const count = text.split(/\r?\n/).filter((l) => l.trim().length > 0).length;
      if (count > maxLines) missing.push(`LINE_CAP_EXCEEDED(${count}>${maxLines})`);
    }
    return { label, file, ok: missing.length === 0, missing };
  });

  let ollama = { reachable: false, hasTargetModel: false, models: [], error: '' };
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      const models = Array.isArray(data.models) ? data.models.map((m) => m.name) : [];
      ollama = { reachable: true, hasTargetModel: models.some((m) => m === TARGET_QWEN_MODEL || m.startsWith('qwen3.8:27b')), models, error: '' };
    } else {
      ollama.error = `HTTP ${res.status}`;
    }
  } catch (err) {
    ollama.error = err?.name === 'TimeoutError' ? 'Timeout (3000ms)' : (err?.message || 'Unreachable');
  }

  return { configResults, ollama };
}

function scanScopeOver50Lines() {
  const jsFiles = walkFiles(SRC_DIR, '.js');
  const allText = [...jsFiles.map((f) => stripJsNonCode(readFileSync(f, 'utf8'))), readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8')].join('\n');
  const oversized = [];
  const tinyWrappers = [];
  const fnRx = /^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/;

  for (const file of jsFiles) {
    const lines = stripJsNonCode(readFileSync(file, 'utf8')).split('\n');
    const relFile = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
    for (let i = 0; i < lines.length; i += 1) {
      const m = lines[i].match(fnRx);
      if (!m) continue;
      const fnName = m[1];
      const openIdx = lines[i].indexOf('{');
      if (openIdx === -1) continue;
      let depth = 0;
      let endLine = -1;
      for (let j = i; j < lines.length; j += 1) {
        for (const ch of j === i ? lines[j].slice(openIdx) : lines[j]) {
          if (ch === '{') depth += 1;
          else if (ch === '}' && --depth === 0) { endLine = j; break; }
        }
        if (endLine !== -1) break;
      }
      if (endLine === -1) continue;
      const bodyLines = endLine - i + 1;
      if (bodyLines > 50) oversized.push({ file: relFile, name: fnName, startLine: i + 1, endLine: endLine + 1, lines: bodyLines });
      if (bodyLines <= 4 && !lines[i].includes('export ')) {
        const refs = (allText.match(new RegExp(`\\b${fnName}\\b`, 'g')) || []).length - 1;
        if (refs <= 1) tinyWrappers.push({ file: relFile, name: fnName, startLine: i + 1, endLine: endLine + 1, refs });
      }
    }
  }
  return { oversized, tinyWrappers };
}

function inspectSurgicalDiff() {
  try {
    const statusOut = execFileSync('git', ['status', '--porcelain'], { cwd: REPO_ROOT, encoding: 'utf8' });
    const modifiedFiles = statusOut.split(/\r?\n/).filter(Boolean).map((l) => ({ status: l.slice(0, 2).trim(), file: l.slice(3).trim() }));
    const numstat = execFileSync('git', ['diff', '--numstat'], { cwd: REPO_ROOT, encoding: 'utf8' });
    const highChurn = [];
    for (const row of numstat.split(/\r?\n/).filter(Boolean)) {
      const [add, del, file] = row.split('\t');
      if (Number(add) + Number(del) > 150) highChurn.push({ file, add: Number(add), del: Number(del) });
    }
    return { gitAvailable: true, modifiedFiles, highChurn };
  } catch (err) {
    return { gitAvailable: false, error: err.message, modifiedFiles: [], highChurn: [] };
  }
}

function scanOrphans(modifiedSet) {
  const jsFiles = walkFiles(SRC_DIR, '.js');
  const fileTexts = new Map(jsFiles.map((f) => [f, stripJsNonCode(readFileSync(f, 'utf8'))]));
  const exportsList = [];
  const newOrphans = [];
  const preExistingOrphans = [];

  for (const file of jsFiles) {
    const rel = path.relative(REPO_ROOT, file).replace(/\\/g, '/');
    const text = fileTexts.get(file);
    const lines = text.split('\n');
    const otherText = [...fileTexts.entries()].filter(([f]) => f !== file).map(([, t]) => t).join('\n');

    for (let i = 0; i < lines.length; i += 1) {
      const expMatch = lines[i].match(/^\s*export\s+(?:async\s+)?(?:function|class|const)\s+([A-Za-z_$][\w$]*)/);
      if (expMatch) {
        const symbol = expMatch[1];
        exportsList.push({ file: rel, line: i + 1, symbol });
        if (!new RegExp(`\\b${symbol}\\b`).test(otherText)) {
          const item = { kind: 'unused-export', file: rel, line: i + 1, symbol };
          (modifiedSet.has(rel) ? newOrphans : preExistingOrphans).push(item);
        }
      }
      const impMatch = lines[i].match(/^\s*import\s*\{([^}]+)\}\s*from\s*['"]/);
      if (impMatch) {
        const rest = lines.filter((_, idx) => idx !== i).join('\n');
        for (const rawSym of impMatch[1].split(',').map((s) => s.trim().split(/\s+as\s+/).pop()).filter(Boolean)) {
          if (!new RegExp(`\\b${rawSym}\\b`).test(rest)) {
            const item = { kind: 'unused-import', file: rel, line: i + 1, symbol: rawSym };
            (modifiedSet.has(rel) ? newOrphans : preExistingOrphans).push(item);
          }
        }
      }
    }
  }
  return { exportsList, newOrphans, preExistingOrphans };
}

function scanTestGaps(exportsList) {
  const testFiles = walkFiles(TESTS_DIR, '.test.mjs');
  const allTests = testFiles.map((f) => readFileSync(f, 'utf8')).join('\n');
  const untestedFunctions = exportsList
    .filter((e) => e.file.startsWith('src/lib/') && !new RegExp(`\\b${e.symbol}\\b`).test(allTests))
    .map((e) => ({ file: e.file, line: e.line, symbol: e.symbol }));
  return { testFiles: testFiles.map((f) => path.relative(REPO_ROOT, f).replace(/\\/g, '/')), untestedFunctions };
}

function runVerifyChecks({ force = false } = {}) {
  const digest = computeAppDigest();
  const cache = readJsonSafe(CACHE_FILE, {});
  if (!force && cache.protocol?.digest === digest && cache.protocol?.ok) {
    const tel = recordTelemetry('cache_hit', 400, 'SHA-256 cached verify:protocol');
    return { cached: true, ok: true, digest, testOutput: cache.protocol.testOutput, tokensSavedThisRun: 400, totalTokensSaved: tel.totalEstimatedCloudTokensSaved };
  }

  const testFiles = walkFiles(TESTS_DIR, '.test.mjs').map((f) => path.relative(REPO_ROOT, f));
  let rawOut = '';
  let exitCode = 0;
  try {
    rawOut = execFileSync(process.execPath, ['--test', ...testFiles], { cwd: REPO_ROOT, encoding: 'utf8' });
  } catch (err) {
    exitCode = err.status || 1;
    rawOut = `${err.stdout || ''}\n${err.stderr || ''}`;
  }

  const { trimmed, savedTokens } = trimRtk(rawOut, exitCode);
  const tel = recordTelemetry('rtk_trim', savedTokens, 'node --test');
  const ok = exitCode === 0;
  if (ok) {
    cache.protocol = { digest, timestamp: new Date().toISOString(), ok: true, testOutput: trimmed };
    writeJsonSafe(CACHE_FILE, cache);
  }
  return { cached: false, ok, digest, testOutput: trimmed, tokensSavedThisRun: savedTokens, totalTokensSaved: tel.totalEstimatedCloudTokensSaved };
}

export async function runProtocolAudit({ force = false } = {}) {
  const step1 = await checkConfigAndOllama();
  const step2 = scanScopeOver50Lines();
  const step3 = inspectSurgicalDiff();
  const modifiedSet = new Set(step3.modifiedFiles.map((m) => m.file.replace(/\\/g, '/')));
  const step4 = scanOrphans(modifiedSet);
  const step5 = scanTestGaps(step4.exportsList);
  const step6 = runVerifyChecks({ force });
  const overallOk = step1.configResults.every((c) => c.ok) && step6.ok;
  return { overallOk, step1, step2, step3, step4, step5, step6 };
}

function formatAuditReport(r) {
  const out = ['=== Sanzo Wada 6-Step Protocol & Token-Efficiency Audit ===', '\n[Step 1] Surface Assumptions & Config Sync'];
  for (const cfg of r.step1.configResults) out.push(`  - ${cfg.label}: ${cfg.ok ? 'OK' : `MISSING [${cfg.missing.join(', ')}]`}`);
  const ol = r.step1.ollama;
  out.push(`  - Local Ollama (${OLLAMA_BASE_URL}): ${ol.reachable ? `ONLINE (${ol.hasTargetModel ? 'qwen3.8:27b-q8_0 READY' : ol.models.join(', ') || 'no target model'})` : `OFFLINE (${ol.error})`}`);
  out.push(`\n[Step 2] Cut Scope (Functions > 50 lines: ${r.step2.oversized.length}, Tiny wrappers: ${r.step2.tinyWrappers.length})`);
  for (const fn of r.step2.oversized.slice(0, 8)) out.push(`  * ${fn.file}:${fn.startLine}-${fn.endLine} -> ${fn.name}() (${fn.lines} lines)`);
  out.push(`\n[Step 3] Keep the Diff Surgical (Modified: ${r.step3.modifiedFiles.length}, High-churn: ${r.step3.highChurn.length})`);
  out.push(`\n[Step 4] Clean Only Your Orphans (New: ${r.step4.newOrphans.length}, Pre-existing: ${r.step4.preExistingOrphans.length})`);
  for (const o of [...r.step4.newOrphans, ...r.step4.preExistingOrphans].slice(0, 8)) out.push(`  * [${o.kind}] ${o.file}:${o.line} -> ${o.symbol}`);
  out.push(`\n[Step 5] Turn Tasks Into Tests (Suites: ${r.step5.testFiles.length}, Untested src/lib exports: ${r.step5.untestedFunctions.length})`);
  for (const fn of r.step5.untestedFunctions.slice(0, 8)) out.push(`  * ${fn.file}:${fn.line} -> ${fn.symbol}`);
  out.push(`\n[Step 6] Verify Loop (SHA-256 Cache + RTK Trim)`);
  out.push(`  - Status: ${r.step6.ok ? 'PASS' : 'FAIL'} (${r.step6.cached ? 'CACHE HIT' : 'FRESH RUN'})`);
  out.push(`  - Digest: ${r.step6.digest.slice(0, 12)}...`);
  out.push(`  - Tests (RTK): ${r.step6.testOutput}`);
  out.push(`  - Cloud tokens saved (this run / cumulative): ${r.step6.tokensSavedThisRun} / ${r.step6.totalTokensSaved}`);
  return out.join('\n');
}

const isMain = Boolean(process.argv[1]) && path.resolve(process.argv[1]).toLowerCase() === __filename.toLowerCase();
if (isMain) {
  const args = new Set(process.argv.slice(2));
  runProtocolAudit({ force: args.has('--force') })
    .then((report) => {
      console.log(args.has('--json') ? JSON.stringify(report, null, 2) : formatAuditReport(report));
      process.exit(report.overallOk ? 0 : 1);
    })
    .catch((err) => {
      console.error(`protocol-enforcer error: ${err.message}`);
      process.exit(1);
    });
}
