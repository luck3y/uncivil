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

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: mode === 'single' ? [viteSingleFile()] : [versionFile],
  // the commit the site was built from, for bug reports (GitHub Actions sets GITHUB_SHA)
  define: { __VERSION__: JSON.stringify(process.env.npm_package_version ?? ''), __BUILD__: JSON.stringify(`${commit} ${new Date().toISOString().slice(0, 10)}`) },
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
    chunkSizeWarningLimit: 2000,
  },
}));
