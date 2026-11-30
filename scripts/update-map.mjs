import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const OUT_FILE = path.join(ROOT, 'docs', 'architecture', 'DEPENDENCY_GRAPH.md');

function walkJs(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkJs(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) files.push(full);
  }
  return files.sort();
}

function collectEdges(files) {
  const graph = new Map();
  const importRx = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;
  for (const file of files) {
    const fromRel = path.relative(ROOT, file).replace(/\\/g, '/');
    const deps = [];
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(importRx)) {
      if (!m[1].startsWith('.')) continue;
      const target = path.relative(ROOT, path.resolve(path.dirname(file), m[1])).replace(/\\/g, '/');
      deps.push(target);
    }
    graph.set(fromRel, deps);
  }
  return graph;
}

function findCycles(graph) {
  const state = new Map();
  const cycles = [];
  function dfs(node, stack) {
    state.set(node, 'visiting');
    for (const dep of graph.get(node) || []) {
      if (state.get(dep) === 'visiting') cycles.push([...stack.slice(stack.indexOf(dep)), dep]);
      else if (!state.has(dep)) dfs(dep, [...stack, dep]);
    }
    state.set(node, 'done');
  }
  for (const node of graph.keys()) {
    if (!state.has(node)) dfs(node, [node]);
  }
  return cycles;
}

const files = walkJs(SRC_DIR);
const graph = collectEdges(files);
const cycles = findCycles(graph);
const nodeId = (rel) => rel.replace(/[^a-zA-Z0-9]/g, '_');

const lines = [
  '# Sanzo Wada Color Explorer — Module Dependency Graph',
  `*Auto-generated on ${new Date().toISOString().split('T')[0]} via \`npm run map\`*`,
  '',
  cycles.length === 0
    ? '**Status:** Zero circular dependencies detected.'
    : `**ARCHITECTURAL VIOLATION DETECTED:** ${cycles.map((c) => c.join(' -> ')).join('; ')}`,
  '',
  '```mermaid',
  'graph TD',
  ...[...graph.keys()].map((rel) => `  ${nodeId(rel)}["${rel}"]`),
  ...[...graph.entries()].flatMap(([from, deps]) => deps.map((to) => `  ${nodeId(from)} --> ${nodeId(to)}`)),
  '```',
  '',
];

mkdirSync(path.dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');
console.log(`Synchronized dependency map to ${path.relative(ROOT, OUT_FILE)} (${files.length} modules, ${cycles.length} cycles)`);
if (cycles.length > 0) process.exit(1);
