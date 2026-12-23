import { readdirSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` makes a normal multi-file build in dist/.
// `npm run build:single` makes one self-contained index.html (handy for sharing).
const commit = (process.env.GITHUB_SHA ?? 'local').slice(0, 7);

/** Writes the commit into version.json, which the running game compares with its own (src/ui/update.ts). */
const versionFile: Plugin = {
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ commit }) });
  },
};

/** Files in public/ that the game itself doesn't use: notes on the pictures, and things for search engines and links. */
const NOT_PLAYED = /\.(txt|xml)$|^(social-card\.png|sw\.js)$/;

/** Lists the files of this version in files.json, for playing without a network (src/ui/offline.ts). */
const fileList: Plugin = {
  name: 'file-list',
  generateBundle: {
    order: 'post',
    handler(_options, bundle) {
      const built = Object.keys(bundle).filter((f) => f.startsWith('assets/') && !f.endsWith('.map'));
      const files = ['./', ...built, ...readdirSync('public').filter((f) => !NOT_PLAYED.test(f))];
      this.emitFile({ type: 'asset', fileName: 'files.json', source: JSON.stringify(files) });
    },
  },
};

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [versionFile, fileList],
  // the commit the site was built from, for bug reports (GitHub Actions sets GITHUB_SHA)
  define: { __VERSION__: JSON.stringify(process.env.npm_package_version ?? ''), __BUILD__: JSON.stringify(`${commit} ${new Date().toISOString().slice(0, 10)}`) },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 2000,
  },
}));
