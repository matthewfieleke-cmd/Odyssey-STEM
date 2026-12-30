import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  EXPECTED_ODYSSEUS_V4_BYTES,
  EXPECTED_ODYSSEUS_V5_BYTES,
  ODYSSEUS_V4_REL_OUTPUT_PATH,
  ODYSSEUS_V5_REL_OUTPUT_PATH,
  ensureOdysseusModels,
  ensureOdysseusV4Model,
  ensureOdysseusV5Model,
} from './scripts/ensure-odysseus-v4-model.mjs';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      {
        name: 'ensure-odysseus-models',
        async buildStart(): Promise<void> {
          await ensureOdysseusModels({rootDir: __dirname});
        },
        configureServer(server): void {
          const includeV4 = process.env.ENSURE_ODYSSEUS_V4 === '1';
          let readyV5Promise = ensureOdysseusV5Model({rootDir: __dirname});
          let readyV4Promise = includeV4 ? ensureOdysseusV4Model({rootDir: __dirname}) : null;
          server.middlewares.use((req, _res, next) => {
            if (req.url && req.url.includes('Odysseus-Explorer-v5-rev4.glb')) {
              const modelPath = path.resolve(__dirname, ODYSSEUS_V5_REL_OUTPUT_PATH);
              const present =
                fs.existsSync(modelPath) &&
                fs.statSync(modelPath).size === EXPECTED_ODYSSEUS_V5_BYTES;
              if (!present) {
                readyV5Promise = ensureOdysseusV5Model({rootDir: __dirname});
              }
              readyV5Promise.then(() => next()).catch((err) => next(err));
              return;
            }
            if (includeV4 && req.url && req.url.includes('Odysseus-Explorer-v4.glb')) {
              const modelPath = path.resolve(__dirname, ODYSSEUS_V4_REL_OUTPUT_PATH);
              const present =
                fs.existsSync(modelPath) &&
                fs.statSync(modelPath).size === EXPECTED_ODYSSEUS_V4_BYTES;
              if (!present || !readyV4Promise) {
                readyV4Promise = ensureOdysseusV4Model({rootDir: __dirname});
              }
              readyV4Promise.then(() => next()).catch((err) => next(err));
              return;
            }
            next();
          });
        },
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distRoot = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distRoot)) {
            return;
          }
          const copyVerifiedIfNeeded = (
            relSrcPath: string,
            relDistPath: string,
            expectedBytes: number
          ) => {
            const srcModel = path.resolve(__dirname, relSrcPath);
            const distModel = path.resolve(__dirname, relDistPath);
            if (fs.existsSync(srcModel) && fs.statSync(srcModel).size === expectedBytes) {
              const distOk =
                fs.existsSync(distModel) && fs.statSync(distModel).size === expectedBytes;
              if (!distOk) {
                fs.mkdirSync(path.dirname(distModel), {recursive: true});
                fs.copyFileSync(srcModel, distModel);
              }
            }
          };
          copyVerifiedIfNeeded(
            ODYSSEUS_V5_REL_OUTPUT_PATH,
            'dist/assets/models/Odysseus-Explorer-v5-rev4.glb',
            EXPECTED_ODYSSEUS_V5_BYTES
          );
          if (process.env.ENSURE_ODYSSEUS_V4 === '1') {
            copyVerifiedIfNeeded(
              ODYSSEUS_V4_REL_OUTPUT_PATH,
              'dist/assets/models/Odysseus-Explorer-v4.glb',
              EXPECTED_ODYSSEUS_V4_BYTES
            );
          }
        },
      },
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom', 'three'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      include: [
        'three',
        'three/addons/environments/RoomEnvironment.js',
        'three/addons/loaders/DRACOLoader.js',
        'three/addons/loaders/GLTFLoader.js',
        'three/addons/utils/SkeletonUtils.js',
      ],
    },
    server: {
      // Allow AI Studio preview proxy hostnames (e.g. *.run.app) in Vite 8
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    preview: {
      allowedHosts: true as const,
    },
  };
});
