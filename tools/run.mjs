// node tools/run.mjs tools/check.ts [arguments]: bundles a TypeScript tool and runs it.
import { rolldown } from 'rolldown';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
const [file, ...rest] = process.argv.slice(2), out = resolve('node_modules/.tools/' + file.replace(/\W+/g, '-') + '.mjs'); mkdirSync('node_modules/.tools', { recursive: true });
const b = await rolldown({ input: file, platform: 'node', logLevel: 'warn' }); await b.write({ file: out, format: 'esm' }); process.argv = [process.argv[0], out, ...rest]; await import(out);
