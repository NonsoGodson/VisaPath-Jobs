import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
await build({
  entryPoints: ['server/entry.ts'], outfile: 'server-dist/app.mjs',
  bundle: true, platform: 'node', format: 'esm', packages: 'external',
  plugins: [{ name: 'appdeploy', setup(b) {
    b.onResolve({ filter: /^@appdeploy\/sdk$/ }, () => ({ path: process.cwd() + '/server/sdk.ts' }));
    b.onLoad({ filter: /backend\/.*\.ts$/ }, async a => ({ loader: 'ts', contents:
      (await readFile(a.path, 'utf8')).replace(/'https:\/\/visapath-jobs-8rmasy\.v2\.appdeploy\.ai(\/[^']*)?'/g,
        (_, p) => "(process.env.SITE_URL+'" + (p || '') + "')") }));
  } }],
});
