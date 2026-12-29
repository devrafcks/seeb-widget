import { context, build } from 'esbuild';
import { cp, rm } from 'node:fs/promises';
import { loaders } from './loaders.js';

const options = {
  entryPoints: ['src/widget.js'],
  outfile: 'dist/widget.js',
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['chrome100', 'firefox110', 'safari16.4'],
  loader: loaders,
};

await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
if (process.argv.includes('--serve')) {
  const { port } = await (await context(options)).serve({ servedir: 'dist', port: 4180 });
  console.log(`http://localhost:${port}`);
} else {
  await build(options);
}
